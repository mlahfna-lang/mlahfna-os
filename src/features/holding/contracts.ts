import { z } from "zod";

// ============================================================================
// 1. HOLDING BRANDS REGISTRY (MLAHFNA SARL AU)
// ============================================================================
export const HOLDING_BRANDS = [
  "MLAHFNA",
  "MUQAM",
  "DÔU",
  "SABR",
  "LE_REEM",
  "ARZI",
  "CERVID",
] as const;

export type HoldingBrandCode = (typeof HOLDING_BRANDS)[number];

export const HoldingBrandSchema = z.enum([
  "MLAHFNA",
  "MUQAM",
  "DOU",
  "DÔU",
  "SABR",
  "LE_REEM",
  "ARZI",
  "CERVID",
]);

export interface BrandMetadata {
  code: HoldingBrandCode;
  nameFr: string;
  nameAr: string;
  specialty: string;
  accentColor: string;
}

export const HOLDING_BRAND_REGISTRY: Record<HoldingBrandCode, BrandMetadata> = {
  MLAHFNA: {
    code: "MLAHFNA",
    nameFr: "Mlahfna Heritage",
    nameAr: "ملحفنا للتراث الصحراوي",
    specialty: "Authentic Sahrawi Mlhfa & Traditional Garments (4.50m x 1.50m)",
    accentColor: "#021024",
  },
  MUQAM: {
    code: "MUQAM",
    nameFr: "Muqam Haute Modestie",
    nameAr: "مقام للموضة المحتشمة",
    specialty: "Contemporary Abayas & Everyday Modern Elegance",
    accentColor: "#052659",
  },
  DÔU: {
    code: "DÔU",
    nameFr: "Dôu Soie & Cérémonie",
    nameAr: "ضوء للحرير والمناسبات",
    specialty: "Exclusive Luxury Evening Wear & Hand-Embroidered Silks",
    accentColor: "#7DA0CA",
  },
  SABR: {
    code: "SABR",
    nameFr: "Sabr Lignes Pures",
    nameAr: "صبر للأقمشة العضوية",
    specialty: "Minimalist Daily Apparel & Organic Linens",
    accentColor: "#10B981",
  },
  LE_REEM: {
    code: "LE_REEM",
    nameFr: "Le Reem Mariage & Broderie",
    nameAr: "الريم لفساتين الأعراس",
    specialty: "Bridal Couture, Bespoke Brocades & Ceremonial Attire",
    accentColor: "#5483B3",
  },
  ARZI: {
    code: "ARZI",
    nameFr: "Arzi Desert Casual",
    nameAr: "أرضي لملابس الشارع الصحراوي",
    specialty: "Contemporary Desert Streetwear & Youth Cuts",
    accentColor: "#F59E0B",
  },
  CERVID: {
    code: "CERVID",
    nameFr: "Cervid Maroquinerie",
    nameAr: "سرفيد للمصنوعات الجلدية",
    specialty: "Artisanal Leather Bags, Belts & Handcrafted Footwear",
    accentColor: "#242F49",
  },
};

// ============================================================================
// 2. TEXTILE STANDARDS & DYNAMIC PRICING TIERS
// ============================================================================
export const STANDARD_MLHFA_LENGTH_METERS = 4.5;
export const STANDARD_MLHFA_WIDTH_METERS = 1.5;
export const STANDARD_FACTORY_ROLL_METERS = 27.0;

export interface PricingTierInput {
  quantity: number;
  retailPriceMad: number;
  wholesalePriceMad: number; // Triggered when quantity >= 10
  factoryRollPriceMad?: number; // Triggered when quantity >= 5 rolls (approx 135m)
  isRollOrder?: boolean;
}

export interface PricingTierResult {
  tier: "RETAIL" | "WHOLESALE" | "FACTORY_ROLL";
  unitPriceMad: number;
  totalPriceMad: number;
  savingsMad: number;
}

/**
 * Enforces strict wholesale and roll pricing transitions:
 * - Retail: Q < 10 pcs
 * - Wholesale: Q >= 10 pcs
 * - Factory Rolls: Q >= 5 rolls
 */
export function evaluateTextilePricingTier(
  params: PricingTierInput
): PricingTierResult {
  const { quantity, retailPriceMad, wholesalePriceMad } = params;
  const rollThreshold = 5;

  if (params.isRollOrder && quantity >= rollThreshold && params.factoryRollPriceMad) {
    const unitPriceMad = Number(params.factoryRollPriceMad.toFixed(2));
    const totalPriceMad = Number((unitPriceMad * quantity).toFixed(2));
    const fullRetailTotal = Number((retailPriceMad * quantity).toFixed(2));
    return {
      tier: "FACTORY_ROLL",
      unitPriceMad,
      totalPriceMad,
      savingsMad: Number((fullRetailTotal - totalPriceMad).toFixed(2)),
    };
  }

  if (quantity >= 10) {
    const unitPriceMad = Number(wholesalePriceMad.toFixed(2));
    const totalPriceMad = Number((unitPriceMad * quantity).toFixed(2));
    const fullRetailTotal = Number((retailPriceMad * quantity).toFixed(2));
    return {
      tier: "WHOLESALE",
      unitPriceMad,
      totalPriceMad,
      savingsMad: Number((fullRetailTotal - totalPriceMad).toFixed(2)),
    };
  }

  const unitPriceMad = Number(retailPriceMad.toFixed(2));
  const totalPriceMad = Number((unitPriceMad * quantity).toFixed(2));
  return {
    tier: "RETAIL",
    unitPriceMad,
    totalPriceMad,
    savingsMad: 0.0,
  };
}

// ============================================================================
// 3. OMNICHANNEL 6-FIELD LEAD CAPTURE SCHEMA
// ============================================================================
export const MoroccanPhoneRegex = /^(?:\+212|0)([5-7]\d{8})$/;

export const OmnichannelLeadCaptureSchema = z.object({
  idempotencyKey: z.string().min(10),
  brandCode: HoldingBrandSchema,
  source: z.enum([
    "WHATSAPP",
    "INSTAGRAM",
    "TIKTOK",
    "FACEBOOK",
    "SNAPCHAT",
    "X",
    "STORE_WALK_IN",
  ]),
  fullName: z.string().min(3).max(120),
  phone: z
    .string()
    .regex(MoroccanPhoneRegex, "Numéro marocain valide requis (+212 6/7 XX XX XX XX)"),
  city: z.string().min(2).max(64),
  addressQuartier: z.string().min(5).max(255),
  preferredDeliveryDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Format date requis: YYYY-MM-DD"),
  preferredTimeSlot: z.enum([
    "MORNING_09_13",
    "AFTERNOON_14_18",
    "EVENING_18_21",
    "ANYTIME",
  ]),
  items: z
    .array(
      z.object({
        sku: z.string().min(3),
        quantity: z.number().int().positive(),
        fabricCutMeters: z
          .string()
          .default(`${STANDARD_MLHFA_LENGTH_METERS}m x ${STANDARD_MLHFA_WIDTH_METERS}m`),
        unitPriceMad: z.number().positive(),
      })
    )
    .min(1, "Au moins un article textile est requis"),
  notes: z.string().max(500).optional(),
});

export type OmnichannelLeadCaptureInput = z.infer<
  typeof OmnichannelLeadCaptureSchema
>;

// ============================================================================
// 4. CASH-ON-DELIVERY (COD) LOGISTICS FINITE STATE MACHINE
// ============================================================================
export const COD_SHIPMENT_STATES = [
  "PENDING_CONFIRMATION",
  "CONFIRMED_BY_WIDAD",
  "DISPATCHED_TO_CARRIER",
  "IN_TRANSIT",
  "DELIVERED_COLLECTED",
  "POSTPONED",
  "RTO_RETURNED",
  "CANCELLED_BY_CUSTOMER",
  "RECONCILED_BANK_SETTLED",
] as const;

export type CodShipmentState = (typeof COD_SHIPMENT_STATES)[number];

export const COD_ALLOWED_TRANSITIONS: Record<
  CodShipmentState,
  readonly CodShipmentState[]
> = {
  PENDING_CONFIRMATION: ["CONFIRMED_BY_WIDAD", "CANCELLED_BY_CUSTOMER"],
  CONFIRMED_BY_WIDAD: ["DISPATCHED_TO_CARRIER", "CANCELLED_BY_CUSTOMER"],
  DISPATCHED_TO_CARRIER: ["IN_TRANSIT", "CANCELLED_BY_CUSTOMER"],
  IN_TRANSIT: ["DELIVERED_COLLECTED", "POSTPONED", "RTO_RETURNED"],
  POSTPONED: ["IN_TRANSIT", "RTO_RETURNED", "CANCELLED_BY_CUSTOMER"],
  DELIVERED_COLLECTED: ["RECONCILED_BANK_SETTLED"],
  RTO_RETURNED: [],
  CANCELLED_BY_CUSTOMER: [],
  RECONCILED_BANK_SETTLED: [],
};

export function canTransitionCodState(
  from: CodShipmentState,
  to: CodShipmentState
): boolean {
  return COD_ALLOWED_TRANSITIONS[from]?.includes(to) ?? false;
}

// ============================================================================
// 5. CHINA CONTAINER LANDED COST & MULTI-INVESTOR SPLIT
// ============================================================================
export interface ContainerLandedCostInput {
  containerNumber: string;
  poAmountCny: number;
  customsExchangeRateMadPerCny: number;
  maritimeFreightMad: number;
  customsDutiesMad: number;
  portDemurrageMad: number;
  transitClearanceFeesMad: number;
}

export interface LandedCostSummary {
  goodsCostMad: number;
  portAndTransitCostsMad: number;
  totalLandedCostMad: number;
}

export function computeContainerLandedCost(
  input: ContainerLandedCostInput
): LandedCostSummary {
  const goodsCostMad = Number(
    (input.poAmountCny * input.customsExchangeRateMadPerCny).toFixed(2)
  );
  const portAndTransitCostsMad = Number(
    (
      input.maritimeFreightMad +
      input.customsDutiesMad +
      input.portDemurrageMad +
      input.transitClearanceFeesMad
    ).toFixed(2)
  );
  const totalLandedCostMad = Number(
    (goodsCostMad + portAndTransitCostsMad).toFixed(2)
  );

  return {
    goodsCostMad,
    portAndTransitCostsMad,
    totalLandedCostMad,
  };
}

export interface InvestorEquityShare {
  investorId: string;
  investorName: string;
  investmentMad: number;
  sharePercentage: number;
}

export function validateInvestorSharesSum(
  shares: readonly InvestorEquityShare[]
): { valid: boolean; sum: number; error: string | null } {
  const sum = Number(
    shares.reduce((acc, curr) => acc + curr.sharePercentage, 0).toFixed(4)
  );
  if (Math.abs(sum - 100.0) > 0.0001) {
    return {
      valid: false,
      sum,
      error: `INVESTOR_SPLIT_INVALID: Somme des parts = ${sum}%. Elle doit être rigoureusement égale à 100.00%.`,
    };
  }
  return { valid: true, sum: 100.0, error: null };
}

// ============================================================================
// 6. SERVER ACTION RESULT ENVELOPE
// ============================================================================
export type ActionResult<T> =
  | { success: true; data: T }
  | { success: false; error: string; code?: string };
