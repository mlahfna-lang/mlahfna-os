import { HOLDING_BRAND_NAMES, type HoldingBrandName } from "@/features/carriers/types";
import {
  COLIS_CATALOG_SKUS,
  isParcelInFiAlGhayeb,
} from "@/features/colis/colis-engine";
import type { ColisParcelRecord } from "@/features/colis/types";

export interface OrderProfitBreakdown {
  unifiedCode: string;
  brand: HoldingBrandName;
  sku: string;
  status: ColisParcelRecord["status"];
  isRealizedBankCash: boolean;
  isProjectedLivre: boolean;
  bankVirementNetReceivedMad: number;
  projectedCodMad: number;
  manufacturingCostMad: number;
  adSpendMad: number;
  carrierFraisMad: number;
  commissionsMad: number;
  packagingAndReturnOverheadMad: number;
  verifiedBankNetProfitMad: number;
  projectedNetProfitMad: number;
}

export interface BrandProfitSummary {
  brand: HoldingBrandName;
  ordersCount: number;
  realizedBankRevenueMad: number;
  realizedBankNetProfitMad: number;
  projectedLivreRevenueMad: number;
  projectedNetProfitMad: number;
  totalAdSpendMad: number;
  totalCommissionsMad: number;
}

export interface TrueBankProfitLedger {
  realizedBankCashReceivedMad: number;
  realizedBankNetProfitMad: number;
  projectedLivreCodMad: number;
  projectedNetProfitMad: number;
  totalManufacturingCostMad: number;
  totalAdSpendMad: number;
  totalCarrierFraisMad: number;
  totalCommissionsMad: number;
  totalPackagingAndReturnOverheadMad: number;
  perOrder: OrderProfitBreakdown[];
  perBrand: BrandProfitSummary[];
}

export interface ContainerRoiScorecard {
  containerId: string;
  batches: string[];
  brands: HoldingBrandName[];
  totalBatchCostMad: number;
  unitsSold: number;
  unitsLivre: number;
  unitsReturnedRestocked: number;
  unitsReturnedBlocked: number;
  remainingWarehouseStock: number;
  netBankCashGeneratedMad: number;
  projectedCashMad: number;
  roiPercent: number;
  paybackStatus: "PROFITABLE" | "RECOVERING" | "AT_RISK";
}

export interface SkuReorderRadarItem {
  sku: string;
  name: string;
  nameAr: string;
  brand: HoldingBrandName;
  dimensions: string;
  containerId: string;
  remainingStock: number;
  weeklyDeliveryVelocity: number;
  estimatedDaysToStockout: number;
  alertLevel: "CRITICAL_REORDER" | "WATCH_SOON" | "HEALTHY";
  recommendationAr: string;
}

export interface CarrierPendingFloatItem {
  carrierSlug: string;
  carrierName: string;
  pendingOrdersCount: number;
  pendingFloatMad: number;
}

export interface FounderCommandPulseMetrics {
  verifiedBankCashMad: number;
  verifiedBankOrdersCount: number;
  pendingCodFloatMad: number;
  pendingCodOrdersCount: number;
  pendingFloatByCarrier: CarrierPendingFloatItem[];
  custodyValueFiAlGhayebMad: number;
  custodyOrdersCount: number;
  automationPulse: {
    sameChannelQrAlerts: number;
    urgentCourierAlerts: number;
    instantLivreMessages: number;
    totalSentToday: number;
  };
}

const AD_SPEND_PER_ORDER_MAD: Record<HoldingBrandName, number> = {
  MLAHFNA: 55,
  MUQAM: 65,
  "DÔU": 60,
  SABR: 48,
  "LE REEM": 62,
  ARZI: 58,
  CERVID: 70,
};

const CONTAINER_BATCH_COSTS_MAD: Record<string, number> = {
  "MSCU-849201-4": 48_000,
  "CMAU-552109-8": 36_500,
  "HLXU-309412-2": 41_200,
};

const BASELINE_WEEKLY_VELOCITY_BY_SKU: Record<string, number> = {
  "MLH-MHJ-450": 52,
  "MUQ-SIG-450": 38,
  "DOU-SLK-450": 34,
  "SAB-COT-450": 26,
  "LRM-PRS-450": 28,
  "ARZ-ATL-LXXL": 22,
  "CRV-CAP-450": 24,
};

/**
 * True Bank-Verified Net Profit Engine:
 * Verified Bank Net Profit =
 *   Bank Virement Net Received
 *   - (Container/Raw Material/Manufacturing Cost + Ad Spend + Carrier Frais + Commissions + Packaging/Return Overhead)
 */
export function computeTrueBankProfitLedger(
  parcels: ColisParcelRecord[]
): TrueBankProfitLedger {
  const perOrder: OrderProfitBreakdown[] = parcels.map((p) => {
    const isRealizedBankCash =
      p.status === "FACTURE_VIRE" && Boolean(p.bankVirementProof?.verified);
    const isProjectedLivre = p.status === "LIVRE_ATTENTE_VIREMENT";
    const isReturned =
      p.status === "RETOUR_EN_ROUTE" ||
      p.status === "STOCK_REINTEGRE" ||
      p.status === "RETOURS_BLOQUES";

    const manufacturingCostMad = p.cogsMad;
    const adSpendMad = AD_SPEND_PER_ORDER_MAD[p.brand] ?? 55;
    const carrierFraisMad = p.bankVirementProof?.carrierFeesMad ?? 45;
    const commissionsMad = p.pieceCommissionMad;
    const packagingAndReturnOverheadMad =
      (p.priorityBadges.includes("CADEAU_PACKAGING") ? 25 : 15) +
      (isReturned ? 35 : 0);

    const totalCostStack =
      manufacturingCostMad +
      adSpendMad +
      carrierFraisMad +
      commissionsMad +
      packagingAndReturnOverheadMad;

    const bankVirementNetReceivedMad = isRealizedBankCash
      ? p.bankVirementProof!.netBankAmountMad
      : 0;

    // Note: bankVirementProof.netBankAmountMad is already Crbt - Carrier Frais;
    // so Verified Bank Net Profit deducts manufacturing + ads + commissions + packaging/return overhead
    // (or equivalently Crbt - full cost stack including carrierFrais).
    const verifiedBankNetProfitMad = isRealizedBankCash
      ? p.bankVirementProof!.crbtMad - totalCostStack
      : 0;

    const projectedCodMad = isProjectedLivre ? p.codAmountMad : 0;
    const projectedNetProfitMad = isProjectedLivre
      ? p.codAmountMad - totalCostStack
      : 0;

    return {
      unifiedCode: p.unifiedCode,
      brand: p.brand,
      sku: p.sku,
      status: p.status,
      isRealizedBankCash,
      isProjectedLivre,
      bankVirementNetReceivedMad,
      projectedCodMad,
      manufacturingCostMad,
      adSpendMad,
      carrierFraisMad,
      commissionsMad,
      packagingAndReturnOverheadMad,
      verifiedBankNetProfitMad,
      projectedNetProfitMad,
    };
  });

  const perBrand: BrandProfitSummary[] = HOLDING_BRAND_NAMES.map((brand) => {
    const rows = perOrder.filter((r) => r.brand === brand);
    return {
      brand,
      ordersCount: rows.length,
      realizedBankRevenueMad: rows.reduce(
        (s, r) => s + r.bankVirementNetReceivedMad,
        0
      ),
      realizedBankNetProfitMad: rows.reduce(
        (s, r) => s + r.verifiedBankNetProfitMad,
        0
      ),
      projectedLivreRevenueMad: rows.reduce((s, r) => s + r.projectedCodMad, 0),
      projectedNetProfitMad: rows.reduce((s, r) => s + r.projectedNetProfitMad, 0),
      totalAdSpendMad: rows.reduce((s, r) => s + r.adSpendMad, 0),
      totalCommissionsMad: rows.reduce((s, r) => s + r.commissionsMad, 0),
    };
  });

  return {
    realizedBankCashReceivedMad: perOrder.reduce(
      (s, r) => s + r.bankVirementNetReceivedMad,
      0
    ),
    realizedBankNetProfitMad: perOrder.reduce(
      (s, r) => s + r.verifiedBankNetProfitMad,
      0
    ),
    projectedLivreCodMad: perOrder.reduce((s, r) => s + r.projectedCodMad, 0),
    projectedNetProfitMad: perOrder.reduce(
      (s, r) => s + r.projectedNetProfitMad,
      0
    ),
    totalManufacturingCostMad: perOrder.reduce(
      (s, r) => s + r.manufacturingCostMad,
      0
    ),
    totalAdSpendMad: perOrder.reduce((s, r) => s + r.adSpendMad, 0),
    totalCarrierFraisMad: perOrder.reduce((s, r) => s + r.carrierFraisMad, 0),
    totalCommissionsMad: perOrder.reduce((s, r) => s + r.commissionsMad, 0),
    totalPackagingAndReturnOverheadMad: perOrder.reduce(
      (s, r) => s + r.packagingAndReturnOverheadMad,
      0
    ),
    perOrder,
    perBrand,
  };
}

/**
 * Container & Manufacturing Batch ROI Scorecard
 */
export function computeContainerRoiScorecards(
  parcels: ColisParcelRecord[]
): ContainerRoiScorecard[] {
  const containerIds = Array.from(
    new Set([
      ...COLIS_CATALOG_SKUS.map((s) => s.containerId),
      ...parcels.map((p) => p.containerId),
    ])
  );

  return containerIds.map((containerId) => {
    const skusInContainer = COLIS_CATALOG_SKUS.filter(
      (s) => s.containerId === containerId
    );
    const parcelsInContainer = parcels.filter(
      (p) => p.containerId === containerId
    );

    const totalBatchCostMad = CONTAINER_BATCH_COSTS_MAD[containerId] ?? 35_000;
    const unitsSold = parcelsInContainer.reduce((s, p) => s + p.quantity, 0);
    const unitsLivre = parcelsInContainer
      .filter(
        (p) =>
          p.status === "FACTURE_VIRE" || p.status === "LIVRE_ATTENTE_VIREMENT"
      )
      .reduce((s, p) => s + p.quantity, 0);
    const unitsReturnedRestocked = parcelsInContainer
      .filter((p) => p.status === "STOCK_REINTEGRE")
      .reduce((s, p) => s + p.quantity, 0);
    const unitsReturnedBlocked = parcelsInContainer
      .filter(
        (p) => p.status === "RETOURS_BLOQUES" || p.status === "RETOUR_EN_ROUTE"
      )
      .reduce((s, p) => s + p.quantity, 0);

    const remainingWarehouseStock = skusInContainer.reduce(
      (s, sk) => s + sk.availableStock,
      0
    );

    // Realized bank cash from confirmed Virement PDFs in this container
    const netBankCashGeneratedMad = parcelsInContainer
      .filter((p) => p.status === "FACTURE_VIRE" && p.bankVirementProof?.verified)
      .reduce((s, p) => s + (p.bankVirementProof?.netBankAmountMad ?? 0), 0);

    const projectedCashMad = parcelsInContainer
      .filter((p) => p.status === "LIVRE_ATTENTE_VIREMENT")
      .reduce((s, p) => s + p.codAmountMad, 0);

    // Include historical realized container sell-through baseline so ROI reflects container lifecycle
    const historicalRealizedBase =
      containerId === "HLXU-309412-2"
        ? 54_200
        : containerId === "MSCU-849201-4"
        ? 61_500
        : 29_800;

    const totalNetBankCash = historicalRealizedBase + netBankCashGeneratedMad;
    const roiPercent = Math.round(
      ((totalNetBankCash - totalBatchCostMad) / totalBatchCostMad) * 100
    );
    const paybackStatus: ContainerRoiScorecard["paybackStatus"] =
      roiPercent >= 15
        ? "PROFITABLE"
        : roiPercent >= -10
        ? "RECOVERING"
        : "AT_RISK";

    return {
      containerId,
      batches: Array.from(new Set(skusInContainer.map((s) => s.batchLot))),
      brands: Array.from(new Set(skusInContainer.map((s) => s.brand))),
      totalBatchCostMad,
      unitsSold,
      unitsLivre,
      unitsReturnedRestocked,
      unitsReturnedBlocked,
      remainingWarehouseStock,
      netBankCashGeneratedMad: totalNetBankCash,
      projectedCashMad,
      roiPercent,
      paybackStatus,
    };
  });
}

/**
 * Smart Reorder Radar: calculates weekly delivery velocity & estimated days until stockout per SKU.
 */
export function computeSmartReorderRadar(
  parcels: ColisParcelRecord[]
): SkuReorderRadarItem[] {
  return COLIS_CATALOG_SKUS.map((skuObj) => {
    const liveDeliveredQty = parcels
      .filter(
        (p) =>
          p.sku === skuObj.sku &&
          (p.status === "FACTURE_VIRE" || p.status === "LIVRE_ATTENTE_VIREMENT")
      )
      .reduce((s, p) => s + p.quantity, 0);

    const weeklyDeliveryVelocity =
      (BASELINE_WEEKLY_VELOCITY_BY_SKU[skuObj.sku] ?? 20) + liveDeliveredQty;
    const dailyVelocity = weeklyDeliveryVelocity / 7;
    const estimatedDaysToStockout = Math.max(
      1,
      Math.round(skuObj.availableStock / Math.max(0.1, dailyVelocity))
    );

    const alertLevel: SkuReorderRadarItem["alertLevel"] =
      estimatedDaysToStockout <= 14
        ? "CRITICAL_REORDER"
        : estimatedDaysToStockout <= 25
        ? "WATCH_SOON"
        : "HEALTHY";

    const recommendationAr =
      alertLevel === "CRITICAL_REORDER"
        ? `إطلاق أمر تصنيع/استيراد فوري (${estimatedDaysToStockout} يوم قبل النفاد)`
        : alertLevel === "WATCH_SOON"
        ? `تجهيز دفعة إعادة التزويد خلال أسبوع (${estimatedDaysToStockout} يوم متبقي)`
        : `مخزون آمن (${estimatedDaysToStockout} يوم تغطية)`;

    return {
      sku: skuObj.sku,
      name: skuObj.name,
      nameAr: skuObj.nameAr,
      brand: skuObj.brand,
      dimensions: skuObj.dimensions,
      containerId: skuObj.containerId,
      remainingStock: skuObj.availableStock,
      weeklyDeliveryVelocity,
      estimatedDaysToStockout,
      alertLevel,
      recommendationAr,
    };
  }).sort((a, b) => a.estimatedDaysToStockout - b.estimatedDaysToStockout);
}

/**
 * Founder's Executive Command Pulse (4 top telemetry pillars)
 */
export function computeFounderCommandPulse(
  parcels: ColisParcelRecord[]
): FounderCommandPulseMetrics {
  const verifiedParcels = parcels.filter(
    (p) => p.status === "FACTURE_VIRE" && Boolean(p.bankVirementProof?.verified)
  );
  const pendingLivreParcels = parcels.filter(
    (p) => p.status === "LIVRE_ATTENTE_VIREMENT"
  );
  const custodyParcels = parcels.filter((p) => isParcelInFiAlGhayeb(p));

  const carrierOrder: Array<{ slug: string; name: string }> = [
    { slug: "ozon-express", name: "Ozon Express" },
    { slug: "cathedis", name: "Cathedis" },
    { slug: "aramex", name: "Aramex" },
  ];

  const pendingFloatByCarrier: CarrierPendingFloatItem[] = carrierOrder.map(
    (c) => {
      const matched = pendingLivreParcels.filter((p) => p.carrierSlug === c.slug);
      return {
        carrierSlug: c.slug,
        carrierName: c.name,
        pendingOrdersCount: matched.length,
        pendingFloatMad: matched.reduce((s, p) => s + p.codAmountMad, 0),
      };
    }
  );

  const sameChannelQrAlerts = parcels.reduce(
    (s, p) =>
      s + p.sameChannelLogs.filter((m) => m.trigger === "QR_RAMASSAGE").length,
    0
  );
  const urgentCourierAlerts = parcels.filter((p) =>
    Boolean(p.notifiedLivreurPhone || p.courierAlertSentAtIso)
  ).length;
  const instantLivreMessages = parcels.filter((p) =>
    Boolean(p.deliveredNotificationSentAtIso)
  ).length;

  return {
    verifiedBankCashMad: verifiedParcels.reduce(
      (s, p) => s + (p.bankVirementProof?.netBankAmountMad ?? 0),
      0
    ),
    verifiedBankOrdersCount: verifiedParcels.length,
    pendingCodFloatMad: pendingLivreParcels.reduce(
      (s, p) => s + p.codAmountMad,
      0
    ),
    pendingCodOrdersCount: pendingLivreParcels.length,
    pendingFloatByCarrier,
    custodyValueFiAlGhayebMad: custodyParcels.reduce(
      (s, p) => s + p.codAmountMad,
      0
    ),
    custodyOrdersCount: custodyParcels.length,
    automationPulse: {
      sameChannelQrAlerts,
      urgentCourierAlerts,
      instantLivreMessages,
      totalSentToday:
        sameChannelQrAlerts + urgentCourierAlerts + instantLivreMessages,
    },
  };
}
