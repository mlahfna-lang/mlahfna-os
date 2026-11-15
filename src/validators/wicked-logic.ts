import { z } from "zod";

// ============================================================================
// 1. PREDICTIVE REPLENISHMENT AI (MOROCCAN CONTEXT)
// ============================================================================

export const MoroccanSeasonSchema = z.enum([
  "REGULAR",
  "RAMADAN",
  "EID_AL_FITR",
  "EID_AL_ADHA",
  "SUMMER",
]);
export type MoroccanSeasonType = z.infer<typeof MoroccanSeasonSchema>;

export const MOROCCAN_SEASON_MULTIPLIERS: Record<MoroccanSeasonType, number> = {
  REGULAR: 1.0,
  RAMADAN: 1.85,
  EID_AL_FITR: 2.2,
  EID_AL_ADHA: 1.75,
  SUMMER: 1.6,
};

export const MOROCCAN_SEASON_LABELS: Record<
  MoroccanSeasonType,
  { ar: string; fr: string }
> = {
  REGULAR: { ar: "الأيام العادية", fr: "Période Standard" },
  RAMADAN: { ar: "شهر رمضان المبارك", fr: "Mois Sacré de Ramadan" },
  EID_AL_FITR: { ar: "موسم عيد الفطر", fr: "Aïd Al-Fitr" },
  EID_AL_ADHA: { ar: "موسم عيد الأضحى", fr: "Aïd Al-Adha" },
  SUMMER: { ar: "موسم الصيف والأعراس المغربية", fr: "Été & Mariages Marocains" },
};

export const RunReplenishmentInputSchema = z.object({
  season: MoroccanSeasonSchema.default("RAMADAN"),
  stockoutWarningDays: z.number().int().min(1).max(30).default(7),
});

export interface PredictiveReplenishmentInputItem {
  branchId: string;
  branchName: string;
  productId: string;
  productName: string;
  currentStock: number;
  baseDailyVelocity: number;
  season: MoroccanSeasonType;
  warningThresholdDays?: number;
}

export interface PredictiveReplenishmentResult {
  branchId: string;
  branchName: string;
  productId: string;
  productName: string;
  currentStock: number;
  adjustedDailyVelocity: number;
  daysUntilStockout: number;
  seasonMultiplier: number;
  shouldOrder: boolean;
  recommendedOrderQty: number;
  darijaAlertMessage: string;
}

export function buildDarijaStockoutAlert(
  productName: string,
  daysUntilStockout: number
): string {
  return `بناءً على المبيعات، الستوك ديال المنتج ${productName} غادي يسالي فـ ${daysUntilStockout} أيام. واش نصيفطو طلبية للمخزن المركزي؟`;
}

export function calculatePredictiveReplenishment(
  item: PredictiveReplenishmentInputItem
): PredictiveReplenishmentResult {
  const seasonMultiplier = MOROCCAN_SEASON_MULTIPLIERS[item.season] ?? 1.0;
  const effectiveVelocity = Math.max(0.5, item.baseDailyVelocity * seasonMultiplier);
  const daysUntilStockout = Math.max(
    1,
    Math.floor(item.currentStock / effectiveVelocity)
  );
  const threshold = item.warningThresholdDays ?? 7;
  const shouldOrder = daysUntilStockout <= threshold;

  // Target 21 days of seasonal coverage minus current stock
  const targetCoverageUnits = Math.ceil(effectiveVelocity * 21);
  const recommendedOrderQty = Math.max(
    25,
    targetCoverageUnits - item.currentStock
  );

  return {
    branchId: item.branchId,
    branchName: item.branchName,
    productId: item.productId,
    productName: item.productName,
    currentStock: item.currentStock,
    adjustedDailyVelocity: Number(effectiveVelocity.toFixed(2)),
    daysUntilStockout,
    seasonMultiplier,
    shouldOrder,
    recommendedOrderQty,
    darijaAlertMessage: buildDarijaStockoutAlert(
      item.productName,
      daysUntilStockout
    ),
  };
}

// ============================================================================
// 2. WHATSAPP C-LEVEL BOT INTEGRATION
// ============================================================================

export const WhatsAppIncomingWebhookSchema = z.object({
  from: z.string().min(3).default("+212600000001"),
  message: z.string().min(1, "الرسالة مطلوبة"),
  senderRole: z.string().default("SUPER_ADMIN"),
});

export type WhatsAppParsedCommand =
  | { intent: "TODAY_SALES" }
  | { intent: "APPROVE_PO"; poNumber: string }
  | { intent: "UNKNOWN"; rawText: string };

export function parseWhatsAppCLevelCommand(
  rawMessage: string
): WhatsAppParsedCommand {
  const normalized = rawMessage.trim();

  if (normalized === "مبيعات اليوم" || normalized.includes("مبيعات اليوم")) {
    return { intent: "TODAY_SALES" };
  }

  const poMatch = normalized.match(/^وافق على\s+(PO-[A-Za-z0-9-]+)$/i);
  if (poMatch && poMatch[1]) {
    return { intent: "APPROVE_PO", poNumber: poMatch[1].toUpperCase() };
  }

  return { intent: "UNKNOWN", rawText: normalized };
}

// ============================================================================
// 3. DYNAMIC PRICING ENGINE
// ============================================================================

export const TriggerDynamicPricingSchema = z.object({
  inactivityDaysThreshold: z.number().int().min(1).max(365).default(60),
  discountRatePct: z.number().min(1).max(80).default(15),
});

export interface DynamicPricingCandidate {
  productId: string;
  sku: string;
  productName: string;
  basePosPriceMad: number;
  currentPosPriceMad: number;
  discountPct: number;
  isDynamicDiscountActive: boolean;
  totalStock: number;
  highStockThreshold: number;
  lowStockThreshold: number;
  lastSoldAt: Date | null;
  referenceNow?: Date;
}

export interface DynamicPricingEvaluation {
  productId: string;
  sku: string;
  action: "APPLY_15_PCT_DISCOUNT" | "REMOVE_DISCOUNT" | "KEEP_CURRENT";
  newPosPriceMad: number;
  newDiscountPct: number;
  isDynamicDiscountActive: boolean;
  daysSinceLastSale: number;
  reasonAr: string;
}

export function evaluateDynamicPricingForProduct(
  candidate: DynamicPricingCandidate
): DynamicPricingEvaluation {
  const now = candidate.referenceNow ?? new Date();
  const daysSinceLastSale = candidate.lastSoldAt
    ? Math.floor(
        (now.getTime() - candidate.lastSoldAt.getTime()) / (1000 * 60 * 60 * 24)
      )
    : 999;

  const isStockHigh = candidate.totalStock >= candidate.highStockThreshold;
  const isStockLow = candidate.totalStock <= candidate.lowStockThreshold;
  const isStagnant60Days = daysSinceLastSale >= 60;

  if (isStockHigh && isStagnant60Days) {
    const discountedPrice =
      Math.round(candidate.basePosPriceMad * 0.85 * 100) / 100;
    return {
      productId: candidate.productId,
      sku: candidate.sku,
      action: "APPLY_15_PCT_DISCOUNT",
      newPosPriceMad: discountedPrice,
      newDiscountPct: 15,
      isDynamicDiscountActive: true,
      daysSinceLastSale,
      reasonAr: `مخزون مرتفع (${candidate.totalStock} وحدة) وركود لمدة ${daysSinceLastSale} يوماً (≥ 60 يوماً) — تم تطبيق تخفيض تلقائي 15%.`,
    };
  }

  if (isStockLow && candidate.isDynamicDiscountActive) {
    return {
      productId: candidate.productId,
      sku: candidate.sku,
      action: "REMOVE_DISCOUNT",
      newPosPriceMad: candidate.basePosPriceMad,
      newDiscountPct: 0,
      isDynamicDiscountActive: false,
      daysSinceLastSale,
      reasonAr: `انخفاض المخزون إلى ${candidate.totalStock} وحدة (≤ ${candidate.lowStockThreshold}) — تم إلغاء التخفيض واستعادة السعر الأصلي.`,
    };
  }

  return {
    productId: candidate.productId,
    sku: candidate.sku,
    action: "KEEP_CURRENT",
    newPosPriceMad: candidate.currentPosPriceMad,
    newDiscountPct: candidate.discountPct,
    isDynamicDiscountActive: candidate.isDynamicDiscountActive,
    daysSinceLastSale,
    reasonAr: "السعر الحالي متوافق مع حركية المخزون.",
  };
}

// ============================================================================
// 4. RED TEAM ANOMALY DETECTION (ANTI-FRAUD)
// ============================================================================

export interface PosSessionAuditInput {
  sessionCode: string;
  branchName: string;
  cashierCode: string;
  cashierName: string;
  totalTransactions: number;
  returnCount: number;
  expectedCashMad: number;
  actualCashMad: number;
}

export interface StockAdjustmentAuditInput {
  adjustmentCode: string;
  branchName: string;
  productName: string;
  quantityDelta: number;
  reason: string | null | undefined;
  performedBy: string;
}

export interface DetectedAnomalyRecord {
  anomalyCode: string;
  type:
    | "CASHIER_RETURN_SPIKE"
    | "MASSIVE_CASH_DIFFERENCE"
    | "UNJUSTIFIED_STOCK_ADJUSTMENT";
  severity: "HIGH" | "CRITICAL";
  subjectLabel: string;
  branchName: string;
  titleAr: string;
  titleFr: string;
  descriptionAr: string;
  descriptionFr: string;
  observedValue: number;
  normalBaseline: number;
  unit: string;
}

export const NORMAL_CASHIER_RETURN_RATE_MAX_PCT = 5.0;
export const MASSIVE_CASH_DIFFERENCE_THRESHOLD_MAD = 500.0;

export function isStockAdjustmentReasonValid(
  reason: string | null | undefined
): boolean {
  if (!reason) return false;
  const trimmed = reason.trim();
  if (trimmed.length < 6) return false;
  const invalidPlaceholders = [
    "none",
    "n/a",
    "na",
    "test",
    "---",
    "...",
    "بدون سبب",
    "تعديل",
    "unknown",
  ];
  return !invalidPlaceholders.includes(trimmed.toLowerCase());
}

export function detectRedTeamAnomalies(input: {
  posSessions: readonly PosSessionAuditInput[];
  stockAdjustments: readonly StockAdjustmentAuditInput[];
}): DetectedAnomalyRecord[] {
  const anomalies: DetectedAnomalyRecord[] = [];

  for (const session of input.posSessions) {
    // 1. Check Cashier Return Rate (Normal is < 5%)
    const returnRatePct =
      session.totalTransactions > 0
        ? Number(
            ((session.returnCount / session.totalTransactions) * 100).toFixed(2)
          )
        : 0;

    if (returnRatePct >= NORMAL_CASHIER_RETURN_RATE_MAX_PCT) {
      anomalies.push({
        anomalyCode: `ANM-RET-${session.sessionCode}`,
        type: "CASHIER_RETURN_SPIKE",
        severity: returnRatePct >= 20 ? "CRITICAL" : "HIGH",
        subjectLabel: `${session.cashierName} (${session.cashierCode})`,
        branchName: session.branchName,
        titleAr: `نسبة مرتجعات مشبوهة للكاشير ${session.cashierName} (${returnRatePct}%)`,
        titleFr: `Taux de retour suspect Caissier ${session.cashierName} (${returnRatePct}%)`,
        descriptionAr: `سجل الكاشير ${session.cashierName} نسبة مرتجعات بلغت ${returnRatePct}% (${session.returnCount} من أصل ${session.totalTransactions} عملية)، بينما المعدل الطبيعي أقل من ${NORMAL_CASHIER_RETURN_RATE_MAX_PCT}%. اشتباه تواطؤ أو اختلاس عبر مرتجعات وهمية.`,
        descriptionFr: `Le caissier ${session.cashierName} affiche ${returnRatePct}% de retours (normale < ${NORMAL_CASHIER_RETURN_RATE_MAX_PCT}%). Suspicion de retours fictifs.`,
        observedValue: returnRatePct,
        normalBaseline: NORMAL_CASHIER_RETURN_RATE_MAX_PCT,
        unit: "%",
      });
    }

    // 2. Check POS Session Massive Cash Difference
    const cashDiff = Number(
      (session.actualCashMad - session.expectedCashMad).toFixed(2)
    );
    const absCashDiff = Math.abs(cashDiff);

    if (absCashDiff >= MASSIVE_CASH_DIFFERENCE_THRESHOLD_MAD) {
      anomalies.push({
        anomalyCode: `ANM-CSH-${session.sessionCode}`,
        type: "MASSIVE_CASH_DIFFERENCE",
        severity: absCashDiff >= 2000 ? "CRITICAL" : "HIGH",
        subjectLabel: `POS Session ${session.sessionCode}`,
        branchName: session.branchName,
        titleAr: `فارق نقدي ضخم في جلسة الصندوق ${session.sessionCode} (${cashDiff} درهم)`,
        titleFr: `Écart de caisse massif Session ${session.sessionCode} (${cashDiff} MAD)`,
        descriptionAr: `تم رصد عجز/فارق نقدي كبير بقيمة ${cashDiff} درهم في الجلسة ${session.sessionCode} (المتوقع: ${session.expectedCashMad} درهم، الفعلي: ${session.actualCashMad} درهم).`,
        descriptionFr: `Écart de caisse critique de ${cashDiff} MAD détecté sur la session ${session.sessionCode} (Attendu: ${session.expectedCashMad} MAD, Réel: ${session.actualCashMad} MAD).`,
        observedValue: absCashDiff,
        normalBaseline: 0,
        unit: "MAD",
      });
    }
  }

  // 3. Check Stock Adjustments without a valid reason
  for (const adj of input.stockAdjustments) {
    if (!isStockAdjustmentReasonValid(adj.reason)) {
      anomalies.push({
        anomalyCode: `ANM-STK-${adj.adjustmentCode}`,
        type: "UNJUSTIFIED_STOCK_ADJUSTMENT",
        severity: "CRITICAL",
        subjectLabel: `${adj.adjustmentCode} (${adj.performedBy})`,
        branchName: adj.branchName,
        titleAr: `تعديل مخزون بدون مبرر قانوني (${adj.adjustmentCode})`,
        titleFr: `Ajustement de stock sans motif valide (${adj.adjustmentCode})`,
        descriptionAr: `تم إجراء تعديل مخزون (${adj.quantityDelta} وحدة) على المنتج "${adj.productName}" بواسطة ${adj.performedBy} بدون سبب موثق أو مبرر صالح.`,
        descriptionFr: `Ajustement de stock (${adj.quantityDelta} unités) sur "${adj.productName}" par ${adj.performedBy} sans motif justificatif valide.`,
        observedValue: Math.abs(adj.quantityDelta),
        normalBaseline: 0,
        unit: "UNITS",
      });
    }
  }

  return anomalies;
}

// ============================================================================
// 5. DUAL-AUTHORIZATION (MAKER-CHECKER)
// ============================================================================

export const DualAuthActionTypeSchema = z.enum([
  "DESTROY_STOCK",
  "EDIT_CLOSED_INVOICE",
]);

export const InitiateDualAuthInputSchema = z.object({
  actionType: DualAuthActionTypeSchema,
  targetCode: z.string().min(2, "رمز الهدف مطلوب"),
  targetTitle: z.string().min(3, "وصف العنصر المستهدف مطلوب"),
  reason: z.string().min(6, "يجب إدخال سبب مفصل للعملية الحساسة"),
  impactAmountMad: z.number().min(0).default(0),
  impactQty: z.number().int().min(0).default(0),
  makerEmail: z.string().email("بريد المدير المنشئ غير صالح"),
  makerName: z.string().min(2),
  makerRole: z.string().default("MANAGER"),
});

export const ApproveDualAuthInputSchema = z.object({
  requestId: z.string().min(1, "معرف الطلب مطلوب"),
  checkerEmail: z.string().email("البريد الإلكتروني للمدير المصادق غير صالح"),
  checkerPassword: z
    .string()
    .min(4, "كلمة المرور أو رمز المصادقة الثنائية للمدير الثاني مطلوب"),
});

export const ALLOWED_MANAGER_ROLES = [
  "MANAGER",
  "COMPANY_ADMIN",
  "SUPER_ADMIN",
] as const;

export function validateMakerCheckerSeparation(params: {
  makerEmail: string;
  makerRole: string;
  checkerEmail: string;
  checkerRole: string;
}): { valid: true } | { valid: false; error: string } {
  const normalizedMaker = params.makerEmail.trim().toLowerCase();
  const normalizedChecker = params.checkerEmail.trim().toLowerCase();

  if (normalizedMaker === normalizedChecker) {
    return {
      valid: false,
      error:
        "رفض أمني (Maker-Checker): لا يمكن لنفس المدير المصادقة على العملية التي أنشأها بنفسه. يجب تدخل مدير ثانٍ مستقل.",
    };
  }

  const isMakerManager = ALLOWED_MANAGER_ROLES.includes(
    params.makerRole.toUpperCase() as (typeof ALLOWED_MANAGER_ROLES)[number]
  );
  const isCheckerManager = ALLOWED_MANAGER_ROLES.includes(
    params.checkerRole.toUpperCase() as (typeof ALLOWED_MANAGER_ROLES)[number]
  );

  if (!isMakerManager || !isCheckerManager) {
    return {
      valid: false,
      error:
        "رفض الصلاحيات: تتطلب المصادقة الثنائية أن يحمل كل من المنشئ (Maker) والمصادق (Checker) صلاحية مدير (MANAGER).",
    };
  }

  return { valid: true };
}
