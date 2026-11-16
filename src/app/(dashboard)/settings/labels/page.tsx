import { Suspense } from "react";
import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import { ensureQuantumSeedDataAction } from "@/features/traceability/actions";
import {
  ensureLabelSeedDataAction,
  type AssignableCatalogItem,
  type SerializedLabelRecord,
} from "@/features/labels/actions";
import {
  generateUniqueLabelBatchDescriptors,
  generateZplForSingleLabel,
} from "@/features/labels/lib/label-engine";
import type { SheetFormatId } from "@/features/labels/schemas";
import { LabelEngineWorkspaceClient } from "@/features/labels/components/LabelEngineWorkspaceClient";
import { DashboardSkeleton } from "@/components/shared/DashboardSkeleton";

async function LabelsEngineDataLoader() {
  await connection();
  await ensureQuantumSeedDataAction();
  await ensureLabelSeedDataAction();

  const [dbLabels, products, batches, rawMaterials, manufacturingOrders, company] =
    await Promise.all([
      prisma.label
        .findMany({
          orderBy: { createdAt: "desc" },
          take: 100,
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
        })
        .catch(() => []),
      prisma.product
        .findMany({
          where: { isActive: true },
          take: 25,
          select: {
            id: true,
            sku: true,
            name: true,
            nameAr: true,
            currentPosPriceMad: true,
          },
        })
        .catch(() => []),
      prisma.batchNumber
        .findMany({
          orderBy: { createdAt: "desc" },
          take: 20,
          select: {
            id: true,
            batchCode: true,
            currentStage: true,
            rawMaterial: {
              select: { name: true, nameAr: true },
            },
          },
        })
        .catch(() => []),
      prisma.rawMaterial
        .findMany({
          take: 20,
          select: {
            id: true,
            sku: true,
            name: true,
            nameAr: true,
            category: true,
          },
        })
        .catch(() => []),
      prisma.manufacturingOrder
        .findMany({
          take: 20,
          select: {
            id: true,
            orderCode: true,
            productName: true,
            status: true,
          },
        })
        .catch(() => []),
      prisma.company
        .findFirst({
          where: { code: "MLAHFNA-HQ" },
          select: { name: true },
        })
        .catch(() => null),
    ]);

  const serializedLabels: SerializedLabelRecord[] =
    dbLabels.length > 0
      ? dbLabels.map((l) => ({
          id: l.id,
          code: l.code,
          cryptoUuid: l.cryptoUuid,
          serialNumber: l.serialNumber,
          type: l.type,
          status: l.status,
          qrPayload: l.qrPayload,
          barcodePayload: l.barcodePayload,
          zplPayload:
            l.zplPayload ??
            generateZplForSingleLabel({
              code: l.code,
              serialNumber: l.serialNumber,
              cryptoUuid: l.cryptoUuid,
              type: l.type,
              productName: l.productName,
              qrPayload: l.qrPayload,
              sheetFormat: (l.sheetFormat as SheetFormatId) || "AVERY_A4_3X8",
            }),
          sheetFormat: (l.sheetFormat as SheetFormatId) || "AVERY_A4_3X8",
          productName: l.productName,
          assignedProductId: l.assignedProductId,
          assignedBatchId: l.assignedBatchId,
          assignedMaterialId: l.assignedMaterialId,
          assignedOrderId: l.assignedOrderId,
          assignedByActor: l.assignedByActor,
          assignedLocation: l.assignedLocation,
          assignedAtIso: l.assignedAt
            ? l.assignedAt.toISOString().slice(0, 19).replace("T", " ")
            : null,
          createdAtIso: l.createdAt
            .toISOString()
            .slice(0, 19)
            .replace("T", " "),
        }))
      : generateUniqueLabelBatchDescriptors({
          type: "ITEM",
          quantity: 24,
          startSequence: 1,
          year: 2026,
          sheetFormat: "AVERY_A4_3X8",
        }).map((d, idx) => ({
          id: `fallback_${idx}`,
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
          createdAtIso: new Date().toISOString().slice(0, 19).replace("T", " "),
        }));

  const catalogItems: AssignableCatalogItem[] = [
    ...products.map((p) => ({
      id: p.id,
      code: p.sku,
      name: p.nameAr || p.name,
      category: "PRODUCT" as const,
      subtitle: `${p.currentPosPriceMad} MAD`,
    })),
    ...batches.map((b) => ({
      id: b.id,
      code: b.batchCode,
      name: `دفعة ${b.batchCode} — ${b.rawMaterial.nameAr ?? b.rawMaterial.name}`,
      category: "BATCH" as const,
      subtitle: b.currentStage,
    })),
    ...manufacturingOrders.map((mo) => ({
      id: mo.id,
      code: mo.orderCode,
      name: mo.productName,
      category: "MANUFACTURING_ORDER" as const,
      subtitle: mo.status,
    })),
    ...rawMaterials.map((rm) => ({
      id: rm.id,
      code: rm.sku,
      name: rm.nameAr ?? rm.name,
      category: "RAW_MATERIAL" as const,
      subtitle: rm.category,
    })),
  ];

  if (catalogItems.length === 0) {
    catalogItems.push(
      {
        id: "default_mlahfna_1",
        code: "MLH-SAHARA-01",
        name: "ملحفنة صحراوية ملكية حرير وقطن تادلة (Grade A+)",
        category: "PRODUCT",
        subtitle: "1,450 MAD",
      },
      {
        id: "default_carton_1",
        code: "CRT-RFID-2026",
        name: "كرتونة شحن مصفحة بشريحة RFID — 24 ثوب",
        category: "BATCH",
        subtitle: "PACKAGING_CARTON",
      }
    );
  }

  return (
    <LabelEngineWorkspaceClient
      initialLabels={serializedLabels}
      catalogItems={catalogItems}
      companyName={company?.name ?? "Mlahfna Holding S.A."}
    />
  );
}

export default function LabelsSettingsPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-slate-950 p-6 lg:p-8">
          <DashboardSkeleton />
        </div>
      }
    >
      <LabelsEngineDataLoader />
    </Suspense>
  );
}
