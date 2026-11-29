import type { BrandKey } from "@/lib/ai/brand-agent-registry";

export interface BrandCatalogProduct {
  sku: string;
  name: string;
  nameAr: string;
  dimensions: string;
  wholesalePriceMAD: number;
  retailPriceMAD: number;
  initialStockQty?: number;
  qrCodeValue?: string;
  notes?: string;
}

export interface BrandInventoryRecord {
  brandSlug: string;
  brandName: string;
  sku: string;
  productName: string;
  initialStockQty: number;
  qrCodeValue: string;
  createdAt: string;
}

export interface HoldingBrandRecord {
  slug: string;
  name: string;
  nameAr: string;
  dotColor: string;
  logoInitials: string;
  logoDataUrl?: string;
  industry: string;
  tagline: string;
  taglineAr: string;
  description?: string;
  extractedDimensions?: string;
  extractedNotes?: string;
  shippingRuleAr: string;
  shippingFeeMAD: number;
  aiBrandKey?: BrandKey;
  products: BrandCatalogProduct[];
}

export const CORE_HOLDING_BRANDS: readonly HoldingBrandRecord[] = [
  {
    slug: "mlahfna",
    name: "Mlahfna",
    nameAr: "ملاحفنا",
    dotColor: "#5483B3",
    logoInitials: "ML",
    industry: "Authentic Sahrawi Malhfas & Winter Apparel",
    tagline: "",
    taglineAr: "الملاحف الصحراوية الأصيلة بمقاس 4.50م × 1.50م",
    shippingRuleAr: "50 MAD عبر Ozon Express (48-72 ساعة مع المعاينة)",
    shippingFeeMAD: 50,
    aiBrandKey: "MLAHFNA",
    products: [
      {
        sku: "MLH-MHJ-450",
        name: "Turki Mahjar (100% Cotton + Permanent Crystals)",
        nameAr: "ملحفة تركي المهجر (كريستال ثابت)",
        dimensions: "4.50m x 1.50m",
        wholesalePriceMAD: 70,
        retailPriceMAD: 75,
        notes: "قطن 100% مع كريستال دائم",
      },
      {
        sku: "MLH-SQL-450",
        name: "Turki Saqli (100% Pure Cotton)",
        nameAr: "ملحفة تركي صقلي",
        dimensions: "4.50m x 1.50m",
        wholesalePriceMAD: 75,
        retailPriceMAD: 75,
        notes: "قطن 100% صافي",
      },
      {
        sku: "MLH-TRK-3D",
        name: "Turki 3D (100% Cotton, 3D Printed)",
        nameAr: "ملحفة تركي 3D",
        dimensions: "4.50m x 1.50m",
        wholesalePriceMAD: 65,
        retailPriceMAD: 70,
        notes: "طباعة ثلاثية الأبعاد عالية الدقة",
      },
      {
        sku: "MLH-GHZ-50",
        name: "Thick Ghaz (Ghaz Ghlid)",
        nameAr: "ملحفة قاز غليظ",
        dimensions: "4.50m x 1.50m",
        wholesalePriceMAD: 50,
        retailPriceMAD: 50,
        notes: "ثوب سميك ومريح",
      },
      {
        sku: "MLH-SWT-5PK",
        name: "Jacquard Sweater 5-Pack (L-XXL)",
        nameAr: "باك سويترات جاكار (5 قطع)",
        dimensions: "L - XXL",
        wholesalePriceMAD: 199,
        retailPriceMAD: 200,
        notes: "باك 5 قطع متكامل",
      },
    ],
  },
  {
    slug: "muqam",
    name: "Muqam",
    nameAr: "مقام",
    dotColor: "#052659",
    logoInitials: "MQ",
    industry: "Luxury Gulf Selhams & Modern Djellabas",
    tagline: "L'Élégance Royale Sans Capuche",
    taglineAr: "السلهم الخليجي الفاخر والجلابة العصرية (بدون قب)",
    shippingRuleAr: "توصيل مجاني شامل حتى لباب المنزل (Ozon Express)",
    shippingFeeMAD: 0,
    aiBrandKey: "MUQAM",
    products: [
      {
        sku: "MQM-SLH-GLF",
        name: "Luxury Gulf Selham (Hoodless)",
        nameAr: "السلهم الخليجي الفاخر (بدون قب)",
        dimensions: "Standard Royale",
        wholesalePriceMAD: 550,
        retailPriceMAD: 550,
        notes: "سعر ثابت شامل التوصيل المجاني",
      },
      {
        sku: "MQM-JLB-MOD",
        name: "Modern Tailor Djellaba (Hoodless)",
        nameAr: "الجلابة العصرية الفاخرة (بدون قب)",
        dimensions: "M - XXL",
        wholesalePriceMAD: 550,
        retailPriceMAD: 550,
        notes: "سعر ثابت شامل التوصيل المجاني",
      },
    ],
  },
  {
    slug: "dou",
    name: "Dôu",
    nameAr: "دُو",
    dotColor: "#7DA0CA",
    logoInitials: "DÔ",
    industry: "Home LED Lighting & Electrical Wiring",
    tagline: "Éclairage LED & Câblage Certifié 220V-240V",
    taglineAr: "الإنارة الكهربائية LED والأسلاك المعتمدة في المغرب",
    shippingRuleAr: "50 MAD عبر Ozon Express أو شحن مخصص للمحلات",
    shippingFeeMAD: 50,
    aiBrandKey: "DOU",
    products: [
      {
        sku: "DOU-LED-220",
        name: "High-Efficiency Architectural LED Panel",
        nameAr: "لوحة إنارة LED معمارية عالية الكفاءة",
        dimensions: "60cm x 60cm (220V-240V)",
        wholesalePriceMAD: 140,
        retailPriceMAD: 185,
        notes: "ضمان رسمي لمدة سنتين",
      },
      {
        sku: "DOU-WIR-25",
        name: "Certified Electrical Copper Wiring Roll",
        nameAr: "لفة أسلاك كهربائية نحاسية معتمدة (2.5mm)",
        dimensions: "100m Roll",
        wholesalePriceMAD: 320,
        retailPriceMAD: 380,
        notes: "مطابق لمعايير السلامة الكهربائية",
      },
    ],
  },
  {
    slug: "le-reem",
    name: "Le Reem",
    nameAr: "لو ريم",
    dotColor: "#C1E8FF",
    logoInitials: "LR",
    industry: "Haute Couture & Premium Silk Collections",
    tagline: "Prêt-à-Porter & Soie Naturelle",
    taglineAr: "أزياء السهرة الراقية والحرير الطبيعي",
    shippingRuleAr: "50 MAD عبر Ozon Express (48-72 ساعة)",
    shippingFeeMAD: 50,
    aiBrandKey: "LE_REEM",
    products: [
      {
        sku: "LRM-SLK-01",
        name: "Le Reem Signature Silk Kaftan Set",
        nameAr: "طقم قفطان حرير لو ريم الفاخر",
        dimensions: "S - XL",
        wholesalePriceMAD: 420,
        retailPriceMAD: 490,
      },
    ],
  },
  {
    slug: "sabr",
    name: "Sabr",
    nameAr: "صبر",
    dotColor: "#5483B3",
    logoInitials: "SB",
    industry: "Daily Essentials & Heritage Textiles",
    tagline: "Confort Quotidien & Qualité Durable",
    taglineAr: "منسوجات يومية عملية بجودة عالية",
    shippingRuleAr: "50 MAD عبر Ozon Express (48-72 ساعة)",
    shippingFeeMAD: 50,
    aiBrandKey: "SABR",
    products: [
      {
        sku: "SBR-COT-01",
        name: "Sabr Essential Cotton Daily Tunic",
        nameAr: "تشكيلة صبر القطنية اليومية",
        dimensions: "M - XXL",
        wholesalePriceMAD: 110,
        retailPriceMAD: 145,
      },
    ],
  },
  {
    slug: "arzi",
    name: "Arzi",
    nameAr: "أرزي",
    dotColor: "#052659",
    logoInitials: "AZ",
    industry: "Moroccan Artisan Craftsmanship & Heritage",
    tagline: "Artisanat Marocain & Cèdre de l'Atlas",
    taglineAr: "الحرف اليدوية المغربية الأصيلة ومنتجات الأرز",
    shippingRuleAr: "50 MAD عبر Ozon Express (48-72 ساعة)",
    shippingFeeMAD: 50,
    aiBrandKey: "ARZI",
    products: [
      {
        sku: "ARZ-CDR-01",
        name: "Atlas Cedar Artisan Decorative Box",
        nameAr: "صندوق خشب الأرز الأطلسي المنقوش",
        dimensions: "40cm x 25cm x 15cm",
        wholesalePriceMAD: 210,
        retailPriceMAD: 260,
      },
    ],
  },
  {
    slug: "cervid",
    name: "Cervid",
    nameAr: "سيرفيد",
    dotColor: "#7DA0CA",
    logoInitials: "CV",
    industry: "Executive Leather Goods & Accessories",
    tagline: "Maroquinerie Exécutive & Accessoires",
    taglineAr: "المنتجات الجلدية الفاخرة والإكسسوارات",
    shippingRuleAr: "50 MAD عبر Ozon Express (48-72 ساعة)",
    shippingFeeMAD: 50,
    aiBrandKey: "CERVID",
    products: [
      {
        sku: "CRV-LTH-01",
        name: "Cervid Executive Full-Grain Leather Briefcase",
        nameAr: "حقيبة جلدية تنفيذية من سيرفيد",
        dimensions: "42cm x 30cm x 10cm",
        wholesalePriceMAD: 650,
        retailPriceMAD: 780,
      },
    ],
  },
];

const CUSTOM_BRANDS_STORAGE_KEY = "mlahfna_custom_brands_v1";
const BRAND_OVERRIDES_STORAGE_KEY = "mlahfna_brand_overrides_v1";
export const BRANDS_UPDATED_EVENT = "mlahfna:brands-updated";

export type BrandProfileOverride = Partial<
  Pick<
    HoldingBrandRecord,
    | "logoDataUrl"
    | "tagline"
    | "taglineAr"
    | "description"
    | "extractedDimensions"
    | "extractedNotes"
  >
>;

export function loadBrandOverrides(): Record<string, BrandProfileOverride> {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(BRAND_OVERRIDES_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    return parsed && typeof parsed === "object"
      ? (parsed as Record<string, BrandProfileOverride>)
      : {};
  } catch {
    return {};
  }
}

export function updateBrandProfile(
  slug: string,
  patch: BrandProfileOverride
): void {
  if (typeof window === "undefined") return;
  const clean = slug.trim().toLowerCase();
  const overrides = loadBrandOverrides();
  const current = overrides[clean] ?? {};
  overrides[clean] = { ...current, ...patch };
  window.localStorage.setItem(
    BRAND_OVERRIDES_STORAGE_KEY,
    JSON.stringify(overrides)
  );
  window.dispatchEvent(new CustomEvent(BRANDS_UPDATED_EVENT));
}

export interface ExtractedDescriptionDetails {
  dimensions: string;
  summarySnippet: string;
  keyNotes: string;
}

/** Parse dimensions, summary snippet, and key notes from a brand description string. */
export function extractDetailsFromBrandDescription(
  description: string
): ExtractedDescriptionDetails {
  const clean = description.trim();
  if (!clean) {
    return { dimensions: "", summarySnippet: "", keyNotes: "" };
  }

  // Match dimensions such as 4.50m x 1.50m, 4.50م × 1.50م, 85×55mm, 40cm x 25cm x 15cm
  const dimRegex =
    /\b\d+(?:[.,]\d+)?\s*(?:m|cm|mm|م|سم)?\s*[x×*]\s*\d+(?:[.,]\d+)?\s*(?:m|cm|mm|م|سم)?(?:\s*[x×*]\s*\d+(?:[.,]\d+)?\s*(?:m|cm|mm|م|سم)?)?/i;
  const dimMatch = clean.match(dimRegex);
  const dimensions = dimMatch ? dimMatch[0].replace(/\s+/g, " ").trim() : "";

  // Summary snippet: first sentence or line (up to 110 chars)
  const firstSegment = clean.split(/[\n.!؟•|]/)[0]?.trim() ?? clean;
  const summarySnippet =
    firstSegment.length > 110
      ? `${firstSegment.slice(0, 107).trim()}...`
      : firstSegment;

  // Key notes: remaining segments or material/shipping keywords
  const segments = clean
    .split(/[\n،,;•|]+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 2 && s !== firstSegment);
  const keyNotes = segments.slice(0, 3).join(" • ");

  return { dimensions, summarySnippet, keyNotes };
}

export function loadCustomBrands(): HoldingBrandRecord[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(CUSTOM_BRANDS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? (parsed as HoldingBrandRecord[]) : [];
  } catch {
    return [];
  }
}

export function getAllHoldingBrands(): HoldingBrandRecord[] {
  const custom = loadCustomBrands();
  const overrides = loadBrandOverrides();
  const seen = new Set(CORE_HOLDING_BRANDS.map((b) => b.slug));
  const combined = [
    ...CORE_HOLDING_BRANDS,
    ...custom.filter((b) => !seen.has(b.slug)),
  ];
  return combined.map((brand) => {
    const ov = overrides[brand.slug.toLowerCase()];
    return ov ? { ...brand, ...ov } : brand;
  });
}

export function registerCustomBrand(brand: HoldingBrandRecord): void {
  if (typeof window === "undefined") return;
  const existing = loadCustomBrands();
  const updated = [...existing.filter((b) => b.slug !== brand.slug), brand];
  window.localStorage.setItem(CUSTOM_BRANDS_STORAGE_KEY, JSON.stringify(updated));
  window.dispatchEvent(new CustomEvent(BRANDS_UPDATED_EVENT));
}

export function findBrandBySlug(slug: string): HoldingBrandRecord | undefined {
  const clean = slug.trim().toLowerCase();
  return getAllHoldingBrands().find((b) => b.slug.toLowerCase() === clean);
}

/** Derive a 3-letter uppercase SKU prefix from a brand name (e.g. "Zayna" -> "ZAY"). */
export function buildBrandSkuPrefix(brandName: string): string {
  const alpha = brandName.replace(/[^a-zA-Z0-9]/g, "").toUpperCase();
  if (!alpha) return "BRD";
  return alpha.slice(0, 3).padEnd(3, "X");
}

/** Generate a deterministic ERP QR Code payload for a brand SKU + initial stock quantity. */
export function buildSkuQrPayload(
  brandSlug: string,
  sku: string,
  initialStockQty: number
): string {
  const cleanSlug = (brandSlug || "BRAND").toUpperCase();
  const cleanSku = (sku || "SKU-001").toUpperCase();
  const qty = Math.max(0, Math.floor(initialStockQty));
  return `MLAHFNA://SKU/${cleanSlug}/${cleanSku}?qty=${qty}`;
}

const BRAND_INVENTORY_STORAGE_KEY = "mlahfna_brand_inventory_v1";

export function loadBrandInventoryStock(): BrandInventoryRecord[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(BRAND_INVENTORY_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? (parsed as BrandInventoryRecord[]) : [];
  } catch {
    return [];
  }
}

export function registerBrandInventoryStock(record: BrandInventoryRecord): void {
  if (typeof window === "undefined") return;
  const existing = loadBrandInventoryStock();
  const updated = [
    ...existing.filter(
      (r) => !(r.brandSlug === record.brandSlug && r.sku === record.sku)
    ),
    record,
  ];
  window.localStorage.setItem(BRAND_INVENTORY_STORAGE_KEY, JSON.stringify(updated));
}

// =============================================================================
// Per-Brand Strategic Plans & Goals Persistence
// =============================================================================

export type BrandStrategicPlanStatus = "in_progress" | "scheduled" | "completed";

export interface BrandStrategicPlan {
  id: string;
  title: string;
  description: string;
  status: BrandStrategicPlanStatus;
  targetNote?: string;
  createdAt: string;
}

export const BRAND_PLAN_STATUS_META: Record<
  BrandStrategicPlanStatus,
  { labelAr: string; badgeCls: string }
> = {
  in_progress: {
    labelAr: "قيد التنفيذ",
    badgeCls: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
  },
  scheduled: {
    labelAr: "مجدولة",
    badgeCls: "bg-amber-500/15 text-amber-300 border-amber-500/30",
  },
  completed: {
    labelAr: "مكتملة",
    badgeCls: "bg-sky-500/15 text-sky-300 border-sky-500/30",
  },
};

const BRAND_PLANS_STORAGE_KEY = "mlahfna_brand_plans_v1";

function buildDefaultBrandPlans(brandSlug: string, brandName: string): BrandStrategicPlan[] {
  const clean = brandSlug.trim().toLowerCase();
  return [
    {
      id: `plan-${clean}-1`,
      title: "ضبط جودة التغليف وبطاقات الهدايا",
      description:
        "اعتماد بطاقات التغليف (85×55mm) ورموز الـ QR المرتبطة بصفحة الهبوط في جميع الشحنات الصادرة.",
      status: "in_progress",
      targetNote: "Q4 2026 • 100%",
      createdAt: "2026-11-01",
    },
    {
      id: `plan-${clean}-2`,
      title: "تقليص المرتجعات وتنسيق الموزعين",
      description:
        "مراجعة استباقية للطلبيات العالقة مع Ozon Express وتدخل فوري بإشراف وداد بلعيسوي قبل تجاوز 48h.",
      status: "scheduled",
      targetNote: "يومي • ≤ 12.0%",
      createdAt: "2026-11-05",
    },
    {
      id: `plan-${clean}-3`,
      title: "توثيق الملكية الفكرية وقنوات التواصل",
      description: `حفظ شهادات OMPIC وتحديث الروابط الرسمية السبع لـ ${brandName} لضمان تجربة عملاء موثوقة.`,
      status: "completed",
      targetNote: "OMPIC / RC • 7 / 7",
      createdAt: "2026-11-10",
    },
  ];
}

function readBrandPlansMap(): Record<string, BrandStrategicPlan[]> {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(BRAND_PLANS_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    return parsed && typeof parsed === "object"
      ? (parsed as Record<string, BrandStrategicPlan[]>)
      : {};
  } catch {
    return {};
  }
}

function writeBrandPlansMap(map: Record<string, BrandStrategicPlan[]>): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(BRAND_PLANS_STORAGE_KEY, JSON.stringify(map));
    window.dispatchEvent(new CustomEvent(BRANDS_UPDATED_EVENT));
  } catch {
    // Ignore storage quota errors
  }
}

export function getBrandStrategicPlans(
  brandSlug: string,
  brandName: string
): BrandStrategicPlan[] {
  const key = brandSlug.trim().toLowerCase();
  const map = readBrandPlansMap();
  if (Array.isArray(map[key])) {
    return map[key];
  }
  return buildDefaultBrandPlans(key, brandName);
}

export function addBrandStrategicPlan(
  brandSlug: string,
  brandName: string,
  plan: BrandStrategicPlan
): BrandStrategicPlan[] {
  const key = brandSlug.trim().toLowerCase();
  const map = readBrandPlansMap();
  const current = Array.isArray(map[key])
    ? map[key]
    : buildDefaultBrandPlans(key, brandName);
  const next = [plan, ...current];
  writeBrandPlansMap({ ...map, [key]: next });
  return next;
}

export function toggleBrandStrategicPlanStatus(
  brandSlug: string,
  brandName: string,
  planId: string
): BrandStrategicPlan[] {
  const key = brandSlug.trim().toLowerCase();
  const map = readBrandPlansMap();
  const current = Array.isArray(map[key])
    ? map[key]
    : buildDefaultBrandPlans(key, brandName);
  const order: BrandStrategicPlanStatus[] = [
    "in_progress",
    "completed",
    "scheduled",
  ];
  const next = current.map((p) => {
    if (p.id !== planId) return p;
    const nextIdx = (order.indexOf(p.status) + 1) % order.length;
    return { ...p, status: order[nextIdx] };
  });
  writeBrandPlansMap({ ...map, [key]: next });
  return next;
}

export function removeBrandStrategicPlan(
  brandSlug: string,
  brandName: string,
  planId: string
): BrandStrategicPlan[] {
  const key = brandSlug.trim().toLowerCase();
  const map = readBrandPlansMap();
  const current = Array.isArray(map[key])
    ? map[key]
    : buildDefaultBrandPlans(key, brandName);
  const next = current.filter((p) => p.id !== planId);
  writeBrandPlansMap({ ...map, [key]: next });
  return next;
}
