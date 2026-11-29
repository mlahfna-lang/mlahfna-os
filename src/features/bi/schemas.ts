import { z } from "zod";

export const BiTimeframeSchema = z.enum(["7d", "30d", "90d", "365d", "all"]);
export type BiTimeframe = z.infer<typeof BiTimeframeSchema>;

export const BiDecisionPrioritySchema = z.enum([
  "CRITICAL",
  "HIGH",
  "OPPORTUNITY",
]);
export type BiDecisionPriority = z.infer<typeof BiDecisionPrioritySchema>;

export const BiDecisionCategorySchema = z.enum([
  "ADS",
  "LOGISTICS",
  "CASHFLOW",
  "INVENTORY",
]);
export type BiDecisionCategory = z.infer<typeof BiDecisionCategorySchema>;

export const BiDecisionStatusSchema = z.enum([
  "PENDING",
  "APPROVED",
  "IGNORED",
  "DISCUSSING",
]);
export type BiDecisionStatus = z.infer<typeof BiDecisionStatusSchema>;

export const BiDecisionItemSchema = z.object({
  id: z.string().min(1),
  priority: BiDecisionPrioritySchema,
  category: BiDecisionCategorySchema,
  title: z.string().min(3),
  diagnosis: z.string().min(5),
  actionSteps: z.array(z.string().min(2)).min(1).max(6),
  expectedFinancialImpactMad: z.number(),
  confidencePct: z.number().min(0).max(100),
  status: BiDecisionStatusSchema.default("PENDING"),
});
export type BiDecisionItem = z.infer<typeof BiDecisionItemSchema>;

export const BiAdvisorPayloadSchema = z.object({
  executiveSummary: z.string().min(5),
  decisions: z.array(BiDecisionItemSchema).min(1).max(8),
});
export type BiAdvisorPayload = z.infer<typeof BiAdvisorPayloadSchema>;

export const BiAdvisorResponseSchema = BiAdvisorPayloadSchema.extend({
  generatedAtIso: z.string(),
  nextAutoRefreshIso: z.string(),
  cacheHit: z.boolean(),
  provider: z.enum(["OPENAI", "GEMINI", "DETERMINISTIC_ENGINE"]),
  timeframe: BiTimeframeSchema,
});
export type BiAdvisorResponse = z.infer<typeof BiAdvisorResponseSchema>;

export const BiAdvisorRequestSchema = z.object({
  timeframe: BiTimeframeSchema.optional().default("30d"),
  forceRefresh: z.boolean().optional().default(false),
  followUpQuestion: z
    .object({
      decisionId: z.string().min(1),
      decisionTitle: z.string().min(1),
      message: z.string().min(2).max(1000),
    })
    .optional(),
});
export type BiAdvisorRequest = z.infer<typeof BiAdvisorRequestSchema>;

export const BiDecisionMutationSchema = z.object({
  decisionId: z.string().min(1),
  status: z.enum(["APPROVED", "IGNORED", "DISCUSSING"]),
  note: z.string().max(500).optional(),
});
export type BiDecisionMutation = z.infer<typeof BiDecisionMutationSchema>;

export interface BiGeoRegionMetric {
  regionId: string;
  regionNameAr: string;
  regionNameFr: string;
  topCities: string[];
  totalOrders: number;
  salesVolumeMad: number;
  confirmationRatePct: number;
  deliveryRatePct: number;
  avgTransitHours: number;
  codRecoveryDays: number;
  pendingCashMad: number;
}

export interface BiCarrierMetric {
  carrierKey: string;
  carrierName: "Digylog" | "Ozone Express" | "Aramex" | "Mlahfna Fleet";
  totalOrders: number;
  confirmationRatePct: number;
  deliveryRatePct: number;
  returnRatePct: number;
  avgTransitHours: number;
  codRecoveryDays: number;
  pendingCashMad: number;
  settledCashMad: number;
}

export interface BiSkuMatrixRow {
  sku: string;
  productName: string;
  brand: string;
  unitsSold: number;
  velocityPer30d: number;
  revenueMad: number;
  cogsMad: number;
  shippingAndReturnCostMad: number;
  adSpendAllocatedMad: number;
  netMarginMad: number;
  netMarginPct: number;
  stockOnHand: number;
  daysOfCover: number;
  quadrant: "STAR" | "CASH_COW" | "VOLUME_TRAP" | "WATCHLIST";
}

export interface BiSeasonalProjectionDay {
  weekLabel: string;
  periodLabel: string;
  predictedOrders: number;
  predictedRevenueMad: number;
  recommendedStockUnits: number;
  confidencePct: number;
  seasonalFactor: string;
  assumption: string;
}

export interface BiCohortRow {
  cohortMonth: string;
  customersCount: number;
  m0Pct: number;
  m1Pct: number;
  m2Pct: number;
  m3Pct: number;
  m6Pct: number;
  avgLtvMad: number;
}

export interface RealTimeBiSnapshot {
  timeframe: BiTimeframe;
  generatedAtIso: string;
  dataSource: "DATABASE" | "DATABASE_WITH_BASELINE";
  recordCounts: {
    orders: number;
    customers: number;
    products: number;
    cashBarrierLogs: number;
  };
  kpis: {
    totalOrders: number;
    confirmedOrders: number;
    deliveredOrders: number;
    returnedOrders: number;
    confirmationRatePct: number;
    deliveryRatePct: number;
    returnRatePct: number;
    repeatPurchaseRatePct: number;
    customerLtvMad: number;
    avgNationalDeliveryHours: number;
    topMarginSkuContributionPct: number;
    roas: number;
    cpaMad: number;
    totalAdSpendMad: number;
    fixedAndVariableOverheadMad: number;
  };
  profitSeparation: {
    projectedProfitMad: number;
    projectedOrdersCount: number;
    realizedBankCashProfitMad: number;
    realizedOrdersCount: number;
    pendingCarrierCashMad: number;
    cashConversionGapMad: number;
    cashRealizationRatioPct: number;
  };
  geoRegions: BiGeoRegionMetric[];
  carriers: BiCarrierMetric[];
  skuMatrix: BiSkuMatrixRow[];
  seasonalProjections: BiSeasonalProjectionDay[];
  cohorts: BiCohortRow[];
  decisionStatuses: Record<string, BiDecisionStatus>;
}

export interface CompactAiSummaryPayload {
  timeframe: BiTimeframe;
  totalOrders: number;
  confirmationRatePct: number;
  deliveryRatePct: number;
  returnRatePct: number;
  projectedProfitMad: number;
  realizedBankCashProfitMad: number;
  pendingCarrierCashMad: number;
  roas: number;
  cpaMad: number;
  repeatPurchaseRatePct: number;
  customerLtvMad: number;
  avgNationalDeliveryHours: number;
  regions: Array<{
    region: string;
    orders: number;
    confirmationRatePct: number;
    deliveryRatePct: number;
    avgTransitHours: number;
    codRecoveryDays: number;
  }>;
  carriers: Array<{
    carrier: string;
    orders: number;
    deliveryRatePct: number;
    avgTransitHours: number;
    codRecoveryDays: number;
    pendingCashMad: number;
  }>;
  skus: Array<{
    sku: string;
    velocityPer30d: number;
    netMarginMad: number;
    netMarginPct: number;
    daysOfCover: number;
    quadrant: string;
  }>;
}
