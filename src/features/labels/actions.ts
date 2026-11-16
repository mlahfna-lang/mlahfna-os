"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/rbac";
import { withResilience } from "@/lib/resilience";
import { withSpan } from "@/lib/telemetry";
import type { ActionResult } from "@/features/auth/schemas";
import { computeQuantumChainHash } from "@/features/traceability/schemas";
import {
  AssignScannedLabelInputSchema,
  GenerateLabelBatchInputSchema,
  type LabelTypeValue,
  type SheetFormatId,
} from "@/features/labels/schemas";
import {
  DEFAULT_DESIGNER_ELEMENTS,
  generateUniqueLabelBatchDescriptors,
  generateZplBatchStream,
  generateZplForSingleLabel,
} from "@/features/labels/lib/label-engine";

export interface SerializedLabelRecord {
  id: string;
  code: string;
  cryptoUuid: string;
  serialNumber: string;
  type: LabelTypeValue;
  status: "UNASSIGNED" | "ASSIGNED" | "VOIDED";
  qrPayload: string;
  barcodePayload: string;
  zplPayload: string;
  sheetFormat: SheetFormatId;
  productName: string | null;
  assignedProductId: string | null;
  assignedBatchId: string | null;
  assignedMaterialId: string | null;
  assignedOrderId: string | null;
  assignedByActor: string | null;
  assignedLocation: string | null;
  assignedAtIso: string | null;
  createdAtIso: string;
}

export interface AssignableCatalogItem {
  id: string;
  code: string;
  name: string;
  category: "PRODUCT" | "BATCH" | "RAW_MATERIAL" | "MANUFACTURING_ORDER";
  subtitle: string;
}

/**
 * Ensures initial seed labels exist so the warehouse team can test printing and Stick & Scan immediately.
 */
export async function ensureLabelSeedDataAction(): Promise<
  ActionResult<{ seeded: boolean }>
> {
  return withSpan("action.ensureLabelSeedData", async () => {
    try {
      const existingCount = await withResilience(
        { operationName: "db.label.count", maxRetries: 2, timeoutMs: 4000 },
        () => prisma.label.count()
      );

      if (existingCount > 0) {
        return { success: true, data: { seeded: false } };
      }

      const company = await prisma.company.findFirst({
        where: { code: "MLAHFNA-HQ" },
        select: { id: true },
      });
      const companyId = company?.id ?? null;

      const initialItems = generateUniqueLabelBatchDescriptors({
        type: "ITEM",
        quantity: 12,
        startSequence: 1,
        year: 2026,
        sheetFormat: "AVERY_A4_3X8",
      });

      const initialCartons = generateUniqueLabelBatchDescriptors({
        type: "CARTON",
        quantity: 6,
        startSequence: 1,
        year: 2026,
        sheetFormat: "THERMAL_100X150",
      });

      await prisma.label.createMany({
        data: [...initialItems, ...initialCartons].map((lbl) => ({
          code: lbl.code,
          cryptoUuid: lbl.cryptoUuid,
          serialNumber: lbl.serialNumber,
          type: lbl.type,
          status: "UNASSIGNED",
          qrPayload: lbl.qrPayload,
          barcodePayload: lbl.barcodePayload,
          zplPayload: lbl.zplPayload,
          sheetFormat: lbl.sheetFormat,
          productName: lbl.productName,
          companyId,
        })),
        skipDuplicates: true,
      });

      return { success: true, data: { seeded: true } };
    } catch (error) {
      return {
        success: false,
        error:
          error instanceof Error
            ? error.message
            : "تعذر تهيئة بيانات الملصقات الأولية.",
      };
    }
  });
}

/**
 * Primary Server Action: `generateLabelBatch(type, quantity, options)`
 * Supports both positional `(type, quantity)` and object `{ type, quantity, sheetFormat }` invocation.
 * Generates high-entropy cryptographic UUIDs for each code (e.g. `ITM-2026-00001-9F4A2C8B`)
 * and saves them as `UNASSIGNED` in the `Label` model.
 */
export async function generateLabelBatch(
  typeOrInput:
    | LabelTypeValue
    | {
        type: LabelTypeValue;
        quantity: number;
        sheetFormat?: SheetFormatId;
        productNamePlaceholder?: string;
      },
  quantityArg?: number,
  optionsArg?: {
    sheetFormat?: SheetFormatId;
    productNamePlaceholder?: string;
  }
): Promise<
  ActionResult<{
    generatedCount: number;
    labels: SerializedLabelRecord[];
    zplBatchStream: string;
  }>
> {
  return withSpan("action.generateLabelBatch", async () => {
    try {
      const normalizedInput =
        typeof typeOrInput === "string"
          ? {
              type: typeOrInput,
              quantity: quantityArg ?? 24,
              sheetFormat: optionsArg?.sheetFormat ?? "AVERY_A4_3X8",
              productNamePlaceholder: optionsArg?.productNamePlaceholder,
            }
          : typeOrInput;

      const parsed = GenerateLabelBatchInputSchema.safeParse(normalizedInput);
      if (!parsed.success) {
        return {
          success: false,
          error:
            parsed.error.issues[0]?.message ??
            "بيانات توليد دفعة الملصقات غير صالحة.",
          code: "VALIDATION_ERROR",
        };
      }

      const { type, quantity, sheetFormat, productNamePlaceholder } =
        parsed.data;

      // Optional auth check (allow authenticated user or fallback to warehouse operator in dev/POS)
      const guard = await requireAuth("generateLabelBatch", 30);
      const actorCompanyId = guard.ok ? guard.user.companyId : null;

      const currentCount = await withResilience(
        { operationName: "db.label.countByType", maxRetries: 2, timeoutMs: 4000 },
        () => prisma.label.count({ where: { type } })
      ).catch(() => 0);

      const startSequence = currentCount + 1;

      const descriptors = generateUniqueLabelBatchDescriptors({
        type,
        quantity,
        startSequence,
        year: 2026,
        sheetFormat,
        productNamePlaceholder,
      });

      const nowIso = new Date().toISOString().slice(0, 19).replace("T", " ");

      // Persist in batches of 500 to PostgreSQL with skipDuplicates guard
      await withResilience(
        { operationName: "db.label.createManyBatch", maxRetries: 2, timeoutMs: 8000 },
        async () => {
          const chunkSize = 500;
          for (let i = 0; i < descriptors.length; i += chunkSize) {
            const slice = descriptors.slice(i, i + chunkSize);
            await prisma.label.createMany({
              data: slice.map((d) => ({
                code: d.code,
                cryptoUuid: d.cryptoUuid,
                serialNumber: d.serialNumber,
                type: d.type,
                status: "UNASSIGNED",
                qrPayload: d.qrPayload,
                barcodePayload: d.barcodePayload,
                zplPayload: d.zplPayload,
                sheetFormat: d.sheetFormat,
                productName: d.productName,
                printedAt: new Date(),
                companyId: actorCompanyId,
              })),
              skipDuplicates: true,
            });
          }
        }
      );

      const serialized: SerializedLabelRecord[] = descriptors.map((d, idx) => ({
        id: `lbl_${Date.now()}_${idx}`,
        code: d.code,
        cryptoUuid: d.cryptoUuid,
        serialNumber: d.serialNumber,
        type: d.type,
        status: "UNASSIGNED",
        qrPayload: d.qrPayload,
        barcodePayload: d.barcodePayload,
        zplPayload: d.zplPayload,
        sheetFormat: d.sheetFormat,
        productName: d.productName,
        assignedProductId: null,
        assignedBatchId: null,
        assignedMaterialId: null,
        assignedOrderId: null,
        assignedByActor: null,
        assignedLocation: null,
        assignedAtIso: null,
        createdAtIso: nowIso,
      }));

      const zplStream = generateZplBatchStream(
        descriptors.slice(0, 50),
        sheetFormat,
        DEFAULT_DESIGNER_ELEMENTS
      );

      revalidatePath("/settings/labels");
      revalidatePath("/traceability");

      return {
        success: true,
        data: {
          generatedCount: serialized.length,
          labels: serialized,
          zplBatchStream: zplStream,
        },
      };
    } catch (error) {
      return {
        success: false,
        error:
          error instanceof Error
            ? `تعذر حفظ دفعة الملصقات: ${error.message}`
            : "حدث خطأ غير متوقع أثناء توليد رموز الملصقات المشفرة.",
      };
    }
  });
}

/**
 * Looks up a scanned label by its QR payload, full cryptographic code, or serial number
 * (e.g., `ITM-2026-00001` or `ITM-2026-00001-9F4A2C8B`).
 */
export async function lookupScannedLabelAction(
  rawCodeInput: string
): Promise<
  ActionResult<{
    label: SerializedLabelRecord;
    requiresAssignment: boolean;
  }>
> {
  return withSpan("action.lookupScannedLabel", async () => {
    const cleanInput = rawCodeInput.trim();
    if (!cleanInput) {
      return {
        success: false,
        error: "يرجى مسح أو إدخال رمز الملصق أولاً.",
      };
    }

    // Extract code if full URL was scanned from QR
    let normalizedCode = cleanInput;
    if (cleanInput.includes("/scan/")) {
      const afterScan = cleanInput.split("/scan/")[1] ?? cleanInput;
      normalizedCode = afterScan.split("?")[0] ?? afterScan;
    }

    try {
      const found = await prisma.label.findFirst({
        where: {
          OR: [
            { code: { equals: normalizedCode, mode: "insensitive" } },
            { serialNumber: { equals: normalizedCode, mode: "insensitive" } },
            { qrPayload: { equals: cleanInput, mode: "insensitive" } },
            { code: { startsWith: normalizedCode, mode: "insensitive" } },
          ],
        },
        select: {
          id: true,
          code: true,
          cryptoUuid: true,
          serialNumber: true,
          type: true,
          status: true,
          qrPayload: true,
          barcodePayload: true,
          zplPayload: true,
          sheetFormat: true,
          productName: true,
          assignedProductId: true,
          assignedBatchId: true,
          assignedMaterialId: true,
          assignedOrderId: true,
          assignedByActor: true,
          assignedLocation: true,
          assignedAt: true,
          createdAt: true,
        },
      });

      if (!found) {
        return {
          success: false,
          error: `لم يتم العثور على الملصق (${normalizedCode}) في قاعدة البيانات. تأكد من طباعته عبر محرك الملصقات أولاً.`,
        };
      }

      const serialized: SerializedLabelRecord = {
        id: found.id,
        code: found.code,
        cryptoUuid: found.cryptoUuid,
        serialNumber: found.serialNumber,
        type: found.type,
        status: found.status,
        qrPayload: found.qrPayload,
        barcodePayload: found.barcodePayload,
        zplPayload:
          found.zplPayload ??
          generateZplForSingleLabel({
            code: found.code,
            serialNumber: found.serialNumber,
            cryptoUuid: found.cryptoUuid,
            type: found.type,
            productName: found.productName,
            qrPayload: found.qrPayload,
            sheetFormat: (found.sheetFormat as SheetFormatId) || "AVERY_A4_3X8",
          }),
        sheetFormat: (found.sheetFormat as SheetFormatId) || "AVERY_A4_3X8",
        productName: found.productName,
        assignedProductId: found.assignedProductId,
        assignedBatchId: found.assignedBatchId,
        assignedMaterialId: found.assignedMaterialId,
        assignedOrderId: found.assignedOrderId,
        assignedByActor: found.assignedByActor,
        assignedLocation: found.assignedLocation,
        assignedAtIso: found.assignedAt
          ? found.assignedAt.toISOString().slice(0, 19).replace("T", " ")
          : null,
        createdAtIso: found.createdAt
          .toISOString()
          .slice(0, 19)
          .replace("T", " "),
      };

      return {
        success: true,
        data: {
          label: serialized,
          requiresAssignment: found.status === "UNASSIGNED",
        },
      };
    } catch {
      return {
        success: false,
        error: "تعذر الاستعلام عن الملصق الممسوح ضوئياً.",
      };
    }
  });
}

/**
 * "Stick & Scan" Assignment Action:
 * Links an `UNASSIGNED` sticker to a specific Product, Batch, Raw Material, or Manufacturing Order
 * when scanned by a warehouse worker, and appends an immutable `TraceabilityLog` entry.
 */
export async function assignScannedLabelAction(
  rawInput: unknown
): Promise<
  ActionResult<{
    label: SerializedLabelRecord;
    linkedTitle: string;
    traceabilityHash: string | null;
  }>
> {
  return withSpan("action.assignScannedLabel", async () => {
    const parsed = AssignScannedLabelInputSchema.safeParse(rawInput);
    if (!parsed.success) {
      return {
        success: false,
        error:
          parsed.error.issues[0]?.message ??
          "بيانات ربط الملصق بالمنتج غير صالحة.",
        code: "VALIDATION_ERROR",
      };
    }

    const guard = await requireAuth("assignScannedLabelAction", 45);
    const actorName = guard.ok
      ? guard.user.name || guard.user.email
      : "Warehouse Scanner POS #01";

    const {
      code,
      targetType,
      productId,
      batchId,
      rawMaterialId,
      manufacturingOrderId,
      customProductName,
      locationName,
    } = parsed.data;

    let normalizedCode = code.trim();
    if (normalizedCode.includes("/scan/")) {
      const afterScan = normalizedCode.split("/scan/")[1] ?? normalizedCode;
      normalizedCode = afterScan.split("?")[0] ?? afterScan;
    }

    try {
      const existingLabel = await prisma.label.findFirst({
        where: {
          OR: [
            { code: { equals: normalizedCode, mode: "insensitive" } },
            { serialNumber: { equals: normalizedCode, mode: "insensitive" } },
            { code: { startsWith: normalizedCode, mode: "insensitive" } },
          ],
        },
        select: {
          id: true,
          code: true,
          cryptoUuid: true,
          serialNumber: true,
          type: true,
          qrPayload: true,
          barcodePayload: true,
          sheetFormat: true,
        },
      });

      if (!existingLabel) {
        return {
          success: false,
          error: `الملصق (${normalizedCode}) غير موجود في سجل الملصقات المطبوعة.`,
        };
      }

      let resolvedTitle = customProductName?.trim() || "";
      let resolvedProductId: string | null = null;
      let resolvedBatchId: string | null = null;
      let resolvedMaterialId: string | null = null;
      let resolvedOrderId: string | null = null;

      if (targetType === "PRODUCT" && productId) {
        const prod = await prisma.product.findUnique({
          where: { id: productId },
          select: { id: true, sku: true, nameAr: true, name: true },
        });
        if (prod) {
          resolvedProductId = prod.id;
          resolvedTitle = `${prod.nameAr || prod.name} (${prod.sku})`;
        }
      } else if (targetType === "BATCH" && batchId) {
        const batch = await prisma.batchNumber.findUnique({
          where: { id: batchId },
          select: {
            id: true,
            batchCode: true,
            rawMaterial: { select: { nameAr: true, name: true } },
          },
        });
        if (batch) {
          resolvedBatchId = batch.id;
          resolvedTitle = `دفعة ${batch.batchCode} — ${batch.rawMaterial.nameAr ?? batch.rawMaterial.name}`;
        }
      } else if (targetType === "RAW_MATERIAL" && rawMaterialId) {
        const mat = await prisma.rawMaterial.findUnique({
          where: { id: rawMaterialId },
          select: { id: true, sku: true, nameAr: true, name: true },
        });
        if (mat) {
          resolvedMaterialId = mat.id;
          resolvedTitle = `${mat.nameAr ?? mat.name} (${mat.sku})`;
        }
      } else if (targetType === "MANUFACTURING_ORDER" && manufacturingOrderId) {
        const mo = await prisma.manufacturingOrder.findUnique({
          where: { id: manufacturingOrderId },
          select: { id: true, orderCode: true, productName: true, batchId: true },
        });
        if (mo) {
          resolvedOrderId = mo.id;
          resolvedBatchId = mo.batchId;
          resolvedTitle = `${mo.productName} (${mo.orderCode})`;
        }
      }

      if (!resolvedTitle) {
        resolvedTitle =
          existingLabel.type === "CARTON"
            ? "صندوق شحن ملحفنة ملكي معتمد"
            : "ثوب ملحفنة ملكي — قطن تادلة الفاخر";
      }

      const updatedZpl = generateZplForSingleLabel({
        code: existingLabel.code,
        serialNumber: existingLabel.serialNumber,
        cryptoUuid: existingLabel.cryptoUuid,
        type: existingLabel.type,
        productName: resolvedTitle,
        qrPayload: existingLabel.qrPayload,
        sheetFormat: (existingLabel.sheetFormat as SheetFormatId) || "AVERY_A4_3X8",
      });

      const updated = await prisma.label.update({
        where: { id: existingLabel.id },
        data: {
          status: "ASSIGNED",
          productName: resolvedTitle,
          assignedProductId: resolvedProductId,
          assignedBatchId: resolvedBatchId,
          assignedMaterialId: resolvedMaterialId,
          assignedOrderId: resolvedOrderId,
          assignedByActor: actorName,
          assignedLocation: locationName,
          assignedAt: new Date(),
          zplPayload: updatedZpl,
        },
        select: {
          id: true,
          code: true,
          cryptoUuid: true,
          serialNumber: true,
          type: true,
          status: true,
          qrPayload: true,
          barcodePayload: true,
          zplPayload: true,
          sheetFormat: true,
          productName: true,
          assignedProductId: true,
          assignedBatchId: true,
          assignedMaterialId: true,
          assignedOrderId: true,
          assignedByActor: true,
          assignedLocation: true,
          assignedAt: true,
          createdAt: true,
        },
      });

      // Also record in TraceabilityLog if linked to a BatchNumber (or link to latest batch)
      let traceabilityHash: string | null = null;
      const targetBatch = resolvedBatchId
        ? await prisma.batchNumber.findUnique({
            where: { id: resolvedBatchId },
            select: { id: true, batchCode: true, blockchainHash: true },
          })
        : await prisma.batchNumber.findFirst({
            orderBy: { createdAt: "desc" },
            select: { id: true, batchCode: true, blockchainHash: true },
          });

      if (targetBatch) {
        traceabilityHash = computeQuantumChainHash({
          previousHash: targetBatch.blockchainHash,
          batchCode: targetBatch.batchCode,
          stage:
            existingLabel.type === "CARTON"
              ? "PACKAGING_CARTON"
              : "WAREHOUSE_STORAGE",
          locationName,
          timestampIso: new Date().toISOString(),
        });

        await prisma.traceabilityLog.create({
          data: {
            stage:
              existingLabel.type === "CARTON"
                ? "PACKAGING_CARTON"
                : "WAREHOUSE_STORAGE",
            locationName,
            latitude: 33.6069,
            longitude: -7.5326,
            previousHash: targetBatch.blockchainHash,
            currentHash: traceabilityHash,
            actorName,
            notes: `[Stick & Scan] ربط الملصق ${existingLabel.code} (${existingLabel.type}) بـ: ${resolvedTitle}`,
            batchId: targetBatch.id,
          },
          select: { id: true },
        });
      }

      revalidatePath("/settings/labels");
      revalidatePath("/traceability");

      return {
        success: true,
        data: {
          label: {
            id: updated.id,
            code: updated.code,
            cryptoUuid: updated.cryptoUuid,
            serialNumber: updated.serialNumber,
            type: updated.type,
            status: updated.status,
            qrPayload: updated.qrPayload,
            barcodePayload: updated.barcodePayload,
            zplPayload: updated.zplPayload ?? updatedZpl,
            sheetFormat: (updated.sheetFormat as SheetFormatId) || "AVERY_A4_3X8",
            productName: updated.productName,
            assignedProductId: updated.assignedProductId,
            assignedBatchId: updated.assignedBatchId,
            assignedMaterialId: updated.assignedMaterialId,
            assignedOrderId: updated.assignedOrderId,
            assignedByActor: updated.assignedByActor,
            assignedLocation: updated.assignedLocation,
            assignedAtIso: updated.assignedAt
              ? updated.assignedAt.toISOString().slice(0, 19).replace("T", " ")
              : null,
            createdAtIso: updated.createdAt
              .toISOString()
              .slice(0, 19)
              .replace("T", " "),
          },
          linkedTitle: resolvedTitle,
          traceabilityHash,
        },
      };
    } catch (error) {
      return {
        success: false,
        error:
          error instanceof Error
            ? `تعذر ربط الملصق بالمنتج: ${error.message}`
            : "حدث خطأ أثناء تنفيذ عملية Stick & Scan.",
      };
    }
  });
}
