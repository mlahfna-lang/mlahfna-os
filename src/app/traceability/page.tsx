import { Suspense } from "react";
import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import { ensureQuantumSeedDataAction } from "@/features/traceability/actions";
import {
  QuantumTraceabilityClient,
  type SerializedBatch,
  type SerializedProductionLine,
  type SerializedIoTDevice,
  type SerializedReturnRequest,
} from "@/features/traceability/components/QuantumTraceabilityClient";
import { DashboardSkeleton } from "@/components/shared/DashboardSkeleton";

async function QuantumTraceabilityLoader() {
  await connection();
  await ensureQuantumSeedDataAction();

  const [batches, lines, iotDevices, returns] = await Promise.all([
    prisma.batchNumber.findMany({
      orderBy: { createdAt: "desc" },
      take: 25,
      include: {
        rawMaterial: {
          select: { name: true, nameAr: true, category: true },
        },
        supplier: {
          select: { name: true },
        },
        traceabilityLogs: {
          orderBy: { recordedAt: "asc" },
        },
      },
    }),
    prisma.productionLine.findMany({
      include: {
        machines: true,
      },
    }),
    prisma.ioTDevice.findMany({
      orderBy: { deviceCode: "asc" },
    }),
    prisma.returnRequest.findMany({
      orderBy: { createdAt: "desc" },
      take: 10,
      include: {
        batch: {
          select: { batchCode: true },
        },
      },
    }),
  ]);

  const serializedBatches: SerializedBatch[] = batches.map((b) => ({
    id: b.id,
    batchCode: b.batchCode,
    qrPayload: b.qrPayload,
    blockchainHash: b.blockchainHash,
    currentStage: b.currentStage,
    quantity: b.quantity,
    unit: b.unit,
    aiQualityGrade: b.aiQualityGrade,
    carbonFootprintKg: b.carbonFootprintKg,
    waterLitersUsed: b.waterLitersUsed,
    originRegion: b.originRegion,
    destinationClient: b.destinationClient,
    materialName: b.rawMaterial.nameAr ?? b.rawMaterial.name,
    materialCategory: b.rawMaterial.category,
    supplierName: b.supplier.name,
    logs: b.traceabilityLogs.map((l) => ({
      id: l.id,
      stage: l.stage,
      locationName: l.locationName,
      latitude: l.latitude,
      longitude: l.longitude,
      temperatureC: l.temperatureC,
      humidityPct: l.humidityPct,
      previousHash: l.previousHash,
      currentHash: l.currentHash,
      actorName: l.actorName,
      notes: l.notes,
      recordedAtIso: l.recordedAt.toISOString().slice(0, 19).replace("T", " "),
    })),
  }));

  const serializedLines: SerializedProductionLine[] = lines.map((line) => ({
    id: line.id,
    code: line.code,
    name: line.name,
    factoryLocation: line.factoryLocation,
    oeeAvailability: line.oeeAvailability,
    oeePerformance: line.oeePerformance,
    oeeQuality: line.oeeQuality,
    energyKwhPerHour: line.energyKwhPerHour,
    machines: line.machines.map((m) => ({
      id: m.id,
      code: m.code,
      name: m.name,
      machineType: m.machineType,
      rpm: m.rpm,
      temperatureC: m.temperatureC,
      vibrationMmPerSec: m.vibrationMmPerSec,
      aiFailureRiskPct: m.aiFailureRiskPct,
      isOperational: m.isOperational,
    })),
  }));

  const serializedIoT: SerializedIoTDevice[] = iotDevices.map((d) => ({
    id: d.id,
    deviceCode: d.deviceCode,
    name: d.name,
    type: d.type,
    locationLabel: d.locationLabel,
    latitude: d.latitude,
    longitude: d.longitude,
    batteryPct: d.batteryPct,
    temperatureC: d.temperatureC,
    humidityPct: d.humidityPct,
    isOnline: d.isOnline,
  }));

  const serializedReturns: SerializedReturnRequest[] = returns.map((r) => ({
    id: r.id,
    rmaCode: r.rmaCode,
    clientName: r.clientName,
    reason: r.reason,
    status: r.status,
    refundAmountMad: r.refundAmountMad,
    cgncCreditNote: r.cgncCreditNote,
    batchCode: r.batch.batchCode,
  }));

  return (
    <QuantumTraceabilityClient
      initialBatches={serializedBatches}
      productionLines={serializedLines}
      iotDevices={serializedIoT}
      returnRequests={serializedReturns}
    />
  );
}

export default function TraceabilityPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-slate-950 p-6 lg:p-8">
          <DashboardSkeleton />
        </div>
      }
    >
      <QuantumTraceabilityLoader />
    </Suspense>
  );
}
