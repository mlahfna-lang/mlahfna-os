import { BRANDS_UPDATED_EVENT } from "@/lib/brands/holding-brands-store";

export type BrandPrintAssetCategory =
  | "carte_visite"
  | "thank_you_card"
  | "gift_card"
  | "packaging_label"
  | "other";

export interface BrandPrintAsset {
  id: string;
  title: string;
  category: BrandPrintAssetCategory;
  dimensions: string;
  paperSpec?: string;
  fileType: string;
  fileSize?: string;
  previewUrl?: string;
  backPreviewUrl?: string;
  notes?: string;
  updatedAt: string;
}

export const PRINT_ASSET_CATEGORY_LABELS: Record<
  BrandPrintAssetCategory,
  { ar: string; fr: string }
> = {
  carte_visite: { ar: "Carte de Visite", fr: "Carte de Visite" },
  thank_you_card: { ar: "ورقة الشكر", fr: "Thank You Card" },
  gift_card: { ar: "بطاقة الهدية", fr: "Free Gift Card" },
  packaging_label: { ar: "التغليف والملصقات", fr: "Packaging & Labels" },
  other: { ar: "أخرى", fr: "Autre" },
};

const SEEDED_PRINT_ASSETS: Record<string, BrandPrintAsset[]> = {
  mlahfna: [
    {
      id: "pa-mlh-1",
      title: "Carte de Visite MLAHFNA 85×55mm",
      category: "carte_visite",
      dimensions: "85 × 55 mm",
      paperSpec: "350g Mat Pelliculé",
      fileType: "PDF / Print-Ready",
      fileSize: "2.4 MB",
      notes: "Recto-verso مع رمز QR لصفحة الهبوط وشعار ملاحفنا",
      updatedAt: "2026-11-10T10:00:00Z",
    },
    {
      id: "pa-mlh-2",
      title: "ورقة شكر وتواصل A6",
      category: "thank_you_card",
      dimensions: "105 × 148 mm (A6)",
      paperSpec: "300g Couché Satiné",
      fileType: "PDF / CMYK",
      fileSize: "3.1 MB",
      notes: "تُرفق داخل كل طرد Ozon Express مع تعليمات العناية بالملحفة 4.50m × 1.50m",
      updatedAt: "2026-11-12T14:30:00Z",
    },
    {
      id: "pa-mlh-3",
      title: "بطاقة الهدية المجانية",
      category: "gift_card",
      dimensions: "90 × 54 mm",
      paperSpec: "350g Soft-Touch + Vernis",
      fileType: "PNG / 300 DPI",
      fileSize: "1.8 MB",
      notes: "بطاقة إهداء لعملاء الباقات والطلبيات فوق 300 MAD",
      updatedAt: "2026-11-15T09:15:00Z",
    },
  ],
};

const PRINT_ASSETS_STORAGE_KEY = "mlahfna_brand_print_assets_v1";

export function loadAllCustomPrintAssets(): Record<string, BrandPrintAsset[]> {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(PRINT_ASSETS_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    return parsed && typeof parsed === "object"
      ? (parsed as Record<string, BrandPrintAsset[]>)
      : {};
  } catch {
    return {};
  }
}

export function getBrandPrintAssets(brandSlug: string): BrandPrintAsset[] {
  const key = brandSlug.trim().toLowerCase();
  const custom = loadAllCustomPrintAssets()[key] ?? [];
  const seeded = SEEDED_PRINT_ASSETS[key] ?? [];
  const deletedKey = `mlahfna_deleted_print_${key}`;
  let deletedIds: string[] = [];
  if (typeof window !== "undefined") {
    try {
      const rawDel = window.localStorage.getItem(deletedKey);
      if (rawDel) deletedIds = JSON.parse(rawDel) as string[];
    } catch {
      deletedIds = [];
    }
  }
  const delSet = new Set(deletedIds);
  return [...custom, ...seeded].filter((a) => !delSet.has(a.id));
}

export function addBrandPrintAsset(
  brandSlug: string,
  asset: BrandPrintAsset
): void {
  if (typeof window === "undefined") return;
  const key = brandSlug.trim().toLowerCase();
  const all = loadAllCustomPrintAssets();
  all[key] = [asset, ...(all[key] ?? [])];
  window.localStorage.setItem(PRINT_ASSETS_STORAGE_KEY, JSON.stringify(all));
  window.dispatchEvent(new CustomEvent(BRANDS_UPDATED_EVENT));
}

export function deleteBrandPrintAsset(brandSlug: string, assetId: string): void {
  if (typeof window === "undefined") return;
  const key = brandSlug.trim().toLowerCase();
  const all = loadAllCustomPrintAssets();
  if (all[key]) {
    all[key] = all[key].filter((a) => a.id !== assetId);
    window.localStorage.setItem(PRINT_ASSETS_STORAGE_KEY, JSON.stringify(all));
  }
  // Track seeded deletion so deleted seeded cards stay removed for this brand
  const deletedKey = `mlahfna_deleted_print_${key}`;
  try {
    const existingDel = JSON.parse(
      window.localStorage.getItem(deletedKey) ?? "[]"
    ) as string[];
    if (!existingDel.includes(assetId)) {
      window.localStorage.setItem(
        deletedKey,
        JSON.stringify([...existingDel, assetId])
      );
    }
  } catch {
    // Ignore storage error
  }
  window.dispatchEvent(new CustomEvent(BRANDS_UPDATED_EVENT));
}
