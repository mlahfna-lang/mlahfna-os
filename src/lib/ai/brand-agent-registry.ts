export type SocialChannel =
  | "WHATSAPP"
  | "INSTAGRAM"
  | "TIKTOK"
  | "FACEBOOK"
  | "MESSENGER"
  | "SNAPCHAT"
  | "X";

export type BrandKey =
  | "MLAHFNA"
  | "MUQAM"
  | "SABR"
  | "LE_REEM"
  | "ARZI"
  | "DOU"
  | "CERVID";

export interface BrandAgentProfile {
  brand: BrandKey;
  agentName: string;
  routes: {
    whatsappNumber: string;
    instagramHandle: string;
    tiktokHandle: string;
    facebookPageId: string;
    messengerId?: string;
    snapchatHandle?: string;
    xHandle?: string;
  };
  persona: {
    dialect: string;
    shippingPolicy: string;
    pricingSummary: string;
    suiviSupervisor: string;
  };
  catalogFocus: string[];
  defaultRollsAvailable: number;
}

export interface BrandCatalogItem {
  sku: string;
  name: string;
  retailPriceMAD: number;
  /** Applied when qty >= WHOLESALE_MIN_PIECES (merchant/tailor tier). */
  wholesalePriceMAD?: number;
}

/** Merchant/Tailor wholesale threshold (pieces). */
export const WHOLESALE_MIN_PIECES = 10;

/**
 * Orderable SKUs per brand. Only brands with confirmed prices are listed;
 * DÔU (LED lighting) has no published price list yet, so it is quote-only.
 */
export const BRAND_CATALOG_ITEMS: Partial<Record<BrandKey, BrandCatalogItem[]>> = {
  MLAHFNA: [
    { sku: "MLH-MHJ-450", name: "تركي المهجر (4.50م × 1.50م)", retailPriceMAD: 75, wholesalePriceMAD: 70 },
    { sku: "MLH-SQL-450", name: "تركي صقلي (4.50م × 1.50م)", retailPriceMAD: 75 },
    { sku: "MLH-TRK-3D", name: "تركي 3D (4.50م × 1.50م)", retailPriceMAD: 70, wholesalePriceMAD: 65 },
    { sku: "MLH-GHZ-50", name: "الغليظ Ghaz Ghlid (4.50م × 1.50م)", retailPriceMAD: 50 },
    { sku: "MLH-JQD-5PK", name: "Jacquard Sweater 5-Pack (L-XXL)", retailPriceMAD: 200 },
  ],
  MUQAM: [
    { sku: "MQM-SLH-550", name: "سلهم خليجي فاخر (بدون قبّ)", retailPriceMAD: 550 },
    { sku: "MQM-DJL-550", name: "جلابة عصرية فاخرة", retailPriceMAD: 550 },
  ],
};

/** Shipping fee per brand. MUQAM prices already include home delivery. */
export function getBrandShippingFeeMAD(brand: BrandKey): number {
  return brand === "MUQAM" ? 0 : 50;
}

/** The 6 order-finalization fields, in collection order. */
export const LEAD_CAPTURE_FIELDS = [
  "1. الاسم الكامل (Full Name)",
  "2. رقم الهاتف (Active Phone)",
  "3. المدينة (City)",
  "4. العنوان الدقيق ومكان الاستلام (Exact Address)",
  "5. نهار التوصيل المفضل (Preferred Delivery Date)",
  "6. الوقت المناسب للتوصيل (صباحاً / مساءً / توقيت محدد)",
] as const;

export const TIME_SLOTS = ["MATIN", "APRES_MIDI", "SOIR", "PRECIS"] as const;
export type DeliveryTimeSlot = (typeof TIME_SLOTS)[number];

export const TIME_SLOT_LABELS: Record<DeliveryTimeSlot, string> = {
  MATIN: "صباحاً (9h-12h)",
  APRES_MIDI: "بعد الزوال (14h-17h)",
  SOIR: "مساءً (17h-20h)",
  PRECIS: "توقيت محدد",
};

export interface AiOrderCaptureResult {
  orderNumber: string;
  trackingCode: string;
  brand: BrandKey;
  channel?: SocialChannel | "POS";
  customerName: string;
  phone: string;
  city: string;
  address: string;
  deliveryDate: string;
  timeSlotLabel: string;
  items: Array<{ sku: string; name: string; qty: number; unitPriceMAD: number }>;
  subtotalMAD: number;
  shippingFeeMAD: number;
  codAmountMAD: number;
  suiviAssignee: string;
  suiviAssigned: boolean;
  confirmationText: string;
}

export interface BrandRouterResponse {
  routedBrand: BrandKey;
  agentName: string;
  channel: SocialChannel;
  pageOrPhoneId: string;
  pillarsUsed: Array<"PERSONA" | "CATALOG" | "INVENTORY_CONTAINERS">;
  replyText: string;
  commentAutoReply?: string;
  dmFollowUp?: string;
  leadCaptureChecklist: string[];
  suiviNotificationTarget: string;
  liveData: {
    rollsInStock: number;
    shippingPolicy: string;
    ozonTracking?: {
      trackingNumber: string;
      status: string;
      situation: string;
    };
  };
}

export const BRAND_AGENT_REGISTRY: Record<BrandKey, BrandAgentProfile> = {
  MLAHFNA: {
    brand: "MLAHFNA",
    agentName: "Mlahfna Darija Sales & Support AI",
    routes: {
      whatsappNumber: "+212661001101",
      instagramHandle: "@mlahfna.official",
      facebookPageId: "fb-mlahfna-ma",
      tiktokHandle: "@mlahfna.shop",
    },
    persona: {
      dialect: "الدارجة المغربية الدافئة والمهنية",
      shippingPolicy:
        "التوصيل لجميع المدن المغربية عبر OzonExpress أو Digylog بـ 50 درهم فقط، خلال 48-72 ساعة مع إمكانية فحص الطرد قبل الأداء",
      pricingSummary:
        "تركي المهجر 75 DH (70 DH جملة)، تركي صقلي 75 DH، تركي 3D بـ 70 DH (65 DH جملة)، الغليظ 50 DH، وسويتر جاكار 5-Pack بـ 199-200 DH (L-XXL)",
      suiviSupervisor: "Widad Belaaissoui (مسؤولة المتابعة والتتبع)",
    },
    catalogFocus: [
      "تركي المهجر (4.50م × 1.50م • قطن 100% بكريستال ثابت) — 75 DH",
      "تركي صقلي (4.50م × 1.50م) — 75 DH",
      "تركي 3D (4.50م × 1.50م • طباعة ثلاثية الأبعاد) — 70 DH",
      "الغليظ Ghaz Ghlid (4.50م × 1.50م) — 50 DH",
      "Jacquard Sweater 5-Pack (مقاسات L-XXL) — 199-200 DH",
    ],
    defaultRollsAvailable: 148,
  },
  MUQAM: {
    brand: "MUQAM",
    agentName: "Muqam Luxury Selham & Djellaba AI",
    routes: {
      whatsappNumber: "+212661001102",
      instagramHandle: "@muqam.royal",
      facebookPageId: "fb-muqam-ma",
      tiktokHandle: "@muqam.couture",
    },
    persona: {
      dialect: "الدارجة المغربية الراقية والمهنية",
      shippingPolicy: "التوصيل للمنزل مجاني ومدمج في السعر عبر OzonExpress وDigylog",
      pricingSummary: "السلهم الخليجي الفاخر والجلابة العصرية (بدون قبّ) بـ 550 DH شاملة التوصيل",
      suiviSupervisor: "Widad Belaaissoui (مسؤولة المتابعة والتتبع)",
    },
    catalogFocus: [
      "سلهم خليجي فاخر بدون قبّ — 550 DH (شامل التوصيل)",
      "جلابة عصرية فاخرة — 550 DH (شامل التوصيل)",
    ],
    defaultRollsAvailable: 64,
  },
  DOU: {
    brand: "DOU",
    agentName: "DÔU LED Lighting & Electrical AI",
    routes: {
      whatsappNumber: "+212661001103",
      instagramHandle: "@dou.lighting",
      facebookPageId: "fb-dou-ma",
      tiktokHandle: "@dou.led",
    },
    persona: {
      dialect: "دارجة مغربية تقنية وواضحة",
      shippingPolicy: "التوصيل لجميع المدن المغربية مع ضمان الجودة والمطابقة التقنية",
      pricingSummary: "إنارة LED منزلية وتجارية عالية الكفاءة + كابلات كهربائية مع الضمان",
      suiviSupervisor: "Widad Belaaissoui (مسؤولة المتابعة والتتبع)",
    },
    catalogFocus: [
      "إنارة LED منزلية عالية الكفاءة (220V-240V • ضمان سنتين)",
      "كابلات وتجهيزات كهربائية معتمدة للمنازل والمحلات",
    ],
    defaultRollsAvailable: 82,
  },
  SABR: {
    brand: "SABR",
    agentName: "Sabr Textiles AI",
    routes: {
      whatsappNumber: "+212661001104",
      instagramHandle: "@sabr.textile",
      facebookPageId: "fb-sabr-ma",
      tiktokHandle: "@sabr.ma",
    },
    persona: {
      dialect: "الدارجة المغربية الدافئة",
      shippingPolicy: "50 DH ثابتة لجميع المدن المغربية",
      pricingSummary: "أثواب وفوال صبر اليومي ابتداءً من 50 DH",
      suiviSupervisor: "Widad Belaaissoui (مسؤولة المتابعة والتتبع)",
    },
    catalogFocus: ["فوال غدرة قطن 100%", "ملاحف صبر اليومية"],
    defaultRollsAvailable: 230,
  },
  LE_REEM: {
    brand: "LE_REEM",
    agentName: "Le Reem Boutique AI",
    routes: {
      whatsappNumber: "+212661001105",
      instagramHandle: "@lereem.boutique",
      facebookPageId: "fb-lereem-ma",
      tiktokHandle: "@lereem.style",
    },
    persona: {
      dialect: "دارجة مغربية راقية",
      shippingPolicy: "50 DH ثابتة عبر OzonExpress",
      pricingSummary: "تشكيلة Le Reem العصرية للمناسبات",
      suiviSupervisor: "Widad Belaaissoui (مسؤولة المتابعة والتتبع)",
    },
    catalogFocus: ["أطقم Le Reem الحصرية", "شالات حرير طبيعي"],
    defaultRollsAvailable: 54,
  },
  ARZI: {
    brand: "ARZI",
    agentName: "Arzi Home & Decor AI",
    routes: {
      whatsappNumber: "+212661001106",
      instagramHandle: "@arzi.decor",
      facebookPageId: "fb-arzi-ma",
      tiktokHandle: "@arzi.home",
    },
    persona: {
      dialect: "دارجة مغربية دافئة",
      shippingPolicy: "50 DH التوصيل الوطني",
      pricingSummary: "ديكور منزلي وإضاءة عصرية",
      suiviSupervisor: "Widad Belaaissoui (مسؤولة المتابعة والتتبع)",
    },
    catalogFocus: ["مصابيح ديكور مودرن", "منسوجات منزلية"],
    defaultRollsAvailable: 75,
  },
  CERVID: {
    brand: "CERVID",
    agentName: "Cervid Outerwear AI",
    routes: {
      whatsappNumber: "+212661001107",
      instagramHandle: "@cervid.ma",
      facebookPageId: "fb-cervid-ma",
      tiktokHandle: "@cervid.wear",
    },
    persona: {
      dialect: "دارجة مغربية شبابية",
      shippingPolicy: "50 DH التوصيل عبر Digylog وOzonExpress",
      pricingSummary: "سويترات وجاكيتات شتوية عالية الجودة",
      suiviSupervisor: "Widad Belaaissoui (مسؤولة المتابعة والتتبع)",
    },
    catalogFocus: ["Jacquard Sweaters", "جاكيتات شتوية Cervid"],
    defaultRollsAvailable: 91,
  },
};
