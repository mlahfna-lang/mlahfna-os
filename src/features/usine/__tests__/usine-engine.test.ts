import { describe, expect, it } from "vitest";
import {
  executeUsineScanTransition,
  type UsineWorkOrder,
} from "../usine-engine";

describe("Usine Manufacturing Engine (BOM, Atomic Scan, Defect Codes & NEEDS_APPROVAL)", () => {
  const baseOrder: UsineWorkOrder = {
    ordreDeFabId: "OF-2026-001",
    brandCode: "MLAHFNA",
    outputSku: "MLH-MLF-SOI-0001",
    targetQty: 100,
    completedQty: 0,
    currentStage: "CUT",
    pieceRateMad: 15,
    bomLines: [
      {
        componentSku: "RAW-SOIE-450x150",
        nameAr: "رولو حرير ملحفة",
        nameFr: "Rouleau Soie",
        unit: "METER",
        qtyPerOutputUnit: 4.5,
        dimensionsSpec: "Sizes: S, M, L, XL • 185 GSM",
        availableMaterialQty: 100,
        reorderThresholdQty: 50,
      },
    ],
    traceability360: [],
  };

  it("transitions CUT -> ASSEMBLY, computes piece-rate MAD, logs newest-first Traçabilité 360 & raises NEEDS_APPROVAL alert", () => {
    const res = executeUsineScanTransition(baseOrder, {
      ordreDeFabId: "OF-2026-001",
      operatorName: "MAROUAN",
      targetStage: "ASSEMBLY",
      qtyProcessed: 15,
      defectCode: "NONE",
      tabletMode: true,
    });

    expect(res.success).toBe(true);
    expect(res.updatedOrder?.currentStage).toBe("ASSEMBLY");
    expect(res.updatedOrder?.completedQty).toBe(15);
    expect(res.updatedOrder?.traceability360[0]?.piecePayMad).toBe(225);
    expect(res.updatedOrder?.bomLines[0]?.availableMaterialQty).toBe(32.5);
    expect(res.sourcingAlerts).toHaveLength(1);
    expect(res.sourcingAlerts[0]?.status).toBe("NEEDS_APPROVAL");
  });

  it("blocks defective batches from entering WMS_READY", () => {
    const res = executeUsineScanTransition(baseOrder, {
      ordreDeFabId: "OF-2026-001",
      operatorName: "MAROUAN",
      targetStage: "WMS_READY",
      qtyProcessed: 5,
      defectCode: "FABRIC_TEAR",
      tabletMode: true,
    });

    expect(res.success).toBe(false);
    expect(res.error).toContain("FABRIC_TEAR");
  });
});
