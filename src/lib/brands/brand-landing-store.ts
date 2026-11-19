import { BRAND_AGENT_REGISTRY } from "@/lib/ai/brand-agent-registry";
import {
  BRANDS_UPDATED_EVENT,
  findBrandBySlug,
  type HoldingBrandRecord,
} from "@/lib/brands/holding-brands-store";

export type InsertCardFormat = "85x55mm" | "A6";

export interface BrandLandingConfig {
  brandSlug: string;
  brandName: string;
  brandNameAr: string;
  logoDataUrl?: string;
  logoInitials: string;
  welcomeTitleAr: string;
  welcomeMessageAr: string;
  careTitleAr: string;
  careDetailsAr: string;
  authenticityBadgeAr: string;
  whatsappNumber: string;
  instagramHandle: string;
  tiktokHandle: string;
  facebookHandle: string;
  insertCardFormat: InsertCardFormat;
  updatedAt: string;
}

const DEFAULT_CARE_BY_SLUG: Record<string, { title: string; details: string }> = {
  mlahfna: {
    title: "مواصفات الأصالة والعناية بالملحفة",
    details:
      "ملاحف صحراوية أصلية بمقاس موحد 4.50m × 1.50m (قطن 100%). يُنصح بالغسل بالماء البارد (30°C) والكي بدرجة متوسطة من الجهة الخلفية للحفاظ على ثبات الكريستال والألوان.",
  },
  muqam: {
    title: "ضمان الأصالة والعناية بالسلهم والجلابة",
    details:
      "تفصيل عصري فاخر بدون قب مع توصيل مجاني لباب المنزل. يُنصح بالتنظيف الجاف (Dry Clean) أو الغسل اليدوي اللطيف للحفاظ على جودة النسيج.",
  },
  dou: {
    title: "ضمان الجودة والسلامة الكهربائية (220V-240V)",
    details:
      "إنارة LED عالية الكفاءة وأسلاك معتمدة مطابقة للمعايير المغربية. يشمل ضمان استبدال رسمي لمدة 24 شهراً ضد عيوب التصنيع.",
  },
};

const LANDING_STORAGE_KEY = "mlahfna_brand_landing_v1";
const OFFLINE_CACHE_PREFIX = "mlahfna_offline_landing_cache_";

export function buildDefaultLandingConfig(
  brand: HoldingBrandRecord
): BrandLandingConfig {
  const aiKey = brand.aiBrandKey;
  const aiProfile = aiKey ? BRAND_AGENT_REGISTRY[aiKey] : undefined;
  const carePreset = DEFAULT_CARE_BY_SLUG[brand.slug.toLowerCase()];

  return {
    brandSlug: brand.slug,
    brandName: brand.name,
    brandNameAr: brand.nameAr,
    logoDataUrl: brand.logoDataUrl,
    logoInitials: brand.logoInitials,
    welcomeTitleAr: `مرحباً بكم في ${brand.nameAr} (${brand.name})`,
    welcomeMessageAr:
      "شكراً لاختياركم منتجاتنا. يمكنكم التواصل معنا مباشرة عبر واتساب أو متابعة جديدنا عبر الحسابات الرسمية أسفله.",
    careTitleAr: carePreset?.title ?? `معلومات وضمان ${brand.nameAr}`,
    careDetailsAr:
      carePreset?.details ??
      `${brand.taglineAr} — منتجات أصلية معتمدة من مجموعة ملاحفنا القابضة مع خدمة التوصيل المضمون عبر Ozon Express.`,
    authenticityBadgeAr: "منتج أصلي 100% — مجموعة ملاحفنا القابضة",
    whatsappNumber: aiProfile?.routes.whatsappNumber ?? "+212 600-000000",
    instagramHandle:
      aiProfile?.routes.instagramHandle ?? `@${brand.slug.replace(/-/g, "_")}.official`,
    tiktokHandle:
      aiProfile?.routes.tiktokHandle ?? `@${brand.slug.replace(/-/g, "_")}`,
    facebookHandle:
      aiProfile?.routes.facebookPageId ?? `${brand.name} Official`,
    insertCardFormat: "85x55mm",
    updatedAt: new Date().toISOString(),
  };
}

export function loadAllLandingConfigs(): Record<string, BrandLandingConfig> {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(LANDING_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    return parsed && typeof parsed === "object"
      ? (parsed as Record<string, BrandLandingConfig>)
      : {};
  } catch {
    return {};
  }
}

export function getBrandLandingConfig(slug: string): BrandLandingConfig | null {
  const clean = slug.trim().toLowerCase();
  const saved = loadAllLandingConfigs()[clean];
  const brand = findBrandBySlug(clean);
  if (saved) {
    return {
      ...saved,
      logoDataUrl: brand?.logoDataUrl ?? saved.logoDataUrl,
    };
  }
  if (!brand) return null;
  return buildDefaultLandingConfig(brand);
}

export function saveBrandLandingConfig(config: BrandLandingConfig): void {
  if (typeof window === "undefined") return;
  const all = loadAllLandingConfigs();
  const key = config.brandSlug.toLowerCase();
  const updatedConfig: BrandLandingConfig = {
    ...config,
    updatedAt: new Date().toISOString(),
  };
  all[key] = updatedConfig;
  window.localStorage.setItem(LANDING_STORAGE_KEY, JSON.stringify(all));
  cacheOfflineLandingPayload(updatedConfig);
  window.dispatchEvent(new CustomEvent(BRANDS_UPDATED_EVENT));
}

export function cacheOfflineLandingPayload(config: BrandLandingConfig): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(
      `${OFFLINE_CACHE_PREFIX}${config.brandSlug.toLowerCase()}`,
      JSON.stringify(config)
    );
  } catch {
    // Ignore storage quota errors
  }
}

export function loadOfflineLandingPayload(slug: string): BrandLandingConfig | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(
      `${OFFLINE_CACHE_PREFIX}${slug.trim().toLowerCase()}`
    );
    if (!raw) return null;
    return JSON.parse(raw) as BrandLandingConfig;
  } catch {
    return null;
  }
}

/** Build a WhatsApp URL tagged with QR source attribution for Customer Service agents. */
export function buildAttributedWhatsAppUrl(
  config: BrandLandingConfig,
  sourceTag = "pkg_qr"
): string {
  const digits = config.whatsappNumber.replace(/\D/g, "");
  const refCode = `QR-${config.brandSlug.toUpperCase()}-${sourceTag.toUpperCase()}`;
  const text = `السلام عليكم، تواصلت معاكم انطلاقاً من QR التغليف الخاص بـ ${config.brandNameAr} (${config.brandName}) [Ref: ${refCode}]، بغيت مساعدة بخصوص الطلبية ✨`;
  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
}

/** Generate a valid vCard 3.0 (.vcf) payload for one-tap offline contact saving. */
export function buildBrandVCard(config: BrandLandingConfig): string {
  const cleanPhone = config.whatsappNumber.replace(/[^\d+]/g, "");
  return [
    "BEGIN:VCARD",
    "VERSION:3.0",
    `FN:${config.brandName} (${config.brandNameAr})`,
    `ORG:Mlahfna Holding OS — ${config.brandName}`,
    `TEL;TYPE=CELL,WHATSAPP:${cleanPhone}`,
    `NOTE:${config.careTitleAr}: ${config.careDetailsAr} | IG: ${config.instagramHandle} | TikTok: ${config.tiktokHandle}`,
    "END:VCARD",
  ].join("\r\n");
}
