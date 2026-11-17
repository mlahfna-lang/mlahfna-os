export type SocialChannel = "WHATSAPP" | "INSTAGRAM" | "FACEBOOK" | "TIKTOK";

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
    facebookPageId: string;
    tiktokHandle: string;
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
