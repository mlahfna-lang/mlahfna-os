/**
 * MLAHFNA OS — Multi-Brand Holding Domain Models
 * Brand Identity, Product Catalogs, Specifications & Margins
 */

export type HoldingBrandId =
  | "mlahfna"
  | "le-reem"
  | "sabr"
  | "arzi"
  | "muqam"
  | "dou"
  | "cervid";

export interface BrandProductSku {
  id: string;
  sku: string;
  name: string;
  nameAr: string;
  category: string;
  wholesalePriceMad: number;
  retailPriceMad: number;
  minWholesaleQty: number;
  specifications: Record<string, string>;
  stockAvailableUnits: number;
  featuredOffer?: string; // e.g. "Pack 5x Pulls (199 MAD Livraison Gratuite)"
  status: "ACTIVE" | "LOW_STOCK" | "RESTOCK_IN_TRANSIT";
}

export interface BrandIdentityConfig {
  id: HoldingBrandId;
  name: string;
  nameAr: string;
  tagline: string;
  taglineAr: string;
  industry: string;
  brandAccentColor: string; // Tailwind/HEX
  logoInitials: string;
  revenueMtdMad: number;
  marginPct: number;
  activeOrdersCount: number;
  description: string;
  descriptionAr: string;
  heroProducts: BrandProductSku[];
}
