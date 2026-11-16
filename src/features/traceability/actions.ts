"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/rbac";
import { withResilience } from "@/lib/resilience";
import { withSpan } from "@/lib/telemetry";
import { emitQuantumEvent } from "@/features/traceability/lib/quantum-events";
import type { ActionResult } from "@/features/auth/schemas";
import {
  CreateBatchInputSchema,
  AdvanceBatchStageInputSchema,
  CreateReturnRequestInputSchema,
  computeQuantumChainHash,
} from "@/features/traceability/schemas";

export async function ensureQuantumSeedDataAction(): Promise<
  ActionResult<{ seeded: boolean }>
> {
  return withSpan("action.ensureQuantumSeedData", async () => {
    try {
      const existingCount = await withResilience(
        { operationName: "db.batchNumber.count", maxRetries: 2, timeoutMs: 4000 },
        () => prisma.batchNumber.count()
      );

      if (existingCount > 0) {
        return { success: true, data: { seeded: false } };
      }

      const company = await prisma.company.findFirst({
        where: { code: "MLAHFNA-HQ" },
        select: { id: true },
      });
      const companyId = company?.id ?? null;

      // 1. Seed Suppliers
      const supplierCotton = await prisma.supplier.upsert({
        where: { code: "SUP-TADLA-COTTON" },
        update: {},
        create: {
          code: "SUP-TADLA-COTTON",
          name: "Coopérative Cotonnière Tadla-Azilal",
          ice: "002345678000041",
          country: "MA",
          city: "Béni Mellal",
          contactEmail: "qualite@tadla-coton.ma",
          esgScore: 96.4,
          reliabilityScore: 99.1,
          cgncAccountCode: "4411",
          companyId,
        },
      });

      const supplierYarn = await prisma.supplier.upsert({
        where: { code: "SUP-TANGER-SPIN" },
        update: {},
        create: {
          code: "SUP-TANGER-SPIN",
          name: "Filature Atlas Nord S.A.",
          ice: "003456789000018",
          country: "MA",
          city: "Tanger",
          contactEmail: "logistique@filature-atlas.ma",
          esgScore: 93.8,
          reliabilityScore: 97.6,
          cgncAccountCode: "4411",
          companyId,
        },
      });

      const supplierCarton = await prisma.supplier.upsert({
        where: { code: "SUP-CASA-PACK" },
        update: {},
        create: {
          code: "SUP-CASA-PACK",
          name: "Cartonnerie Éco-Maroc Ain Sebaa",
          ice: "004567891000077",
          country: "MA",
          city: "Casablanca",
          contactEmail: "orders@ecomaroc-pack.ma",
          esgScore: 95.0,
          reliabilityScore: 98.5,
          cgncAccountCode: "4411",
          companyId,
        },
      });

      // 2. Seed Raw Materials (Cotton, Yarn, Cartons)
      const rmCotton = await prisma.rawMaterial.upsert({
        where: { sku: "RM-COT-TADLA-01" },
        update: {},
        create: {
          sku: "RM-COT-TADLA-01",
          name: "Coton Peigné Royal Tadla (Fibre Extra-Longue)",
          nameAr: "قطن ممشط ملكي تادلة (ألياف طويلة جداً)",
          category: "COTTON",
          unit: "KG",
          moisturePct: 7.4,
          micronaireIndex: 3.9,
          unitCostMad: 42.5,
          stockQuantity: 14800,
          cgncAccountCode: "3121",
          supplierId: supplierCotton.id,
          companyId,
        },
      });

      const rmYarn = await prisma.rawMaterial.upsert({
        where: { sku: "RM-YRN-NE60-02" },
        update: {},
        create: {
          sku: "RM-YRN-NE60-02",
          name: "Fil de Soie & Coton Retors Ne 60/2 Mlahfna",
          nameAr: "غزل الحرير والقطن المبروم Ne 60/2",
          category: "YARN",
          unit: "CONE",
          moisturePct: 6.8,
          micronaireIndex: 4.1,
          unitCostMad: 118.0,
          stockQuantity: 6200,
          cgncAccountCode: "3121",
          supplierId: supplierYarn.id,
          companyId,
        },
      });

      const rmCarton = await prisma.rawMaterial.upsert({
        where: { sku: "RM-CRT-RFID-03" },
        update: {},
        create: {
          sku: "RM-CRT-RFID-03",
          name: "Carton Blindé Double-Cannelure avec Tag RFID UHF",
          nameAr: "صناديق كرتون مزدوجة مزودة بشريحة RFID",
          category: "CARTON",
          unit: "BOX",
          moisturePct: 5.2,
          unitCostMad: 16.5,
          stockQuantity: 9500,
          cgncAccountCode: "3122",
          supplierId: supplierCarton.id,
          companyId,
        },
      });

      // 3. Seed Production Line & Machines
      const line1 = await prisma.productionLine.upsert({
        where: { code: "LINE-TNG-ALPHA" },
        update: {},
        create: {
          code: "LINE-TNG-ALPHA",
          name: "Ligne Tissage & Finition Quantum Alpha (Tanger-Med)",
          factoryLocation: "Zone Franche Tanger-Med, Secteur Textile B4",
          oeeAvailability: 97.2,
          oeePerformance: 95.6,
          oeeQuality: 99.4,
          energyKwhPerHour: 52.3,
          companyId,
        },
      });

      await prisma.machine.upsert({
        where: { code: "MCH-LOOM-01" },
        update: {},
        create: {
          code: "MCH-LOOM-01",
          name: "Métier à Tisser Jet d'Air Picanol OmniPlus-i",
          machineType: "AIR_JET_LOOM",
          rpm: 1380,
          temperatureC: 36.4,
          vibrationMmPerSec: 1.15,
          aiFailureRiskPct: 1.4,
          isOperational: true,
          productionLineId: line1.id,
        },
      });

      await prisma.machine.upsert({
        where: { code: "MCH-SPIN-02" },
        update: {},
        create: {
          code: "MCH-SPIN-02",
          name: "Continu à Filer Rieter G 38 Automatisé",
          machineType: "RING_SPINNER",
          rpm: 18500,
          temperatureC: 39.1,
          vibrationMmPerSec: 1.62,
          aiFailureRiskPct: 3.2,
          isOperational: true,
          productionLineId: line1.id,
        },
      });

      await prisma.machine.upsert({
        where: { code: "MCH-PACK-03" },
        update: {},
        create: {
          code: "MCH-PACK-03",
          name: "Encartonneuse Robotisée RFID Laser-Seal",
          machineType: "AUTO_CARTONER",
          rpm: 420,
          temperatureC: 29.8,
          vibrationMmPerSec: 0.75,
          aiFailureRiskPct: 0.8,
          isOperational: true,
          productionLineId: line1.id,
        },
      });

      // 4. Seed IoT Devices across Morocco Corridor
      const iotTadla = await prisma.ioTDevice.upsert({
        where: { deviceCode: "IOT-MOIST-TADLA-01" },
        update: {},
        create: {
          deviceCode: "IOT-MOIST-TADLA-01",
          name: "Capteur Hygrométrie Balles de Coton #01",
          type: "MOISTURE_SENSOR",
          locationLabel: "Silo Coton Béni Mellal",
          latitude: 32.3373,
          longitude: -6.3498,
          batteryPct: 96,
          temperatureC: 24.2,
          humidityPct: 44.5,
          isOnline: true,
          companyId,
        },
      });

      const iotTanger = await prisma.ioTDevice.upsert({
        where: { deviceCode: "IOT-RFID-TNG-02" },
        update: {},
        create: {
          deviceCode: "IOT-RFID-TNG-02",
          name: "Portique RFID UHF Quai Tanger-Med",
          type: "RFID_READER",
          locationLabel: "Usine Tanger-Med Quai #4",
          latitude: 35.8844,
          longitude: -5.5026,
          batteryPct: 100,
          temperatureC: 21.1,
          humidityPct: 54.0,
          isOnline: true,
          companyId,
        },
      });

      const iotCasaGps = await prisma.ioTDevice.upsert({
        where: { deviceCode: "IOT-GPS-CNTR-03" },
        update: {},
        create: {
          deviceCode: "IOT-GPS-CNTR-03",
          name: "Balise GPS/LoRa Conteneur Frigorifique #MA-884",
          type: "GPS_CONTAINER_TRACKER",
          locationLabel: "Autoroute A5 Tanger -> Casablanca",
          latitude: 33.5731,
          longitude: -7.5898,
          batteryPct: 89,
          temperatureC: 19.5,
          humidityPct: 47.0,
          isOnline: true,
          companyId,
        },
      });

      // 5. Seed 3 End-to-End Batches
      const nowIso = new Date().toISOString();
      const hash1 = computeQuantumChainHash({
        previousHash: "0xGENESIS_MLAHFNA_0000",
        batchCode: "LOT-MLH-2026-001",
        stage: "CLIENT_HANDOVER",
        locationName: "Boutique Flagship Casablanca Anfa",
        timestampIso: nowIso,
      });

      const batch1 = await prisma.batchNumber.upsert({
        where: { batchCode: "LOT-MLH-2026-001" },
        update: {},
        create: {
          batchCode: "LOT-MLH-2026-001",
          qrPayload: "https://mlahfna.ma/verify/LOT-MLH-2026-001",
          blockchainHash: hash1,
          currentStage: "CLIENT_HANDOVER",
          quantity: 1200,
          unit: "KG",
          aiQualityGrade: "A+ (99.6% YOLOv8)",
          carbonFootprintKg: 9.8,
          waterLitersUsed: 310,
          originRegion: "Tadla-Azilal -> Tanger -> Casablanca",
          destinationClient: "Boutique Royal Anfa & Clients VIP",
          rawMaterialId: rmCotton.id,
          supplierId: supplierCotton.id,
          companyId,
        },
      });

      const hash2 = computeQuantumChainHash({
        previousHash: "0xGENESIS_MLAHFNA_0000",
        batchCode: "LOT-YRN-2026-002",
        stage: "SPINNING_WEAVING",
        locationName: "Usine Tanger-Med Ligne Alpha",
        timestampIso: nowIso,
      });

      const batch2 = await prisma.batchNumber.upsert({
        where: { batchCode: "LOT-YRN-2026-002" },
        update: {},
        create: {
          batchCode: "LOT-YRN-2026-002",
          qrPayload: "https://mlahfna.ma/verify/LOT-YRN-2026-002",
          blockchainHash: hash2,
          currentStage: "SPINNING_WEAVING",
          quantity: 850,
          unit: "CONE",
          aiQualityGrade: "A+ (99.1% YOLOv8)",
          carbonFootprintKg: 7.4,
          waterLitersUsed: 245,
          originRegion: "Tanger-Tetouan-Al Hoceima",
          destinationClient: "Showroom Marrakech Guéliz",
          rawMaterialId: rmYarn.id,
          supplierId: supplierYarn.id,
          companyId,
        },
      });

      const hash3 = computeQuantumChainHash({
        previousHash: "0xGENESIS_MLAHFNA_0000",
        batchCode: "LOT-CRT-2026-003",
        stage: "CONTAINER_TRANSIT",
        locationName: "Corridor Logistique Casablanca -> Dakhla",
        timestampIso: nowIso,
      });

      const batch3 = await prisma.batchNumber.upsert({
        where: { batchCode: "LOT-CRT-2026-003" },
        update: {},
        create: {
          batchCode: "LOT-CRT-2026-003",
          qrPayload: "https://mlahfna.ma/verify/LOT-CRT-2026-003",
          blockchainHash: hash3,
          currentStage: "CONTAINER_TRANSIT",
          quantity: 400,
          unit: "BOX",
          aiQualityGrade: "A (98.7% YOLOv8)",
          carbonFootprintKg: 5.2,
          waterLitersUsed: 95,
          originRegion: "Casablanca Ain Sebaa",
          destinationClient: "Centre Distribution Laâyoune & Dakhla",
          rawMaterialId: rmCarton.id,
          supplierId: supplierCarton.id,
          companyId,
        },
      });

      // 6. Seed Manufacturing Order & Quality Checks
      const mo1 = await prisma.manufacturingOrder.upsert({
        where: { orderCode: "OF-2026-9001" },
        update: {},
        create: {
          orderCode: "OF-2026-9001",
          productName: "Mlahfna Impériale Soie & Coton Peigné (Collection Sahara)",
          targetUnits: 500,
          completedUnits: 500,
          scrapUnits: 2,
          status: "COMPLETED",
          batchId: batch1.id,
          productionLineId: line1.id,
          companyId,
        },
      });

      await prisma.manufacturingOrder.upsert({
        where: { orderCode: "OF-2026-9002" },
        update: {},
        create: {
          orderCode: "OF-2026-9002",
          productName: "Mlahfna Prestige Fil d'Or & Coton Bio",
          targetUnits: 800,
          completedUnits: 540,
          scrapUnits: 4,
          status: "IN_PRODUCTION",
          batchId: batch2.id,
          productionLineId: line1.id,
          companyId,
        },
      });

      await prisma.qualityCheck.upsert({
        where: { checkCode: "QC-AI-2026-01" },
        update: {},
        create: {
          checkCode: "QC-AI-2026-01",
          inspectorName: "YOLOv8 Vision Cam #04 + Ing. Salma Bennani",
          aiVisionConfidence: 99.6,
          defectRatePct: 0.12,
          tensileStrengthN: 435.0,
          passed: true,
          notes: "Zéro défaut de trame détecté. Densité fil conforme norme ISO-9001.",
          batchId: batch1.id,
          manufacturingOrderId: mo1.id,
        },
      });

      // 7. Seed Immutable TraceabilityLogs for Batch 1
      const step1Hash = computeQuantumChainHash({
        previousHash: "0xGENESIS_MLAHFNA_0000",
        batchCode: batch1.batchCode,
        stage: "RAW_MATERIAL_INTAKE",
        locationName: "Silo Coton Béni Mellal",
        timestampIso: "2026-11-10T08:00:00.000Z",
      });
      const step2Hash = computeQuantumChainHash({
        previousHash: step1Hash,
        batchCode: batch1.batchCode,
        stage: "SPINNING_WEAVING",
        locationName: "Usine Tanger-Med Ligne Alpha",
        timestampIso: "2026-11-12T11:30:00.000Z",
      });
      const step3Hash = computeQuantumChainHash({
        previousHash: step2Hash,
        batchCode: batch1.batchCode,
        stage: "PACKAGING_CARTON",
        locationName: "Centre Logistique Ain Sebaa",
        timestampIso: "2026-11-13T16:15:00.000Z",
      });

      await prisma.traceabilityLog.createMany({
        data: [
          {
            stage: "RAW_MATERIAL_INTAKE",
            locationName: "Coopérative Cotonnière Béni Mellal (Tadla)",
            latitude: 32.3373,
            longitude: -6.3498,
            temperatureC: 24.1,
            humidityPct: 44.0,
            previousHash: "0xGENESIS_MLAHFNA_0000",
            currentHash: step1Hash,
            actorName: "Capteur IoT #IOT-MOIST-TADLA-01",
            notes: "Réception 1200 KG Coton Peigné Grade A+. Humidité certifiée 7.4%.",
            batchId: batch1.id,
            iotDeviceId: iotTadla.id,
          },
          {
            stage: "SPINNING_WEAVING",
            locationName: "Usine Tanger-Med — Ligne Tissage Alpha",
            latitude: 35.8844,
            longitude: -5.5026,
            temperatureC: 22.0,
            humidityPct: 51.0,
            previousHash: step1Hash,
            currentHash: step2Hash,
            actorName: "Portique RFID #IOT-RFID-TNG-02",
            notes: "Filature Ne 60/2 et tissage jet d'air complétés. OEE Ligne: 97.4%.",
            batchId: batch1.id,
            iotDeviceId: iotTanger.id,
          },
          {
            stage: "PACKAGING_CARTON",
            locationName: "Hub Logistique Casablanca Ain Sebaa",
            latitude: 33.6069,
            longitude: -7.5326,
            temperatureC: 20.4,
            humidityPct: 46.5,
            previousHash: step2Hash,
            currentHash: step3Hash,
            actorName: "Robot Encartonneur #MCH-PACK-03",
            notes: "Conditionnement en cartons blindés RFID + scellé holographique QR.",
            batchId: batch1.id,
            iotDeviceId: iotCasaGps.id,
          },
          {
            stage: "CLIENT_HANDOVER",
            locationName: "Boutique Flagship Casablanca Boulevard d'Anfa",
            latitude: 33.5912,
            longitude: -7.6351,
            temperatureC: 21.0,
            humidityPct: 45.0,
            previousHash: step3Hash,
            currentHash: hash1,
            actorName: "POS Terminal #ANFA-01",
            notes: "Livraison finale client vérifiée par scan QR & activation garantie numérique.",
            batchId: batch1.id,
          },
        ],
      });

      // 8. Seed Warranty, ClientFeedback & ReturnRequest
      await prisma.warranty.upsert({
        where: { certificateCode: "WRT-MLH-2026-0001" },
        update: {},
        create: {
          certificateCode: "WRT-MLH-2026-0001",
          clientName: "Lalla Kenza El Fassi",
          clientPhone: "+212 661 44 88 99",
          garmentSerial: "SN-MLH-2026-88412",
          validUntil: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
          isActive: true,
          batchId: batch1.id,
        },
      });

      await prisma.clientFeedback.create({
        data: {
          clientName: "Lalla Kenza El Fassi",
          rating: 5,
          sentiment: "POSITIVE",
          comment:
            "جودة استثنائية للثوب، ومسح رمز QR أظهر لي مصدر القطن من تادلة وتاريخ التصنيع في طنجة بدقة مذهلة!",
          batchId: batch1.id,
        },
      });

      await prisma.returnRequest.upsert({
        where: { rmaCode: "RMA-2026-0042" },
        update: {},
        create: {
          rmaCode: "RMA-2026-0042",
          clientName: "Galerie Prestige Rabat Agdal",
          reason: "Boîte carton externe légèrement comprimée durant le transport routier (remplacement emballage)",
          status: "APPROVED_EXCHANGE",
          refundAmountMad: 450,
          cgncCreditNote: "7119",
          batchId: batch3.id,
        },
      });

      return { success: true, data: { seeded: true } };
    } catch (error) {
      return {
        success: false,
        error:
          error instanceof Error
            ? error.message
            : "تعذر تهيئة بيانات التتبع الكمي.",
      };
    }
  });
}

export async function createTraceabilityBatchAction(
  rawInput: unknown
): Promise<
  ActionResult<{
    id: string;
    batchCode: string;
    blockchainHash: string;
    qrPayload: string;
  }>
> {
  return withSpan("action.createTraceabilityBatch", async () => {
    const guard = await requireAuth("createTraceabilityBatchAction", 30);
    if (!guard.ok) {
      return { success: false, error: guard.error, code: guard.code };
    }

    const parsed = CreateBatchInputSchema.safeParse(rawInput);
    if (!parsed.success) {
      return {
        success: false,
        error: parsed.error.issues[0]?.message ?? "بيانات الدفعة غير صالحة",
        code: "VALIDATION_ERROR",
      };
    }

    const data = parsed.data;
    const nowIso = new Date().toISOString();
    const genesisHash = computeQuantumChainHash({
      previousHash: "0xGENESIS_MLAHFNA_0000",
      batchCode: data.batchCode,
      stage: "RAW_MATERIAL_INTAKE",
      locationName: data.originRegion,
      timestampIso: nowIso,
    });
    const qrPayload = `https://mlahfna.ma/verify/${data.batchCode}`;

    try {
      const created = await withResilience(
        { operationName: "db.traceability.createBatchTx", maxRetries: 2, timeoutMs: 5000 },
        async () => {
          const supplierCode = `SUP-${data.supplierName
            .toUpperCase()
            .replace(/[^A-Z0-9]/g, "")
            .slice(0, 8) || "GEN"}`;

          const supplier = await prisma.supplier.upsert({
            where: { code: supplierCode },
            update: { name: data.supplierName },
            create: {
              code: supplierCode,
              name: data.supplierName,
              country: "MA",
              city: data.originRegion,
              companyId: guard.user.companyId,
            },
            select: { id: true },
          });

          const sku = `RM-${data.materialCategory}-${data.batchCode.slice(-4)}`;
          const rawMaterial = await prisma.rawMaterial.upsert({
            where: { sku },
            update: {
              stockQuantity: { increment: data.quantity },
            },
            create: {
              sku,
              name: data.materialName,
              nameAr: data.materialName,
              category: data.materialCategory,
              unit: data.unit,
              stockQuantity: data.quantity,
              supplierId: supplier.id,
              companyId: guard.user.companyId,
            },
            select: { id: true },
          });

          const batch = await prisma.batchNumber.create({
            data: {
              batchCode: data.batchCode,
              qrPayload,
              blockchainHash: genesisHash,
              currentStage: "RAW_MATERIAL_INTAKE",
              quantity: data.quantity,
              unit: data.unit,
              originRegion: data.originRegion,
              destinationClient: data.destinationClient ?? "مستودع مجموعة ملحفنة المركزي",
              rawMaterialId: rawMaterial.id,
              supplierId: supplier.id,
              companyId: guard.user.companyId,
            },
            select: {
              id: true,
              batchCode: true,
              blockchainHash: true,
              qrPayload: true,
            },
          });

          await prisma.traceabilityLog.create({
            data: {
              stage: "RAW_MATERIAL_INTAKE",
              locationName: data.originRegion,
              latitude: 32.3373,
              longitude: -6.3498,
              previousHash: "0xGENESIS_MLAHFNA_0000",
              currentHash: genesisHash,
              actorName: guard.user.name || guard.user.email,
              notes: `استلام الدفعة الأولية (${data.quantity} ${data.unit}) من ${data.supplierName} — قيد محاسبي CGNC 3121.`,
              batchId: batch.id,
            },
            select: { id: true },
          });

          return batch;
        }
      );

      emitQuantumEvent({
        eventType: "BATCH_INTAKE_REGISTERED",
        batchCode: created.batchCode,
        stage: "RAW_MATERIAL_INTAKE",
        cgncJournalImpact: "DEBIT 3121 (Matières premières) / CREDIT 4411 (Fournisseurs)",
        metadata: {
          quantity: data.quantity,
          unit: data.unit,
          hash: created.blockchainHash,
        },
      });

      revalidatePath("/traceability");
      return { success: true, data: created };
    } catch (error) {
      return {
        success: false,
        error:
          error instanceof Error && error.message.includes("Unique constraint")
            ? "رمز الدفعة مسجل مسبقاً. يرجى اختيار رمز فريد."
            : "حدث خطأ أثناء تسجيل الدفعة في سجل البلوكشين المحاسبي.",
      };
    }
  });
}

export async function advanceBatchStageAction(
  rawInput: unknown
): Promise<
  ActionResult<{
    batchId: string;
    nextStage: string;
    newHash: string;
  }>
> {
  return withSpan("action.advanceBatchStage", async () => {
    const guard = await requireAuth("advanceBatchStageAction", 40);
    if (!guard.ok) {
      return { success: false, error: guard.error, code: guard.code };
    }

    const parsed = AdvanceBatchStageInputSchema.safeParse(rawInput);
    if (!parsed.success) {
      return {
        success: false,
        error: parsed.error.issues[0]?.message ?? "بيانات الانتقال غير صالحة",
      };
    }

    const {
      batchId,
      nextStage,
      locationName,
      latitude,
      longitude,
      temperatureC,
      humidityPct,
      notes,
    } = parsed.data;

    try {
      const existing = await prisma.batchNumber.findUnique({
        where: { id: batchId },
        select: {
          id: true,
          batchCode: true,
          blockchainHash: true,
        },
      });

      if (!existing) {
        return { success: false, error: "الدفعة المطلوبة غير موجودة." };
      }

      const newHash = computeQuantumChainHash({
        previousHash: existing.blockchainHash,
        batchCode: existing.batchCode,
        stage: nextStage,
        locationName,
        timestampIso: new Date().toISOString(),
      });

      await withResilience(
        { operationName: "db.traceability.advanceStageTx", maxRetries: 2, timeoutMs: 4500 },
        () =>
          prisma.$transaction([
            prisma.batchNumber.update({
              where: { id: existing.id },
              data: {
                currentStage: nextStage,
                blockchainHash: newHash,
              },
              select: { id: true },
            }),
            prisma.traceabilityLog.create({
              data: {
                stage: nextStage,
                locationName,
                latitude,
                longitude,
                temperatureC,
                humidityPct,
                previousHash: existing.blockchainHash,
                currentHash: newHash,
                actorName: guard.user.name || guard.user.email,
                notes:
                  notes ??
                  `انتقال موثق رقمياً إلى المرحلة ${nextStage} في ${locationName}`,
                batchId: existing.id,
              },
              select: { id: true },
            }),
          ])
      );

      emitQuantumEvent({
        eventType: "STAGE_TRANSITION_COMMITTED",
        batchCode: existing.batchCode,
        stage: nextStage,
        cgncJournalImpact:
          nextStage === "CLIENT_HANDOVER"
            ? "DEBIT 3421 (Clients) / CREDIT 7121 (Ventes de biens produits) + 4455 (TVA 20%)"
            : "MOUVEMENT INTERNE STOCK (Classe 3 CGNC)",
        metadata: {
          locationName,
          newHash,
        },
      });

      revalidatePath("/traceability");
      return {
        success: true,
        data: { batchId: existing.id, nextStage, newHash },
      };
    } catch {
      return {
        success: false,
        error: "تعذر تحديث مرحلة التتبع في قاعدة البيانات.",
      };
    }
  });
}

export async function createReturnRequestAction(
  rawInput: unknown
): Promise<ActionResult<{ rmaCode: string }>> {
  return withSpan("action.createReturnRequest", async () => {
    const guard = await requireAuth("createReturnRequestAction", 20);
    if (!guard.ok) {
      return { success: false, error: guard.error, code: guard.code };
    }

    const parsed = CreateReturnRequestInputSchema.safeParse(rawInput);
    if (!parsed.success) {
      return {
        success: false,
        error: parsed.error.issues[0]?.message ?? "بيانات طلب الإرجاع غير صالحة",
      };
    }

    const { batchId, clientName, reason, refundAmountMad } = parsed.data;
    const rmaCode = `RMA-2026-${Math.floor(1000 + Math.random() * 9000)}`;

    try {
      const batch = await prisma.batchNumber.findUnique({
        where: { id: batchId },
        select: { id: true, batchCode: true, blockchainHash: true },
      });

      if (!batch) {
        return { success: false, error: "الدفعة غير موجودة." };
      }

      const returnHash = computeQuantumChainHash({
        previousHash: batch.blockchainHash,
        batchCode: batch.batchCode,
        stage: "POST_SALE_RETURN",
        locationName: clientName,
        timestampIso: new Date().toISOString(),
      });

      await withResilience(
        { operationName: "db.traceability.createRmaTx", maxRetries: 2, timeoutMs: 4500 },
        () =>
          prisma.$transaction([
            prisma.returnRequest.create({
              data: {
                rmaCode,
                clientName,
                reason,
                refundAmountMad,
                status: "APPROVED_EXCHANGE",
                cgncCreditNote: "7119",
                batchId: batch.id,
              },
              select: { id: true },
            }),
            prisma.batchNumber.update({
              where: { id: batch.id },
              data: {
                currentStage: "POST_SALE_RETURN",
                blockchainHash: returnHash,
              },
              select: { id: true },
            }),
            prisma.traceabilityLog.create({
              data: {
                stage: "POST_SALE_RETURN",
                locationName: `خدمة ما بعد البيع — ${clientName}`,
                latitude: 33.5731,
                longitude: -7.5898,
                previousHash: batch.blockchainHash,
                currentHash: returnHash,
                actorName: guard.user.name || guard.user.email,
                notes: `فتح ملف استرجاع (${rmaCode}): ${reason} — إشعار دائن CGNC 7119 بقيمة ${refundAmountMad} درهم.`,
                batchId: batch.id,
              },
              select: { id: true },
            }),
          ])
      );

      emitQuantumEvent({
        eventType: "POST_SALE_RMA_CREATED",
        batchCode: batch.batchCode,
        stage: "POST_SALE_RETURN",
        cgncJournalImpact: `DEBIT 7119 (RRR accordés) ${refundAmountMad} MAD / CREDIT 3421 (Clients)`,
        metadata: { rmaCode, clientName, refundAmountMad },
      });

      revalidatePath("/traceability");
      return { success: true, data: { rmaCode } };
    } catch {
      return {
        success: false,
        error: "تعذر تسجيل طلب الإرجاع (RMA) حالياً.",
      };
    }
  });
}
