import type { ColisParcelRecord } from "./types";

export interface VirementPdfRowInput {
  rawOrderCode: string; // May contain line breaks/spaces from PDF wrap (e.g. "MLH-2026-\n4104")
  crbtMad: number;
  fraisMad: number;
}

export interface VirementPdfBatchInput {
  virementId: string; // e.g., "VRT-N-20261122-041"
  date: string; // YYYY-MM-DD
  bankName: string; // e.g., "CIH BANK"
  carrierName: string;
  fileName: string;
  rows: VirementPdfRowInput[];
}

export type VirementMatchStatus =
  | "EXACT_MATCH"
  | "DISCREPANCY"
  | "UNRECOGNIZED";

export interface VirementPreviewRow {
  rawOrderCode: string;
  normalizedCode: string;
  status: VirementMatchStatus;
  crbtMad: number;
  expectedCrbtMad?: number;
  fraisMad: number;
  expectedFraisMad: number;
  netMad: number;
  reasonAr: string;
}

export interface VirementReconciliationPreview {
  virementId: string;
  date: string;
  bankName: string;
  carrierName: string;
  fileName: string;
  totalColis: number;
  totalCrbtMad: number;
  totalFraisMad: number;
  totalNetMad: number;
  exactMatchCount: number;
  discrepancyCount: number;
  unrecognizedCount: number;
  rows: VirementPreviewRow[];
}

/**
 * Normalizes multi-line wrapped Unified Order Codes extracted from carrier Virement PDFs
 * (e.g., "MLH-2026-\n 4104" -> "MLH-2026-4104", "MLH-2026-4104 -EX1" -> "MLH-2026-4104-EX1").
 */
export function normalizeWrappedOrderCode(raw: string): string {
  return raw
    .replace(/[\r\n\t]+/g, "")
    .replace(/\s+/g, "")
    .toUpperCase();
}

export function buildVirementReconciliationPreview(
  batch: VirementPdfBatchInput,
  parcels: ColisParcelRecord[],
  expectedFeePerOrderMad: number = 45
): VirementReconciliationPreview {
  const rows: VirementPreviewRow[] = batch.rows.map((r) => {
    const normalizedCode = normalizeWrappedOrderCode(r.rawOrderCode);
    const parcel = parcels.find(
      (p) => p.unifiedCode.toUpperCase() === normalizedCode
    );
    const netMad = Math.max(0, r.crbtMad - r.fraisMad);

    if (!parcel) {
      return {
        rawOrderCode: r.rawOrderCode,
        normalizedCode,
        status: "UNRECOGNIZED",
        crbtMad: r.crbtMad,
        fraisMad: r.fraisMad,
        expectedFraisMad: expectedFeePerOrderMad,
        netMad,
        reasonAr: `كود غير معروف (${normalizedCode}) — غير موجود في COLIS`,
      };
    }

    const crbtDiff = r.crbtMad - parcel.codAmountMad;
    const fraisDiff = r.fraisMad - expectedFeePerOrderMad;

    if (crbtDiff !== 0 || fraisDiff !== 0) {
      return {
        rawOrderCode: r.rawOrderCode,
        normalizedCode,
        status: "DISCREPANCY",
        crbtMad: r.crbtMad,
        expectedCrbtMad: parcel.codAmountMad,
        fraisMad: r.fraisMad,
        expectedFraisMad: expectedFeePerOrderMad,
        netMad,
        reasonAr: `فرق مالي: Crbt (${r.crbtMad} vs ${parcel.codAmountMad} MAD) • Frais (${r.fraisMad} vs ${expectedFeePerOrderMad} MAD)`,
      };
    }

    return {
      rawOrderCode: r.rawOrderCode,
      normalizedCode,
      status: "EXACT_MATCH",
      crbtMad: r.crbtMad,
      expectedCrbtMad: parcel.codAmountMad,
      fraisMad: r.fraisMad,
      expectedFraisMad: expectedFeePerOrderMad,
      netMad,
      reasonAr: "مطابقة تامة 100% (Code + Crbt + Frais)",
    };
  });

  const totalCrbtMad = rows.reduce((s, r) => s + r.crbtMad, 0);
  const totalFraisMad = rows.reduce((s, r) => s + r.fraisMad, 0);
  const totalNetMad = Math.max(0, totalCrbtMad - totalFraisMad);

  return {
    virementId: batch.virementId,
    date: batch.date,
    bankName: batch.bankName,
    carrierName: batch.carrierName,
    fileName: batch.fileName,
    totalColis: rows.length,
    totalCrbtMad,
    totalFraisMad,
    totalNetMad,
    exactMatchCount: rows.filter((r) => r.status === "EXACT_MATCH").length,
    discrepancyCount: rows.filter((r) => r.status === "DISCREPANCY").length,
    unrecognizedCount: rows.filter((r) => r.status === "UNRECOGNIZED").length,
    rows,
  };
}

export function createSampleOzonVirementBatch(): VirementPdfBatchInput {
  return {
    virementId: "VRT-N-20261122-041",
    date: "2026-11-22",
    bankName: "CIH BANK",
    carrierName: "Ozon Express",
    fileName: "VRT-N-20261122-041-CIH.pdf",
    rows: [
      { rawOrderCode: "MLH-2026-\n4104", crbtMad: 1150, fraisMad: 45 }, // Exact match after newline wrap normalization
      { rawOrderCode: "MLH-2026-4102", crbtMad: 4630, fraisMad: 45 }, // 50 MAD Crbt discrepancy (amber)
      { rawOrderCode: "MLH-2026-9999", crbtMad: 500, fraisMad: 45 }, // Unrecognized code (red)
    ],
  };
}
