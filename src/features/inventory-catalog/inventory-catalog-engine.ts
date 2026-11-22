import { HOLDING_BRAND_NAMES, type HoldingBrandName } from "@/features/carriers/types";
import { formatExactTimestampUtc } from "@/features/carriers/carrier-sync-engine";
import { INITIAL_COLIS_PARCELS, isParcelInFiAlGhayeb } from "@/features/colis/colis-engine";
import type { ColisParcelRecord } from "@/features/colis/types";

export interface FourBucketStock {
  stockDisponible: number; // المتوفر للبيع
  stockReserve: number; // محجوز للتجهيز (COLIS -> في الانتظار)
  stockFiAlGhayeb: number; // عهدة في الغايب (En Transit / Retour en Route)
  stockRetoursBloques: number; // مرتجعات بانتظار الفحص البصري QR
  stockDeclasse: number; // التالف / Déclassé
}

export interface ContainerBornSkuRecord {
  sku: string;
  title: string;
  titleAr: string;
  brand: HoldingBrandName;
  category: string;
  variantSpec: string; // e.g., "4.50m × 1.50m" or "S–XXL"
  packagingRule: string;
  originContainerId: string;
  batchLot: string;
  unitLandedCostMad: number; // Coût de Revient Unitaire (MAD)
  retailPriceMad: number;
  retailCommissionMad: number;
  wholesalePriceMad: number;
  wholesaleMinQty: number;
  wholesaleCommissionMad: number;
  estimatedCarrierFraisMad: number;
  estimatedAdSpendMad: number;
  weeklyDeliveryVelocity: number;
  thumbnailBg: string;
  thumbnailAccent: string;
  buckets: FourBucketStock;
}

export type StockMovementType =
  | "DEPOTAGE_IN"
  | "DEPOTAGE_ECART"
  | "ORDER_RESERVATION"
  | "RAMASSAGE_OUT"
  | "RETURN_VISUAL_RESTOCK_IN"
  | "DAMAGED_DECLASSE";

export interface StockMovementAuditEntry {
  id: string;
  timestampIso: string;
  displayTime: string; // YYYY-MM-DD HH:mm:ss
  type: StockMovementType;
  sku: string;
  brand: HoldingBrandName;
  referenceCode: string; // Unified Order Code or Container ID
  deltaUnits: number;
  bucketAffected: keyof FourBucketStock;
  operator: string;
  reasonAr: string;
  accountingImpactMad?: number;
}

export interface SkuMarginAnalysis {
  retailGrossMarginMad: number;
  retailGrossMarginPct: number;
  retailNetMarginMad: number;
  retailNetMarginPct: number;
  wholesaleGrossMarginMad: number;
  wholesaleNetMarginMad: number;
  wholesaleNetMarginPct: number;
  hasMarginRisk: boolean;
  riskReasonAr?: string;
}

export interface InventoryAssetValuationSummary {
  totalAssetValueMad: number;
  totalDisponibleValueMad: number;
  totalReserveValueMad: number;
  totalFiAlGhayebValueMad: number;
  totalDeclasseLossMad: number;
  byBrand: Array<{
    brand: HoldingBrandName;
    totalUnitsInAsset: number;
    assetValueMad: number;
  }>;
  byContainer: Array<{
    containerId: string;
    totalUnitsInAsset: number;
    assetValueMad: number;
  }>;
}

export interface DepotageReceptionResult {
  updatedSku: ContainerBornSkuRecord;
  qrStickerBatchCode: string;
  verifiedUnitsAdded: number;
  ecartShortageUnits: number;
  damagedUnits: number;
  ecartFinancialImpactMad: number;
  auditEntries: StockMovementAuditEntry[];
}

export const INITIAL_CONTAINER_SKUS: ContainerBornSkuRecord[] = [
  {
    sku: "MLH-MHJ-450",
    title: "Mlahfa Al-Mahjar Royal",
    titleAr: "ملحفة المهجر الملكية",
    brand: "MLAHFNA",
    category: "Mlahfas Prestige",
    variantSpec: "4.50m × 1.50m",
    packagingRule: "Boîte Royale + Carte Cadeau disponible",
    originContainerId: "MSCU-849201-4",
    batchLot: "LOT-MLH-2026-Q4-01",
    unitLandedCostMad: 215,
    retailPriceMad: 480,
    retailCommissionMad: 15,
    wholesalePriceMad: 360,
    wholesaleMinQty: 10,
    wholesaleCommissionMad: 10,
    estimatedCarrierFraisMad: 45,
    estimatedAdSpendMad: 55,
    weeklyDeliveryVelocity: 52,
    thumbnailBg: "#690C25",
    thumbnailAccent: "#FFA586",
    buckets: {
      stockDisponible: 148,
      stockReserve: 2,
      stockFiAlGhayeb: 6,
      stockRetoursBloques: 1,
      stockDeclasse: 0,
    },
  },
  {
    sku: "MUQ-SIG-450",
    title: "Coffret MUQAM Signature",
    titleAr: "باك مقام الفاخر",
    brand: "MUQAM",
    category: "Prêt-à-Porter & Coffrets",
    variantSpec: "S–XXL • 4.50m × 1.50m",
    packagingRule: "Sac Tissu MUQAM + Étiquette QR",
    originContainerId: "CMAU-552109-8",
    batchLot: "LOT-MUQ-2026-Q4-03",
    unitLandedCostMad: 225,
    retailPriceMad: 520,
    retailCommissionMad: 15,
    wholesalePriceMad: 390,
    wholesaleMinQty: 10,
    wholesaleCommissionMad: 10,
    estimatedCarrierFraisMad: 45,
    estimatedAdSpendMad: 65,
    weeklyDeliveryVelocity: 38,
    thumbnailBg: "#242F49",
    thumbnailAccent: "#FFA586",
    buckets: {
      stockDisponible: 92,
      stockReserve: 0,
      stockFiAlGhayeb: 12,
      stockRetoursBloques: 0,
      stockDeclasse: 1,
    },
  },
  {
    sku: "DOU-SLK-450",
    title: "DÔU Voile Soie Edition",
    titleAr: "ملحفة ضوء حرير",
    brand: "DÔU",
    category: "Voiles & Soie",
    variantSpec: "4.50m × 1.50m",
    packagingRule: "Papier de Soie + Boîte Rigide DÔU",
    originContainerId: "MSCU-849201-4",
    batchLot: "LOT-DOU-2026-Q4-02",
    unitLandedCostMad: 295,
    retailPriceMad: 620,
    retailCommissionMad: 15,
    wholesalePriceMad: 470,
    wholesaleMinQty: 10,
    wholesaleCommissionMad: 10,
    estimatedCarrierFraisMad: 45,
    estimatedAdSpendMad: 60,
    weeklyDeliveryVelocity: 34,
    thumbnailBg: "#3B1728",
    thumbnailAccent: "#F472B6",
    buckets: {
      stockDisponible: 64,
      stockReserve: 0,
      stockFiAlGhayeb: 1,
      stockRetoursBloques: 0,
      stockDeclasse: 0,
    },
  },
  {
    sku: "SAB-COT-450",
    title: "SABR Coton Supima Heritage",
    titleAr: "ملحفة صبر قطن سبيما",
    brand: "SABR",
    category: "Coton Supima",
    variantSpec: "4.50m × 1.50m",
    packagingRule: "Pochette Kraft Écologique SABR",
    originContainerId: "HLXU-309412-2",
    batchLot: "LOT-SAB-2026-Q4-05",
    unitLandedCostMad: 195,
    retailPriceMad: 445,
    retailCommissionMad: 15,
    wholesalePriceMad: 335,
    wholesaleMinQty: 10,
    wholesaleCommissionMad: 10,
    estimatedCarrierFraisMad: 40,
    estimatedAdSpendMad: 48,
    weeklyDeliveryVelocity: 26,
    thumbnailBg: "#1F2937",
    thumbnailAccent: "#10B981",
    buckets: {
      stockDisponible: 115,
      stockReserve: 0,
      stockFiAlGhayeb: 2,
      stockRetoursBloques: 0,
      stockDeclasse: 0,
    },
  },
  {
    sku: "LRM-PRS-450",
    title: "LE REEM Soie Satinée",
    titleAr: "لو ريم حرير ساتان",
    brand: "LE REEM",
    category: "Soie Satinée",
    variantSpec: "4.50m × 1.50m",
    packagingRule: "Coffret Velours + Ruban Doré",
    originContainerId: "CMAU-552109-8",
    batchLot: "LOT-LRM-2026-Q4-04",
    unitLandedCostMad: 280,
    retailPriceMad: 590,
    retailCommissionMad: 15,
    wholesalePriceMad: 440,
    wholesaleMinQty: 10,
    wholesaleCommissionMad: 10,
    estimatedCarrierFraisMad: 40,
    estimatedAdSpendMad: 62,
    weeklyDeliveryVelocity: 28,
    thumbnailBg: "#31102F",
    thumbnailAccent: "#C084FC",
    buckets: {
      stockDisponible: 53,
      stockReserve: 0,
      stockFiAlGhayeb: 2,
      stockRetoursBloques: 2,
      stockDeclasse: 0,
    },
  },
  {
    sku: "ARZ-ATL-LXXL",
    title: "ARZI Atlas Jacquard Ensemble",
    titleAr: "طقم أرزي جاكار أطلس",
    brand: "ARZI",
    category: "Jacquard & Hiver",
    variantSpec: "L–XXL",
    packagingRule: "Housse Zippée ARZI + QR Lot",
    originContainerId: "HLXU-309412-2",
    batchLot: "LOT-ARZ-2026-Q4-07",
    unitLandedCostMad: 265,
    retailPriceMad: 575,
    retailCommissionMad: 15,
    wholesalePriceMad: 430,
    wholesaleMinQty: 10,
    wholesaleCommissionMad: 10,
    estimatedCarrierFraisMad: 55,
    estimatedAdSpendMad: 58,
    weeklyDeliveryVelocity: 22,
    thumbnailBg: "#2A1E17",
    thumbnailAccent: "#F59E0B",
    buckets: {
      stockDisponible: 76,
      stockReserve: 0,
      stockFiAlGhayeb: 0,
      stockRetoursBloques: 0,
      stockDeclasse: 0,
    },
  },
  {
    sku: "CRV-CAP-450",
    title: "CERVID Capsule Saharienne",
    titleAr: "سيرفيد كابسول الصحراء",
    brand: "CERVID",
    category: "Capsule Limitée",
    variantSpec: "4.50m × 1.50m",
    packagingRule: "Édition Numérotée + Carte Authentification",
    originContainerId: "MSCU-849201-4",
    batchLot: "LOT-CRV-2026-Q4-09",
    unitLandedCostMad: 355,
    retailPriceMad: 780,
    retailCommissionMad: 15,
    wholesalePriceMad: 590,
    wholesaleMinQty: 10,
    wholesaleCommissionMad: 10,
    estimatedCarrierFraisMad: 55,
    estimatedAdSpendMad: 70,
    weeklyDeliveryVelocity: 24,
    thumbnailBg: "#1E293B",
    thumbnailAccent: "#38BDF8",
    buckets: {
      stockDisponible: 41,
      stockReserve: 1,
      stockFiAlGhayeb: 0,
      stockRetoursBloques: 0,
      stockDeclasse: 0,
    },
  },
];

export const INITIAL_STOCK_LEDGER: StockMovementAuditEntry[] = [
  {
    id: "mov-1",
    timestampIso: "2026-11-22T06:15:00.000Z",
    displayTime: "2026-11-22 06:15:00",
    type: "ORDER_RESERVATION",
    sku: "CRV-CAP-450",
    brand: "CERVID",
    referenceCode: "MLH-2026-4107",
    deltaUnits: 1,
    bucketAffected: "stockReserve",
    operator: "Omar Direct",
    reasonAr: "حجز مخزون لطلبية مؤكدة (6 حقول) في انتظار Ramassage",
  },
  {
    id: "mov-2",
    timestampIso: "2026-11-20T11:00:00.000Z",
    displayTime: "2026-11-20 11:00:00",
    type: "RAMASSAGE_OUT",
    sku: "MUQ-SIG-450",
    brand: "MUQAM",
    referenceCode: "MLH-2026-4102",
    deltaUnits: -12,
    bucketAffected: "stockFiAlGhayeb",
    operator: "QR Scan Station",
    reasonAr: "مسح خروج Ramassage (Ozon Express) — انتقال 12 وحدة إلى عهدة في الغايب",
  },
  {
    id: "mov-3",
    timestampIso: "2026-11-18T09:30:00.000Z",
    displayTime: "2026-11-18 09:30:00",
    type: "DEPOTAGE_IN",
    sku: "MLH-MHJ-450",
    brand: "MLAHFNA",
    referenceCode: "MSCU-849201-4",
    deltaUnits: 150,
    bucketAffected: "stockDisponible",
    operator: "Responsable Dépôt Casa",
    reasonAr: "تفريغ حاوية المرحلة 5 (Dépotage QR) مطابق لـ Packing List PDF",
    accountingImpactMad: 32_250,
  },
];

/**
 * Reconciles the 4 stock buckets directly against live COLIS parcels so Inventory
 * and COLIS are always 100% mathematically aligned.
 */
export function reconcileFourBucketStockWithColis(
  skus: ContainerBornSkuRecord[],
  parcels: ColisParcelRecord[] = INITIAL_COLIS_PARCELS
): ContainerBornSkuRecord[] {
  return skus.map((sku) => {
    const related = parcels.filter((p) => p.sku === sku.sku);
    const stockReserve = related
      .filter((p) => p.status === "EN_ATTENTE")
      .reduce((s, p) => s + p.quantity, 0);
    const stockFiAlGhayeb = related
      .filter((p) => isParcelInFiAlGhayeb(p))
      .reduce((s, p) => s + p.quantity, 0);
    const stockRetoursBloques = related
      .filter(
        (p) =>
          p.status === "RETOURS_BLOQUES" ||
          (p.status === "RETOUR_EN_ROUTE" && p.returnInspection.status === "PENDING_SCAN")
      )
      .reduce((s, p) => s + p.quantity, 0);

    return {
      ...sku,
      buckets: {
        ...sku.buckets,
        stockReserve,
        stockFiAlGhayeb,
        stockRetoursBloques,
      },
    };
  });
}

/**
 * Stage 5 Container Unloading (Dépotage QR Reception):
 * Increments Stock Disponible by verified units, generates printable QR Sticker batch code,
 * and logs any shortage or damaged item (Écart Dépotage) for Accounting.
 */
export function processDepotageReception(
  sku: ContainerBornSkuRecord,
  expectedPackingListQty: number,
  scannedGoodQty: number,
  damagedQty: number,
  operator: string = "Responsable Dépôt Casa",
  now: Date = new Date()
): DepotageReceptionResult {
  const nowIso = now.toISOString();
  const displayTime = formatExactTimestampUtc(nowIso);
  const ecartShortageUnits = Math.max(
    0,
    expectedPackingListQty - scannedGoodQty - damagedQty
  );
  const totalLostUnits = ecartShortageUnits + damagedQty;
  const ecartFinancialImpactMad = totalLostUnits * sku.unitLandedCostMad;
  const qrStickerBatchCode = `QR-DEP-${sku.originContainerId}-${sku.sku}-${now.getTime().toString().slice(-4)}`;

  const updatedSku: ContainerBornSkuRecord = {
    ...sku,
    buckets: {
      ...sku.buckets,
      stockDisponible: sku.buckets.stockDisponible + scannedGoodQty,
      stockDeclasse: sku.buckets.stockDeclasse + damagedQty,
    },
  };

  const auditEntries: StockMovementAuditEntry[] = [
    {
      id: `dep-in-${now.getTime()}`,
      timestampIso: nowIso,
      displayTime,
      type: "DEPOTAGE_IN",
      sku: sku.sku,
      brand: sku.brand,
      referenceCode: sku.originContainerId,
      deltaUnits: scannedGoodQty,
      bucketAffected: "stockDisponible",
      operator,
      reasonAr: `تفريغ Dépotage QR ناجح (+${scannedGoodQty} قطعة) — توليد ملصقات ${qrStickerBatchCode}`,
      accountingImpactMad: scannedGoodQty * sku.unitLandedCostMad,
    },
  ];

  if (totalLostUnits > 0) {
    auditEntries.unshift({
      id: `dep-ecart-${now.getTime() + 1}`,
      timestampIso: nowIso,
      displayTime,
      type: "DEPOTAGE_ECART",
      sku: sku.sku,
      brand: sku.brand,
      referenceCode: sku.originContainerId,
      deltaUnits: -totalLostUnits,
      bucketAffected: "stockDeclasse",
      operator,
      reasonAr: `Écart Dépotage مُسجل للمحاسبة: ${ecartShortageUnits} نقص + ${damagedQty} تالف (قيمة الأثر: -${ecartFinancialImpactMad.toLocaleString("en-US")} MAD)`,
      accountingImpactMad: -ecartFinancialImpactMad,
    });
  }

  return {
    updatedSku,
    qrStickerBatchCode,
    verifiedUnitsAdded: scannedGoodQty,
    ecartShortageUnits,
    damagedUnits: damagedQty,
    ecartFinancialImpactMad,
    auditEntries,
  };
}

/**
 * Dual Pricing (Retail vs Wholesale) & Automatic Margin Calculator
 */
export function computeSkuMarginAnalysis(
  sku: ContainerBornSkuRecord
): SkuMarginAnalysis {
  const retailGrossMarginMad = sku.retailPriceMad - sku.unitLandedCostMad;
  const retailGrossMarginPct =
    sku.retailPriceMad > 0
      ? Math.round((retailGrossMarginMad / sku.retailPriceMad) * 100)
      : 0;

  const retailNetMarginMad =
    sku.retailPriceMad -
    sku.unitLandedCostMad -
    sku.estimatedCarrierFraisMad -
    sku.retailCommissionMad -
    sku.estimatedAdSpendMad;
  const retailNetMarginPct =
    sku.retailPriceMad > 0
      ? Math.round((retailNetMarginMad / sku.retailPriceMad) * 100)
      : 0;

  const wholesaleGrossMarginMad = sku.wholesalePriceMad - sku.unitLandedCostMad;
  const wholesaleNetMarginMad =
    sku.wholesalePriceMad -
    sku.unitLandedCostMad -
    sku.wholesaleCommissionMad;
  const wholesaleNetMarginPct =
    sku.wholesalePriceMad > 0
      ? Math.round((wholesaleNetMarginMad / sku.wholesalePriceMad) * 100)
      : 0;

  const hasMarginRisk =
    retailNetMarginPct < 15 || retailNetMarginMad < 50 || wholesaleNetMarginPct < 15;
  const riskReasonAr = hasMarginRisk
    ? `تنبيه ربحية: صافي الهامش (${retailNetMarginPct}% / ${retailNetMarginMad} MAD) أقل من الحد الآمن — راجع السعر أو تكلفة الإعلانات.`
    : undefined;

  return {
    retailGrossMarginMad,
    retailGrossMarginPct,
    retailNetMarginMad,
    retailNetMarginPct,
    wholesaleGrossMarginMad,
    wholesaleNetMarginMad,
    wholesaleNetMarginPct,
    hasMarginRisk,
    riskReasonAr,
  };
}

/**
 * Accounting Bridge: Inventory Valuation Asset Ledger
 * Total Asset Value = (Stock Disponible + Stock Réservé + Stock en Transit "في الغايب") × Unit Landed Cost
 */
export function computeInventoryAssetValuation(
  skus: ContainerBornSkuRecord[]
): InventoryAssetValuationSummary {
  let totalDisponibleValueMad = 0;
  let totalReserveValueMad = 0;
  let totalFiAlGhayebValueMad = 0;
  let totalDeclasseLossMad = 0;

  for (const s of skus) {
    totalDisponibleValueMad += s.buckets.stockDisponible * s.unitLandedCostMad;
    totalReserveValueMad += s.buckets.stockReserve * s.unitLandedCostMad;
    totalFiAlGhayebValueMad += s.buckets.stockFiAlGhayeb * s.unitLandedCostMad;
    totalDeclasseLossMad += s.buckets.stockDeclasse * s.unitLandedCostMad;
  }

  const byBrand = HOLDING_BRAND_NAMES.map((brand) => {
    const items = skus.filter((s) => s.brand === brand);
    const totalUnitsInAsset = items.reduce(
      (sum, s) =>
        sum +
        s.buckets.stockDisponible +
        s.buckets.stockReserve +
        s.buckets.stockFiAlGhayeb,
      0
    );
    const assetValueMad = items.reduce(
      (sum, s) =>
        sum +
        (s.buckets.stockDisponible +
          s.buckets.stockReserve +
          s.buckets.stockFiAlGhayeb) *
          s.unitLandedCostMad,
      0
    );
    return { brand, totalUnitsInAsset, assetValueMad };
  });

  const containerIds = Array.from(new Set(skus.map((s) => s.originContainerId)));
  const byContainer = containerIds.map((containerId) => {
    const items = skus.filter((s) => s.originContainerId === containerId);
    const totalUnitsInAsset = items.reduce(
      (sum, s) =>
        sum +
        s.buckets.stockDisponible +
        s.buckets.stockReserve +
        s.buckets.stockFiAlGhayeb,
      0
    );
    const assetValueMad = items.reduce(
      (sum, s) =>
        sum +
        (s.buckets.stockDisponible +
          s.buckets.stockReserve +
          s.buckets.stockFiAlGhayeb) *
          s.unitLandedCostMad,
      0
    );
    return { containerId, totalUnitsInAsset, assetValueMad };
  });

  return {
    totalAssetValueMad:
      totalDisponibleValueMad + totalReserveValueMad + totalFiAlGhayebValueMad,
    totalDisponibleValueMad,
    totalReserveValueMad,
    totalFiAlGhayebValueMad,
    totalDeclasseLossMad,
    byBrand,
    byContainer,
  };
}

export function getDaysToStockout(sku: ContainerBornSkuRecord): number {
  const daily = Math.max(0.1, sku.weeklyDeliveryVelocity / 7);
  return Math.max(1, Math.round(sku.buckets.stockDisponible / daily));
}
