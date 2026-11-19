import { BRAND_AGENT_REGISTRY } from "@/lib/ai/brand-agent-registry";
import {
  BRANDS_UPDATED_EVENT,
  CORE_HOLDING_BRANDS,
  findBrandBySlug,
  type HoldingBrandRecord,
} from "@/lib/brands/holding-brands-store";

export type InsertCardFormat = "85x55mm" | "A6";

export type SocialChannelPlatform =
  | "whatsapp"
  | "instagram"
  | "tiktok"
  | "facebook"
  | "messenger"
  | "snapchat"
  | "x"
  | "website";

export type InquiryChannelPlatform = "whatsapp" | "instagram" | "messenger" | "general";

export interface BrandReferenceSpec {
  id: string;
  label: string;
  value: string;
}

export interface BrandLandingConfig {
  enabled: boolean;
  headline: string;
  bio: string;
  primaryPhone: string;
  whatsappNumber: string;
  careAndGuaranteeNote: string;
  referenceSpecs: BrandReferenceSpec[];
}

export interface BrandSocialChannel {
  id: string;
  platform: SocialChannelPlatform;
  label: string;
  handle: string;
  url: string;
  active: boolean;
  order: number;
  supportRole: string;
  availabilityNote: string;
}

export interface BrandInquiryPreset {
  id: string;
  topic: string;
  channelPlatform: InquiryChannelPlatform;
  prefilledTemplate: string;
  active: boolean;
}

export interface BrandLandingBundle {
  brandSlug: string;
  brandName: string;
  brandNameAr: string;
  logoDataUrl?: string;
  logoInitials: string;
  landingConfig: BrandLandingConfig;
  socialChannels: BrandSocialChannel[];
  inquiryPresets: BrandInquiryPreset[];
  insertCardFormat: InsertCardFormat;
  lastChannelSyncAt: string;
}

export interface OfflineBrandSnapshot {
  brand: {
    slug: string;
    name: string;
    nameAr: string;
    logoDataUrl?: string;
    logoInitials: string;
  };
  landingConfig: BrandLandingConfig;
  socialChannels: BrandSocialChannel[];
  inquiryPresets: BrandInquiryPreset[];
  savedAt: string;
}

const DEFAULT_SPECS_BY_SLUG: Record<string, BrandReferenceSpec[]> = {
  mlahfna: [
    { id: "spec-1", label: "الأبعاد القياسية", value: "4.50m × 1.50m" },
    { id: "spec-2", label: "الخامة", value: "قطن 100% / كريستال ثابت" },
    { id: "spec-3", label: "مدة التوصيل", value: "48h–72h (Ozon Express)" },
  ],
  muqam: [
    { id: "spec-1", label: "المقاسات", value: "1–5 (145–165 cm)" },
    { id: "spec-2", label: "الوزن المرجعي", value: "1.63 kg" },
    { id: "spec-3", label: "التوصيل", value: "مجاني لباب المنزل" },
  ],
  dou: [
    { id: "spec-1", label: "الجهد الكهربائي", value: "220V–240V" },
    { id: "spec-2", label: "الضمان الرسمي", value: "24 شهر" },
  ],
  "le-reem": [
    { id: "spec-1", label: "المقاسات المتوفرة", value: "S – XL" },
    { id: "spec-2", label: "التوصيل", value: "48h–72h (Ozon Express)" },
  ],
  sabr: [
    { id: "spec-1", label: "المقاسات المتوفرة", value: "M – XXL" },
    { id: "spec-2", label: "الخامة", value: "قطن عملي مريح" },
  ],
  arzi: [
    { id: "spec-1", label: "الأبعاد المرجعية", value: "40cm × 25cm × 15cm" },
    { id: "spec-2", label: "الصناعة", value: "خشب الأرز الأطلسي الأصلي" },
  ],
  cervid: [
    { id: "spec-1", label: "الأبعاد المرجعية", value: "42cm × 30cm × 10cm" },
    { id: "spec-2", label: "الخامة", value: "جلد طبيعي فاخر" },
  ],
};

const DEFAULT_CARE_BY_SLUG: Record<string, string> = {
  mlahfna:
    "ملاحف صحراوية أصلية بمقاس موحد 4.50m × 1.50m. يُنصح بالغسل بالماء البارد (30°C) والكي بدرجة متوسطة من الجهة الخلفية للحفاظ على ثبات الكريستال والألوان.",
  muqam:
    "سلهم وجلابة عصرية فاخرة بدون قب مع توصيل مجاني لباب المنزل. يُنصح بالتنظيف الجاف أو الغسل اليدوي اللطيف للحفاظ على جودة النسيج.",
  dou:
    "إنارة LED عالية الكفاءة وأسلاك كهربائية معتمدة 220V–240V مطابقة للمعايير المغربية مع ضمان استبدال رسمي.",
};

const LANDING_STORAGE_KEY = "mlahfna_brand_landing_v2";
const OFFLINE_SNAPSHOT_PREFIX = "mlahfna_offline_brand_";

export function buildDefaultLandingBundle(
  brand: HoldingBrandRecord
): BrandLandingBundle {
  const aiKey = brand.aiBrandKey;
  const aiProfile = aiKey ? BRAND_AGENT_REGISTRY[aiKey] : undefined;
  const whatsappNumber = aiProfile?.routes.whatsappNumber ?? "+212 600-000000";
  const waDigits = whatsappNumber.replace(/\D/g, "");
  const igHandle =
    aiProfile?.routes.instagramHandle ?? `@${brand.slug.replace(/-/g, "_")}.official`;
  const tkHandle =
    aiProfile?.routes.tiktokHandle ?? `@${brand.slug.replace(/-/g, "_")}`;
  const fbHandle = aiProfile?.routes.facebookPageId ?? `${brand.name} Official`;

  const socialChannels: BrandSocialChannel[] = [
    {
      id: "ch-wa",
      platform: "whatsapp",
      label: "واتساب (WhatsApp)",
      handle: whatsappNumber,
      url: `https://wa.me/${waDigits}`,
      active: true,
      order: 1,
      supportRole: "مبيعات وتأكيد الطلبيات",
      availabilityNote: "رد فوري < 1 دقيقة",
    },
    {
      id: "ch-ig",
      platform: "instagram",
      label: "إنستغرام (Instagram)",
      handle: igHandle,
      url: `https://instagram.com/${igHandle.replace(/^@/, "")}`,
      active: true,
      order: 2,
      supportRole: "استفسارات المنتجات والمقاسات",
      availabilityNote: "يومياً 09:00–22:00",
    },
    {
      id: "ch-tk",
      platform: "tiktok",
      label: "تيك توك (TikTok)",
      handle: tkHandle,
      url: `https://tiktok.com/@${tkHandle.replace(/^@/, "")}`,
      active: true,
      order: 3,
      supportRole: "عروض البث المباشر والباكات",
      availabilityNote: "تفاعل مستمر",
    },
    {
      id: "ch-fb",
      platform: "facebook",
      label: "فيسبوك (Facebook)",
      handle: fbHandle,
      url: `https://facebook.com/${fbHandle.replace(/\s+/g, "")}`,
      active: true,
      order: 4,
      supportRole: "متابعة التعليقات والصفحة",
      availabilityNote: "رد آلي + بشري",
    },
    {
      id: "ch-msg",
      platform: "messenger",
      label: "ميسنجر (Messenger)",
      handle: fbHandle,
      url: `https://m.me/${fbHandle.replace(/\s+/g, "")}`,
      active: true,
      order: 5,
      supportRole: "تتبع التوصيل (Suivi)",
      availabilityNote: "وداد بلعيسوي",
    },
    {
      id: "ch-snap",
      platform: "snapchat",
      label: "سناب شات (Snapchat)",
      handle: `@${brand.slug.replace(/-/g, "_")}.snap`,
      url: `https://snapchat.com/add/${brand.slug.replace(/-/g, "_")}`,
      active: true,
      order: 6,
      supportRole: "عروض القصص والسناب",
      availabilityNote: "تفاعل يومي",
    },
    {
      id: "ch-x",
      platform: "x",
      label: "X",
      handle: `@${brand.slug.replace(/-/g, "_")}_ma`,
      url: `https://x.com/${brand.slug.replace(/-/g, "_")}_ma`,
      active: true,
      order: 7,
      supportRole: "الرسائل المباشرة وخدمة العملاء",
      availabilityNote: "دعم مباشر",
    },
  ];

  const inquiryPresets: BrandInquiryPreset[] = [
    {
      id: "inq-sizing",
      topic: "معلومات المنتج والمقاسات",
      channelPlatform: "whatsapp",
      prefilledTemplate: `السلام عليكم، بغيت نستفسر على تفاصيل ومقاسات منتجات ${brand.nameAr} (${brand.name}).`,
      active: true,
    },
    {
      id: "inq-tracking",
      topic: "تتبع الطلبية عبر Ozon Express",
      channelPlatform: "whatsapp",
      prefilledTemplate: `السلام عليكم، بغيت نتبع الطلبية ديالي مع Ozon Express الخاصة بـ ${brand.nameAr}.`,
      active: true,
    },
    {
      id: "inq-aftersales",
      topic: "خدمة ما بعد البيع والاستبدال",
      channelPlatform: "whatsapp",
      prefilledTemplate: `مرحباً، عندي طلب بخصوص خدمة ما بعد البيع أو الاستبدال لمنتج ${brand.nameAr}.`,
      active: true,
    },
    {
      id: "inq-general",
      topic: "الدعم العام والاستفسارات",
      channelPlatform: "general",
      prefilledTemplate: `السلام عليكم فريق ${brand.nameAr}، محتاج مساعدة عامة من خدمة العملاء.`,
      active: true,
    },
  ];

  return {
    brandSlug: brand.slug,
    brandName: brand.name,
    brandNameAr: brand.nameAr,
    logoDataUrl: brand.logoDataUrl,
    logoInitials: brand.logoInitials,
    landingConfig: {
      enabled: true,
      headline: `مرحباً بكم في ${brand.nameAr} (${brand.name})`,
      bio: `${brand.taglineAr} — تواصل مباشر، ضمان الأصالة، وتتبع الطلبيات مع فريق خدمة العملاء.`,
      primaryPhone: whatsappNumber,
      whatsappNumber,
      careAndGuaranteeNote:
        DEFAULT_CARE_BY_SLUG[brand.slug.toLowerCase()] ??
        `${brand.taglineAr} — منتجات أصلية معتمدة من مجموعة ملاحفنا القابضة مع شحن مضمون عبر Ozon Express.`,
      referenceSpecs: DEFAULT_SPECS_BY_SLUG[brand.slug.toLowerCase()] ?? [
        { id: "spec-1", label: "المجال", value: brand.industry },
        { id: "spec-2", label: "التوصيل", value: "48h–72h (Ozon Express)" },
      ],
    },
    socialChannels,
    inquiryPresets,
    insertCardFormat: "85x55mm",
    lastChannelSyncAt: new Date().toISOString(),
  };
}

export function loadAllLandingBundles(): Record<string, BrandLandingBundle> {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(LANDING_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    return parsed && typeof parsed === "object"
      ? (parsed as Record<string, BrandLandingBundle>)
      : {};
  } catch {
    return {};
  }
}

export function getBrandLandingBundle(slug: string): BrandLandingBundle | null {
  const clean = slug.trim().toLowerCase();
  const saved = loadAllLandingBundles()[clean];
  const brand = findBrandBySlug(clean);
  if (saved) {
    const defaults = brand ? buildDefaultLandingBundle(brand) : null;
    const existingPlatforms = new Set(saved.socialChannels.map((c) => c.platform));
    const missingChannels =
      defaults?.socialChannels.filter((c) => !existingPlatforms.has(c.platform)) ?? [];
    return {
      ...saved,
      logoDataUrl: brand?.logoDataUrl ?? saved.logoDataUrl,
      socialChannels:
        missingChannels.length > 0
          ? [...saved.socialChannels, ...missingChannels]
          : saved.socialChannels,
    };
  }
  if (!brand) return null;
  return buildDefaultLandingBundle(brand);
}

export function getBrandLandingBundleByBrandKey(brandKey: string): BrandLandingBundle | null {
  const keyClean = brandKey.trim().toUpperCase();
  const core = CORE_HOLDING_BRANDS.find(
    (b) => b.aiBrandKey?.toUpperCase() === keyClean || b.slug.toUpperCase() === keyClean
  );
  if (core) {
    return getBrandLandingBundle(core.slug);
  }
  return getBrandLandingBundle(brandKey);
}

export function saveBrandLandingBundle(bundle: BrandLandingBundle): void {
  if (typeof window === "undefined") return;
  const all = loadAllLandingBundles();
  const key = bundle.brandSlug.toLowerCase();
  const nowIso = new Date().toISOString();
  const updated: BrandLandingBundle = {
    ...bundle,
    lastChannelSyncAt: nowIso,
  };
  all[key] = updated;
  window.localStorage.setItem(LANDING_STORAGE_KEY, JSON.stringify(all));
  saveOfflineBrandSnapshot(updated);
  window.dispatchEvent(new CustomEvent(BRANDS_UPDATED_EVENT));
}

export function saveOfflineBrandSnapshot(bundle: BrandLandingBundle): void {
  if (typeof window === "undefined") return;
  try {
    const snapshot: OfflineBrandSnapshot = {
      brand: {
        slug: bundle.brandSlug,
        name: bundle.brandName,
        nameAr: bundle.brandNameAr,
        logoDataUrl: bundle.logoDataUrl,
        logoInitials: bundle.logoInitials,
      },
      landingConfig: bundle.landingConfig,
      socialChannels: bundle.socialChannels,
      inquiryPresets: bundle.inquiryPresets,
      savedAt: new Date().toISOString(),
    };
    window.localStorage.setItem(
      `${OFFLINE_SNAPSHOT_PREFIX}${bundle.brandSlug.toLowerCase()}`,
      JSON.stringify(snapshot)
    );
  } catch {
    // Ignore storage quota errors
  }
}

export function loadOfflineBrandSnapshot(slug: string): OfflineBrandSnapshot | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(
      `${OFFLINE_SNAPSHOT_PREFIX}${slug.trim().toLowerCase()}`
    );
    if (!raw) return null;
    return JSON.parse(raw) as OfflineBrandSnapshot;
  } catch {
    return null;
  }
}

/** Build WhatsApp deep link embedding subtle QR/Brand source attribution + inquiry topic. */
export function buildAttributedInquiryWhatsAppUrl(
  bundle: Pick<BrandLandingBundle, "brandName" | "brandNameAr" | "landingConfig">,
  preset?: BrandInquiryPreset
): string {
  const digits = bundle.landingConfig.whatsappNumber.replace(/\D/g, "");
  const topic = preset?.topic ?? "الدعم العام";
  const baseBody =
    preset?.prefilledTemplate ??
    `السلام عليكم فريق ${bundle.brandNameAr} (${bundle.brandName})، بغيت نستفسر بخصوص الطلبية.`;
  const attribution = `[المصدر: بطاقة QR - براند ${bundle.brandName} | الموضوع: ${topic}]`;
  const message = `${baseBody}\n\n${attribution}`;
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

/** Generate valid vCard 3.0 (.vcf) payload for one-tap offline contact saving. */
export function buildBrandVCardPayload(
  bundle: Pick<
    BrandLandingBundle,
    "brandSlug" | "brandName" | "brandNameAr" | "landingConfig" | "socialChannels"
  >,
  landingUrl: string
): string {
  const waClean = bundle.landingConfig.whatsappNumber.replace(/[^\d+]/g, "");
  const primaryClean = bundle.landingConfig.primaryPhone.replace(/[^\d+]/g, "");
  const activeHandles = bundle.socialChannels
    .filter((c) => c.active)
    .map((c) => `${c.platform.toUpperCase()}: ${c.handle}`)
    .join(" | ");

  return [
    "BEGIN:VCARD",
    "VERSION:3.0",
    `FN:${bundle.brandName} (${bundle.brandNameAr})`,
    "ORG:MLAHFNA SARL AU",
    `TEL;TYPE=CELL,WHATSAPP:${waClean}`,
    `TEL;TYPE=WORK,VOICE:${primaryClean || waClean}`,
    `URL:${landingUrl}`,
    `NOTE:${bundle.landingConfig.careAndGuaranteeNote} | ${activeHandles}`,
    "END:VCARD",
  ].join("\r\n");
}

// =============================================================================
// Saved Packaging Cards, Gift Cards & Logos Vault (Per-Brand)
// =============================================================================

export type BrandPackagingDesignType =
  | "packaging_card"
  | "gift_card"
  | "logo_artwork";

export interface BrandPackagingDesignItem {
  id: string;
  title: string;
  type: BrandPackagingDesignType;
  notes?: string;
  fileName: string;
  fileSize: string;
  fileUrl: string;
  createdAt: string;
}

export const PACKAGING_DESIGN_TYPE_LABELS: Record<
  BrandPackagingDesignType,
  string
> = {
  packaging_card: "بطاقة تغليف",
  gift_card: "بطاقة هدية",
  logo_artwork: "شعار / تصميم",
};

const PACKAGING_DESIGNS_STORAGE_KEY = "mlahfna_brand_packaging_designs_v1";

function readPackagingDesignsMap(): Record<string, BrandPackagingDesignItem[]> {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(PACKAGING_DESIGNS_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, BrandPackagingDesignItem[]>;
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

function writePackagingDesignsMap(
  map: Record<string, BrandPackagingDesignItem[]>
): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(
      PACKAGING_DESIGNS_STORAGE_KEY,
      JSON.stringify(map)
    );
    window.dispatchEvent(new CustomEvent(BRANDS_UPDATED_EVENT));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export function getBrandPackagingDesigns(
  brandSlug: string
): BrandPackagingDesignItem[] {
  const key = brandSlug.trim().toLowerCase();
  const map = readPackagingDesignsMap();
  return Array.isArray(map[key]) ? map[key] : [];
}

export function addBrandPackagingDesign(
  brandSlug: string,
  item: BrandPackagingDesignItem
): BrandPackagingDesignItem[] {
  const key = brandSlug.trim().toLowerCase();
  const map = readPackagingDesignsMap();
  const existing = Array.isArray(map[key]) ? map[key] : [];
  const next = [item, ...existing];
  writePackagingDesignsMap({ ...map, [key]: next });
  return next;
}

export function removeBrandPackagingDesign(
  brandSlug: string,
  itemId: string
): BrandPackagingDesignItem[] {
  const key = brandSlug.trim().toLowerCase();
  const map = readPackagingDesignsMap();
  const existing = Array.isArray(map[key]) ? map[key] : [];
  const next = existing.filter((entry) => entry.id !== itemId);
  writePackagingDesignsMap({ ...map, [key]: next });
  return next;
}

