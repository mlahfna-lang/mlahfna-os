import assert from "node:assert/strict";
import { describe, it } from "vitest";
import {
  CreateBatchInputSchema,
  AdvanceBatchStageInputSchema,
  CreateReturnRequestInputSchema,
  computeQuantumChainHash,
} from "../traceability";
import { emitQuantumEvent, getRecentQuantumEvents } from "../../lib/quantum-events";

describe("Quantum Traceability TDD Suite", () => {
  it("validates batch intake, chain hashing, GPS bounds, RMA returns, and event bus", () => {
    runTraceabilitySuite();
  });
});

function runTraceabilitySuite(): void {
  // 1. Validate CreateBatchInputSchema
  const validBatch = CreateBatchInputSchema.safeParse({
    batchCode: "LOT-COT-2026-001",
    materialCategory: "COTTON",
    materialName: "Coton Peigné Tadla Extra-Long",
    supplierName: "Coopérative Cotonnière Tadla",
    originRegion: "Béni Mellal-Khénifra, Maroc",
    quantity: 2500,
    unit: "KG",
    destinationClient: "Atelier Royal Casablanca",
  });
  assert.equal(validBatch.success, true, "Valid batch should pass Zod schema");

  const invalidBatch = CreateBatchInputSchema.safeParse({
    batchCode: "bad code!",
    materialCategory: "COTTON",
    materialName: "A",
    supplierName: "",
    originRegion: "MA",
    quantity: -10,
  });
  assert.equal(invalidBatch.success, false, "Invalid batch must fail Zod schema");

  // 2. Validate cryptographic hash chaining determinism & tamper sensitivity
  const genesisHash = computeQuantumChainHash({
    previousHash: "0xGENESIS_MLAHFNA_0000",
    batchCode: "LOT-COT-2026-001",
    stage: "RAW_MATERIAL_INTAKE",
    locationName: "Tadla-Azilal",
    timestampIso: "2026-11-15T07:00:00.000Z",
  });

  const nextHash = computeQuantumChainHash({
    previousHash: genesisHash,
    batchCode: "LOT-COT-2026-001",
    stage: "SPINNING_WEAVING",
    locationName: "Tanger-Med Usine L1",
    timestampIso: "2026-11-15T07:05:00.000Z",
  });

  const tamperedHash = computeQuantumChainHash({
    previousHash: genesisHash,
    batchCode: "LOT-COT-2026-001",
    stage: "SPINNING_WEAVING",
    locationName: "Tanger-Med Usine L2",
    timestampIso: "2026-11-15T07:05:00.000Z",
  });

  assert.notEqual(genesisHash, nextHash);
  assert.notEqual(nextHash, tamperedHash, "Tampered location must alter chain hash");
  assert.equal(genesisHash.startsWith("0xQTM_"), true);

  // 3. Validate AdvanceBatchStageInputSchema GPS bounds
  const badGps = AdvanceBatchStageInputSchema.safeParse({
    batchId: "batch_1",
    nextStage: "CONTAINER_TRANSIT",
    locationName: "Port Tanger Med",
    latitude: 145.0,
    longitude: -5.8,
  });
  assert.equal(badGps.success, false, "Out-of-range latitude must be rejected");

  // 4. Validate RMA Return Schema & Event Bus
  const validRma = CreateReturnRequestInputSchema.safeParse({
    batchId: "batch_1",
    clientName: "Maison Mlahfna Marrakech",
    reason: "Légère variation de teinte sur 3 pièces du lot",
    refundAmountMad: 1850,
  });
  assert.equal(validRma.success, true);

  const evt = emitQuantumEvent({
    eventType: "BATCH_INTAKE_REGISTERED",
    batchCode: "LOT-COT-2026-001",
    stage: "RAW_MATERIAL_INTAKE",
    cgncJournalImpact: "DEBIT 3121 / CREDIT 4411",
    metadata: { quantityKg: 2500 },
  });
  assert.equal(getRecentQuantumEvents()[0]?.eventId, evt.eventId);

  console.log("✅ Quantum Traceability TDD Suite: ALL 5 ASSERTION GROUPS PASSED.");
}

runTraceabilitySuite();
