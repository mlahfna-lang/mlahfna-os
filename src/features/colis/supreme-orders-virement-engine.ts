import { z } from "zod";

export const UNIFIED_ORDER_CODE_REGEX = /^MLH-2026-\d{4,6}$/;

export interface LiveQrScanInput {
  unifiedCode: string;
  scannedBarcodeOrQr: string;
  mode: "PACK_OUTBOUND" | "RETOUR_INSPECTION";
  operatorId: string;
  recentScanKeys: Set<string>;
  visualReturnPhotoHash?: string;
}

export interface LiveQrScanResult {
  success: boolean;
  status:
    | "SCAN_VERIFIED"
    | "ANTI_DOUBLE_SCAN_LOCKED"
    | "VISUAL_RETURN_PHOTO_REQUIRED"
    | "INVALID_UNIFIED_CODE";
  sameChannelAlert?: string;
  scanLockKey?: string;
}

/**
 * Live QR Scan Station engine with Anti-Double-Scan Lock, same-channel alert,
 * and mandatory visual return photo verification.
 */
export function processLiveQrScanStationEvent(
  input: LiveQrScanInput
): LiveQrScanResult {
  if (!UNIFIED_ORDER_CODE_REGEX.test(input.unifiedCode)) {
    return {
      success: false,
      status: "INVALID_UNIFIED_CODE",
      sameChannelAlert: `رمز الطلبية غير مطابق للصيغة الموحدة MLH-2026-XXXX`,
    };
  }

  const scanLockKey = `SCAN_LOCK:${input.unifiedCode}:${input.scannedBarcodeOrQr}:${input.mode}`;
  if (input.recentScanKeys.has(scanLockKey)) {
    return {
      success: false,
      status: "ANTI_DOUBLE_SCAN_LOCKED",
      scanLockKey,
      sameChannelAlert: `🔒 تم حظر المسح المكرر للطلبية ${input.unifiedCode} (Anti-Double-Scan Lock)`,
    };
  }

  if (
    input.mode === "RETOUR_INSPECTION" &&
    (!input.visualReturnPhotoHash || input.visualReturnPhotoHash.trim().length < 8)
  ) {
    return {
      success: false,
      status: "VISUAL_RETURN_PHOTO_REQUIRED",
      scanLockKey,
      sameChannelAlert: `📸 يرجى التقاط صورة الفحص البصري للمرتجع ${input.unifiedCode} قبل الإدخال للمخزون`,
    };
  }

  input.recentScanKeys.add(scanLockKey);
  return {
    success: true,
    status: "SCAN_VERIFIED",
    scanLockKey,
    sameChannelAlert: `✅ تم التحقق من المسح (${input.mode}) للطلبية ${input.unifiedCode}`,
  };
}

export const BankVirementLineSchema = z.object({
  bankName: z.enum(["CIH_BANK", "ATTIJARIWAFA", "BMCE_BOA", "BP"]),
  virementRef: z.string().min(4),
  orderCode: z.string().regex(UNIFIED_ORDER_CODE_REGEX),
  creditedMad: z.number().nonnegative(),
  valueDateIso: z.string().min(8),
});

export type BankVirementLine = z.infer<typeof BankVirementLineSchema>;

export interface OrderLedgerExpectation {
  unifiedCode: string;
  expectedNetMad: number;
}

export interface VirementReconciliationReport {
  matchedCodes: string[];
  discrepancies: Array<{
    orderCode: string;
    expectedMad: number;
    creditedMad: number;
    deltaMad: number;
  }>;
  unmatchedBankLines: BankVirementLine[];
}

/**
 * Bank Virement PDF auto-reconciliation matching MLH-2026-XXXX & MAD totals.
 */
export function reconcileBankVirementPdf(
  parsedPdfLines: BankVirementLine[],
  expectedOrders: OrderLedgerExpectation[]
): VirementReconciliationReport {
  const expectedMap = new Map<string, number>();
  for (const order of expectedOrders) {
    expectedMap.set(order.unifiedCode, order.expectedNetMad);
  }

  const matchedCodes: string[] = [];
  const discrepancies: VirementReconciliationReport["discrepancies"] = [];
  const unmatchedBankLines: BankVirementLine[] = [];

  for (const rawLine of parsedPdfLines) {
    const line = BankVirementLineSchema.parse(rawLine);
    const expected = expectedMap.get(line.orderCode);
    if (expected === undefined) {
      unmatchedBankLines.push(line);
      continue;
    }
    const delta = Number((line.creditedMad - expected).toFixed(2));
    if (Math.abs(delta) <= 0.01) {
      matchedCodes.push(line.orderCode);
    } else {
      discrepancies.push({
        orderCode: line.orderCode,
        expectedMad: expected,
        creditedMad: line.creditedMad,
        deltaMad: delta,
      });
    }
  }

  return { matchedCodes, discrepancies, unmatchedBankLines };
}

export interface CarrierPollingInput {
  unifiedCode: string;
  carrier: "OZON_EXPRESS" | "CATHEDIS" | "DIGYLOG";
  custodyStatus: "IN_TRANSIT" | "FI_AL_GHAYEB" | "DELIVERED" | "RETOUR";
  hoursInGhayeb: number;
  courierPhone: string;
}

export interface CarrierPollAlert {
  unifiedCode: string;
  carrier: string;
  escalate: boolean;
  alertMessage: string;
}

/**
 * 5-minute 24/7 carrier polling evaluator for "في الغايب" custody + 🚨🚨 courier alerts.
 */
export function evaluateFiveMinuteCarrierPoll(
  parcels: CarrierPollingInput[]
): CarrierPollAlert[] {
  return parcels
    .filter(
      (p) =>
        p.custodyStatus === "FI_AL_GHAYEB" ||
        (p.custodyStatus === "RETOUR" && p.hoursInGhayeb >= 24)
    )
    .map((p) => {
      const escalate = p.hoursInGhayeb >= 48;
      return {
        unifiedCode: p.unifiedCode,
        carrier: p.carrier,
        escalate,
        alertMessage: escalate
          ? `🚨🚨 تصعيد عاجل (${p.carrier}): ${p.unifiedCode} في الغايب منذ ${p.hoursInGhayeb} ساعة — موزع ${p.courierPhone}`
          : `⚠️ متابعة (${p.carrier}): ${p.unifiedCode} في الغايب (${p.hoursInGhayeb}س)`,
      };
    });
}
