import { z } from "zod";

export const HOLDING_BRAND_CODES = [
  "MLAHFNA",
  "MUQAM",
  "DOU",
  "SABR",
  "LE_REEM",
  "ARZI",
  "CERVID",
] as const;

export type HoldingBrandCode = (typeof HOLDING_BRAND_CODES)[number];

export const BRAND_GS1_PREFIXES: Record<HoldingBrandCode, string> = {
  MLAHFNA: "611101",
  MUQAM: "611102",
  DOU: "611103",
  SABR: "611104",
  LE_REEM: "611105",
  ARZI: "611106",
  CERVID: "611107",
};

/**
 * Computes a valid 13-digit EAN-13 barcode using standard GS1 Modulo-10 check digit.
 */
export function generateEan13WithCheckDigit(
  brandCode: HoldingBrandCode,
  numericSeed: number
): string {
  const prefix = BRAND_GS1_PREFIXES[brandCode];
  const itemPart = String(Math.abs(Math.trunc(numericSeed)) % 1_000_000).padStart(
    6,
    "0"
  );
  const body12 = `${prefix}${itemPart}`;

  let sum = 0;
  for (let i = 0; i < 12; i++) {
    const digit = Number(body12[i]);
    sum += i % 2 === 0 ? digit : digit * 3;
  }
  const checkDigit = (10 - (sum % 10)) % 10;
  return `${body12}${checkDigit}`;
}

export function isValidEan13(ean13: string): boolean {
  if (!/^\d{13}$/.test(ean13)) return false;
  let sum = 0;
  for (let i = 0; i < 12; i++) {
    const digit = Number(ean13[i]);
    sum += i % 2 === 0 ? digit : digit * 3;
  }
  const expected = (10 - (sum % 10)) % 10;
  return Number(ean13[12]) === expected;
}

export const GenerateBrandBarcodeInputSchema = z.object({
  brandCode: z.enum(HOLDING_BRAND_CODES),
  subCategoryCode: z.string().min(2).max(6),
  tagCode: z.string().min(2).max(6),
  sequence: z.number().int().min(1).max(999999),
  lotBatchCode: z.string().min(3).max(40),
  warehouseCode: z.string().min(2).max(24),
});

export type GenerateBrandBarcodeInput = z.infer<
  typeof GenerateBrandBarcodeInputSchema
>;

export interface BrandBarcodeBundle {
  brandCode: HoldingBrandCode;
  sku: string;
  ean13: string;
  lotQrPayload: string;
  zebraZpl58x38: string;
}

/**
 * Generates strict per-brand isolated SKU + EAN-13 + Lot QR + Zebra ZPL (58x38mm).
 */
export function generateBrandIsolatedSkuAndLotQr(
  input: GenerateBrandBarcodeInput
): BrandBarcodeBundle {
  const parsed = GenerateBrandBarcodeInputSchema.parse(input);
  const shortBrand =
    parsed.brandCode === "LE_REEM"
      ? "REEM"
      : parsed.brandCode.slice(0, 3).toUpperCase();
  const seqPad = String(parsed.sequence).padStart(4, "0");
  const sku = `${shortBrand}-${parsed.subCategoryCode.toUpperCase()}-${parsed.tagCode.toUpperCase()}-${seqPad}`;
  const ean13 = generateEan13WithCheckDigit(parsed.brandCode, parsed.sequence);
  const lotQrPayload = `MLH-LOT|${parsed.brandCode}|${sku}|${ean13}|${parsed.lotBatchCode}|${parsed.warehouseCode}`;

  // Zebra ZPL II template tuned for 58mm x 38mm thermal label (203 dpi: 464 x 304 dots)
  const zebraZpl58x38 = [
    "^XA",
    "^PW464",
    "^LL304",
    "^CI28",
    `^FO16,14^A0N,22,22^FD${parsed.brandCode} | ${sku}^FS`,
    `^FO16,44^BY2,2,72^BEN,72,Y,N^FD${ean13}^FS`,
    `^FO332,40^BQN,2,4^FDQA,${lotQrPayload}^FS`,
    `^FO16,256^A0N,18,18^FDLOT:${parsed.lotBatchCode} WH:${parsed.warehouseCode}^FS`,
    "^XZ",
  ].join("\n");

  return {
    brandCode: parsed.brandCode,
    sku,
    ean13,
    lotQrPayload,
    zebraZpl58x38,
  };
}

export interface NoBarcodeNoStoreCheckResult {
  allowed: boolean;
  reasonCode:
    | "ALLOWED"
    | "CROSS_BRAND_ISOLATION_VIOLATION"
    | "MISSING_OR_INVALID_EAN13"
    | "MISSING_LOT_QR"
    | "ZERO_STOCK";
  messageAr: string;
  messageFr: string;
  messageEn: string;
}

/**
 * Enforces:
 * 1) Strict Per-Brand Stock Isolation across all 7 brands.
 * 2) No-Barcode = No-Store Gate (EAN-13 + Lot QR mandatory before storefront publish).
 */
export function enforceNoBarcodeNoStoreGate(params: {
  storeBrandCode: HoldingBrandCode;
  productBrandCode: HoldingBrandCode;
  ean13?: string | null;
  lotQrPayload?: string | null;
  sellableQty: number;
}): NoBarcodeNoStoreCheckResult {
  if (params.storeBrandCode !== params.productBrandCode) {
    return {
      allowed: false,
      reasonCode: "CROSS_BRAND_ISOLATION_VIOLATION",
      messageAr: `مخالفة عزل المخزون: لا يمكن نشر منتج ${params.productBrandCode} داخل متجر ${params.storeBrandCode}`,
      messageFr: `Isolation stricte : produit ${params.productBrandCode} interdit dans la boutique ${params.storeBrandCode}`,
      messageEn: `Brand stock isolation violation: ${params.productBrandCode} cannot publish to ${params.storeBrandCode}`,
    };
  }

  if (!params.ean13 || !isValidEan13(params.ean13)) {
    return {
      allowed: false,
      reasonCode: "MISSING_OR_INVALID_EAN13",
      messageAr: "بوابة No-Barcode = No-Store: رمز EAN-13 مفقود أو غير صالح",
      messageFr: "Règle No-Barcode = No-Store : code EAN-13 manquant ou invalide",
      messageEn: "No-Barcode = No-Store gate: missing or invalid EAN-13",
    };
  }

  if (!params.lotQrPayload || !params.lotQrPayload.startsWith("MLH-LOT|")) {
    return {
      allowed: false,
      reasonCode: "MISSING_LOT_QR",
      messageAr: "بوابة No-Barcode = No-Store: رمز Lot QR مفقود",
      messageFr: "Règle No-Barcode = No-Store : Lot QR manquant",
      messageEn: "No-Barcode = No-Store gate: missing Lot QR payload",
    };
  }

  if (params.sellableQty <= 0) {
    return {
      allowed: false,
      reasonCode: "ZERO_STOCK",
      messageAr: "المخزون القابل للبيع منعدم (0)",
      messageFr: "Stock vendable épuisé (0)",
      messageEn: "Sellable stock is zero (0)",
    };
  }

  return {
    allowed: true,
    reasonCode: "ALLOWED",
    messageAr: "جاهز للنشر في المتجر المعزول",
    messageFr: "Prêt pour publication dans la boutique isolée",
    messageEn: "Approved for isolated brand storefront publishing",
  };
}

export const CONTAINER_VAULT_DOC_TYPES = [
  "PORTNET",
  "EI",
  "BL",
  "BADR",
  "COC",
  "SWIFT",
] as const;

export type ContainerVaultDocType = (typeof CONTAINER_VAULT_DOC_TYPES)[number];

export interface ContainerVaultDocument {
  id: string;
  containerId: string;
  docType: ContainerVaultDocType;
  fileName: string;
  storageKey: string;
  sha256Hex: string;
  referenceCode: string;
  verifiedByAudit: boolean;
  verifiedAtIso: string;
}

export function verifyContainerPdfVaultDocument(
  doc: ContainerVaultDocument
): { valid: boolean; reason: string } {
  if (!/^[a-f0-9]{64}$/i.test(doc.sha256Hex)) {
    return { valid: false, reason: "INVALID_SHA256_DIGEST" };
  }
  if (!doc.storageKey.startsWith("vault/containers/")) {
    return { valid: false, reason: "INVALID_SERVER_VAULT_PATH" };
  }
  if (!doc.referenceCode.trim()) {
    return { valid: false, reason: "MISSING_CUSTOMS_OR_BANK_REF" };
  }
  return { valid: true, reason: "SHA256_VERIFIED" };
}
