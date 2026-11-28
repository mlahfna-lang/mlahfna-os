import { z } from "zod";

export const USINE_STAGES = [
  "CUT",
  "ASSEMBLY",
  "QUALITY",
  "PACKING",
  "WMS_READY",
] as const;

export type UsineStage = (typeof USINE_STAGES)[number];

export const USINE_UNITS = ["METER", "ROLL", "PIECE", "PACK"] as const;
export type UsineUnit = (typeof USINE_UNITS)[number];

export const USINE_DEFECT_CODES = [
  "NONE",
  "FABRIC_TEAR",
  "STITCH_DEFECT",
  "LED_DRIVER_FAULT",
  "DIMENSION_MISMATCH",
  "PACKAGING_DAMAGE",
] as const;

export type UsineDefectCode = (typeof USINE_DEFECT_CODES)[number];

export interface UsineBomLine {
  componentSku: string;
  nameAr: string;
  nameFr: string;
  unit: UsineUnit;
  qtyPerOutputUnit: number;
  dimensionsSpec?: string; // e.g. "Sizes: S, M, L, XL • 185 GSM"
  availableMaterialQty: number;
  reorderThresholdQty: number;
}

export interface UsineWorkOrder {
  ordreDeFabId: string;
  brandCode: "MLAHFNA" | "MUQAM" | "DOU" | "SABR" | "LE_REEM" | "ARZI" | "CERVID";
  outputSku: string;
  targetQty: number;
  completedQty: number;
  currentStage: UsineStage;
  pieceRateMad: number;
  bomLines: UsineBomLine[];
  traceability360: Array<{
    eventId: string;
    stage: UsineStage;
    operatorName: string;
    qtyProcessed: number;
    defectCode: UsineDefectCode;
    piecePayMad: number;
    timestampIso: string;
  }>;
}

export const UsineScanInputSchema = z.preprocess((val: any) => {
  if (val && typeof val === "object") {
    const lotQr = val.lot_qr_code || val.ordreDeFabId || "OF-2026-001";
    const worker = val.worker_id || val.operatorName || "OPERATOR-USINE";
    let rawStation = (val.station || val.targetStage || "ASSEMBLY").toString().toUpperCase();
    if (rawStation === "SEWING") rawStation = "ASSEMBLY";
    if (rawStation === "CUTTING") rawStation = "CUT";
    if (rawStation === "INSPECTION") rawStation = "QUALITY";
    if (!USINE_STAGES.includes(rawStation as UsineStage)) rawStation = "ASSEMBLY";

    const isDefect = val.action === "REPORT_DEFECT" || (val.defect_reason && val.defect_reason !== "NONE");
    let defect = val.defectCode || "NONE";
    if (isDefect) {
      const reasonStr = (val.defect_reason || val.defectNotes || "FABRIC_TEAR").toString().toUpperCase();
      if (reasonStr.includes("FABRIC") || reasonStr.includes("FLAW") || reasonStr.includes("TEAR")) {
        defect = "FABRIC_TEAR";
      } else if (reasonStr.includes("MACHINE") || reasonStr.includes("STITCH") || reasonStr.includes("ERROR")) {
        defect = "STITCH_DEFECT";
      } else if (reasonStr.includes("DIMENSION") || reasonStr.includes("SIZE")) {
        defect = "DIMENSION_MISMATCH";
      } else if (reasonStr.includes("PACKAGE") || reasonStr.includes("PACKAGING")) {
        defect = "PACKAGING_DAMAGE";
      } else if (reasonStr.includes("DRIVER") || reasonStr.includes("LED")) {
        defect = "LED_DRIVER_FAULT";
      } else {
        defect = "FABRIC_TEAR";
      }
    }

    return {
      ordreDeFabId: lotQr,
      operatorName: worker,
      targetStage: rawStation,
      qtyProcessed: val.qtyProcessed ?? val.qty ?? 1,
      defectCode: defect,
      defectNotes: val.defectNotes || val.defect_reason,
      tabletMode: val.tabletMode ?? true,
      lot_qr_code: lotQr,
      station: rawStation,
      worker_id: worker,
      action: isDefect ? "REPORT_DEFECT" : "COMPLETE",
      defect_reason: val.defect_reason,
    };
  }
  return val;
}, z.object({
  ordreDeFabId: z.string().min(2).max(64),
  operatorName: z.string().min(2).max(80),
  targetStage: z.enum(USINE_STAGES),
  qtyProcessed: z.number().int().min(1).max(10_000).default(1),
  defectCode: z.enum(USINE_DEFECT_CODES).default("NONE"),
  defectNotes: z.string().max(300).optional(),
  tabletMode: z.boolean().default(true),
  lot_qr_code: z.string().optional(),
  station: z.string().optional(),
  worker_id: z.string().optional(),
  action: z.enum(["COMPLETE", "REPORT_DEFECT"]).optional(),
  defect_reason: z.string().optional(),
}));

export type UsineScanInput = z.infer<typeof UsineScanInputSchema>;

export interface UsineSourcingAlert {
  status: "NEEDS_APPROVAL"; // Never auto-submits external/China POs without owner approval
  componentSku: string;
  currentQty: number;
  recommendedReorderQty: number;
  messageAr: string;
}

export interface UsineScanTransitionResult {
  success: boolean;
  error?: string;
  updatedOrder?: UsineWorkOrder;
  sourcingAlerts: UsineSourcingAlert[];
}

const VALID_STAGE_INDEX: Record<UsineStage, number> = {
  CUT: 0,
  ASSEMBLY: 1,
  QUALITY: 2,
  PACKING: 3,
  WMS_READY: 4,
};

/**
 * Executes an atomic Usine stage transition with piece-rate tracking,
 * structured defect codes, reverse-chronological Traçabilité 360,
 * and NEEDS_APPROVAL sourcing alerts (owner approval mandatory).
 */
export function executeUsineScanTransition(
  order: UsineWorkOrder,
  rawInput: UsineScanInput
): UsineScanTransitionResult {
  const parsed = UsineScanInputSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? "Invalid Usine scan input",
      sourcingAlerts: [],
    };
  }

  const input = parsed.data;
  const currentIdx = VALID_STAGE_INDEX[order.currentStage];
  const nextIdx = VALID_STAGE_INDEX[input.targetStage];

  if (nextIdx < currentIdx) {
    return {
      success: false,
      error: `Cannot revert stage from ${order.currentStage} back to ${input.targetStage}`,
      sourcingAlerts: [],
    };
  }

  if (input.defectCode !== "NONE" && input.targetStage === "WMS_READY") {
    return {
      success: false,
      error: `Defective batch (${input.defectCode}) cannot transition directly to WMS_READY`,
      sourcingAlerts: [],
    };
  }

  const goodQty = input.defectCode === "NONE" ? input.qtyProcessed : 0;
  const piecePayMad = Number((goodQty * order.pieceRateMad).toFixed(2));

  const newEvent = {
    eventId: `USN-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    stage: input.targetStage,
    operatorName: input.operatorName,
    qtyProcessed: input.qtyProcessed,
    defectCode: input.defectCode,
    piecePayMad,
    timestampIso: new Date().toISOString(),
  };

  // Deduct BOM material on CUT/ASSEMBLY and raise NEEDS_APPROVAL alerts if low
  const sourcingAlerts: UsineSourcingAlert[] = [];
  const updatedBomLines = order.bomLines.map((line) => {
    const consume =
      input.targetStage === "CUT" || input.targetStage === "ASSEMBLY"
        ? line.qtyPerOutputUnit * input.qtyProcessed
        : 0;
    const remaining = Math.max(0, Number((line.availableMaterialQty - consume).toFixed(2)));
    if (remaining <= line.reorderThresholdQty) {
      sourcingAlerts.push({
        status: "NEEDS_APPROVAL",
        componentSku: line.componentSku,
        currentQty: remaining,
        recommendedReorderQty: Math.max(50, line.reorderThresholdQty * 3),
        messageAr: `تنبيه توريد (${line.componentSku}): الرصيد ${remaining} ${line.unit} — بانتظار موافقة المالك`,
      });
    }
    return {
      ...line,
      availableMaterialQty: remaining,
    };
  });

  const updatedOrder: UsineWorkOrder = {
    ...order,
    completedQty: Math.min(order.targetQty, order.completedQty + goodQty),
    currentStage: input.targetStage,
    bomLines: updatedBomLines,
    // Reverse-chronological Traçabilité 360 (newest event at top)
    traceability360: [newEvent, ...order.traceability360],
  };

  return {
    success: true,
    updatedOrder,
    sourcingAlerts,
  };
}
