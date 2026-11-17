import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getOzonParcelInfo } from "@/lib/ozon/client";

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

export function buildBrandAgentSystemPrompt(brand: BrandKey): string {
  const profile = BRAND_AGENT_REGISTRY[brand];
  return [
    `You are the elite Multi-Brand AI Sales & Customer Support Agent for "Mlahfna Holding OS" operating under Mohamed El Gouz.`,
    `Active Isolated Brand: ${profile.brand} (${profile.agentName}). NEVER mix products or prices from other brands.`,
    `Tone: Warm, polite, persuasive Moroccan Darija (${profile.persona.dialect}) with appropriate emojis (✨, 🚚, 📦).`,
    `Catalog & Pricing: ${profile.persona.pricingSummary}.`,
    `Shipping Policy: ${profile.persona.shippingPolicy}.`,
    `Lead Capture: Always collect all 6 fields meticulously: 1. Full Name (الاسم الكامل), 2. City (المدينة), 3. Exact Address & drop-off point (العنوان الدقيق وتحديد المكان فين بغى يشد الطلبية), 4. Active Phone (رقم الهاتف), 5. Preferred Delivery Date (النهار اللي بغى توصلو فيه الكوموند), 6. Preferred Delivery Time Slot (الوقت المناسب للتوصيل: صباحاً، مساءً، أو توقيت محدد). Then confirm with the client, notify وداد بلساوي - ${profile.persona.suiviSupervisor}, and push to the CRM database.`,
  ].join("\n");
}

export const routerInputSchema = z.object({
  channel: z.enum(["WHATSAPP", "INSTAGRAM", "FACEBOOK", "TIKTOK"]),
  pageOrPhoneId: z.string().min(2),
  message: z.string().min(1),
  orderTrackingCode: z.string().optional(),
  isPublicComment: z.boolean().optional(),
});

export type BrandRouterInput = z.infer<typeof routerInputSchema>;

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

export function resolveBrandByPageOrPhone(pageOrPhoneId: string): BrandAgentProfile {
  const clean = pageOrPhoneId.trim().toLowerCase();
  const matched = Object.values(BRAND_AGENT_REGISTRY).find(
    (profile) =>
      profile.routes.whatsappNumber.toLowerCase() === clean ||
      profile.routes.instagramHandle.toLowerCase() === clean ||
      profile.routes.facebookPageId.toLowerCase() === clean ||
      profile.routes.tiktokHandle.toLowerCase() === clean ||
      profile.brand.toLowerCase() === clean
  );
  return matched ?? BRAND_AGENT_REGISTRY.MLAHFNA;
}

export async function routeBrandAiMessage(
  input: BrandRouterInput
): Promise<BrandRouterResponse> {
  const profile = resolveBrandByPageOrPhone(input.pageOrPhoneId);
  const msgLower = input.message.toLowerCase();

  let rollsInStock = profile.defaultRollsAvailable;
  try {
    const agg = await prisma.fifoBatch.aggregate({
      _sum: { remainingQty: true },
      where: { remainingQty: { gt: 0 } },
    });
    if (agg._sum.remainingQty && agg._sum.remainingQty > 0) {
      rollsInStock = agg._sum.remainingQty;
    }
  } catch {
    // Keep profile default when offline
  }

  const pillarsUsed: Array<"PERSONA" | "CATALOG" | "INVENTORY_CONTAINERS"> = ["PERSONA"];

  const trackingMatch =
    input.orderTrackingCode ||
    input.message.match(/(?:OZN-MLH-\d+|MLH-\d+|CMD-[\w-]+)/i)?.[0];

  let ozonTracking: BrandRouterResponse["liveData"]["ozonTracking"];

  if (
    trackingMatch ||
    msgLower.includes("تتبع") ||
    msgLower.includes("فين وصلت") ||
    msgLower.includes("ozon") ||
    msgLower.includes("suivi") ||
    msgLower.includes("لفات") ||
    msgLower.includes("rolls") ||
    msgLower.includes("stock")
  ) {
    pillarsUsed.push("INVENTORY_CONTAINERS");
    if (trackingMatch) {
      const info = await getOzonParcelInfo(trackingMatch);
      ozonTracking = {
        trackingNumber: info.trackingNumber,
        status: info.ozonStatus.labelFr,
        situation: info.situation,
      };
    }
  }

  if (
    msgLower.includes("ملحف") ||
    msgLower.includes("مهجر") ||
    msgLower.includes("صقلي") ||
    msgLower.includes("3d") ||
    msgLower.includes("غليظ") ||
    msgLower.includes("سويتر") ||
    msgLower.includes("جلاب") ||
    msgLower.includes("سلهم") ||
    msgLower.includes("سلهام") ||
    msgLower.includes("led") ||
    msgLower.includes("إنارة") ||
    msgLower.includes("سعر") ||
    msgLower.includes("ثمن") ||
    msgLower.includes("بشحال") ||
    msgLower.includes("prix")
  ) {
    pillarsUsed.push("CATALOG");
  }

  if (pillarsUsed.length === 1) {
    pillarsUsed.push("CATALOG", "INVENTORY_CONTAINERS");
  }

  const leadPromptDarija =
    "باش نأكدوا الكوموند ديالك ونسجلوها فـ CRM، عطينا عفاك: 1) الاسم الكامل، 2) المدينة، 3) العنوان الدقيق والمكان فين بغيتي تشد الطلبية، 4) رقم الهاتف، 5) النهار اللي بغيتي توصل فيه الكوموند، 6) والوقت المناسب للتوصيل (صباحاً، مساءً، أو توقيت محدد) 📦🚚";

  // Construct warm Moroccan Darija reply strictly isolated to the resolved brand
  let replyText = "";
  if (ozonTracking) {
    replyText = `مرحباً بك فـ ${profile.brand} ✨ فحصنا الشحنة ديالك رقم ${ozonTracking.trackingNumber} عبر OzonExpress 🚚: الحالة الحالية هي "${ozonTracking.status}" (${ozonTracking.situation}). إلى عندك أي تغيير فالعنوان أو توقيت التوصيل نقدر نبلغو فوراً لـ وداد بلساوي (${profile.persona.suiviSupervisor}) 📦.`;
  } else if (profile.brand === "MLAHFNA") {
    replyText = `مرحباً بك فـ ملاحفنا (MLAHFNA) ✨ ملاحفنا الصحراوية الأصلية بعبار 4.50م × 1.50م متوفرة حالياً فالمخزون (${rollsInStock} قطعة/لفة 📦): تركي المهجر بـ 75 DH (70 DH جملة)، تركي صقلي بـ 75 DH، تركي 3D بـ 70 DH (65 DH جملة)، الغليظ بـ 50 DH، وسويتر جاكار 5-Pack بـ 199-200 DH (L-XXL). التوصيل لجميع المدن بـ 50 DH خلال 48-72 ساعة مع الفحص 🚚. ${leadPromptDarija}`;
  } else if (profile.brand === "MUQAM") {
    replyText = `مرحباً بك فـ مقام (MUQAM) ✨ متوفر عندنا السلهم الخليجي الفاخر والجلابة العصرية (بدون قبّ) بـ 550 DH شاملة التوصيل حتى لباب الدار 🚚. ${leadPromptDarija}`;
  } else if (profile.brand === "DOU") {
    replyText = `مرحباً بك فـ دُو (DÔU) ✨ متوفرة عندنا إنارة LED عالية الكفاءة (220V-240V) والأسلاك الكهربائية المعتمدة للمنازل والمحلات مع ضمان الجودة 📦. ${leadPromptDarija}`;
  } else {
    replyText = `مرحباً بك فـ ${profile.brand} ✨ متوفر عندنا حالياً ${rollsInStock} قطعة جاهزة للشحن الفوري 📦 (${profile.catalogFocus.join(" • ")}). ${profile.persona.pricingSummary}. ${profile.persona.shippingPolicy} 🚚. ${leadPromptDarija}`;
  }

  const commentAutoReply = input.isPublicComment
    ? `مرحباً بك معنا ✨ صيفطنا ليك التفاصيل الكاملة والأثمنة فـ الخاص (DM) مع رابط واتساب الرسمي ديال ${profile.brand} 📩🚚`
    : undefined;

  const dmFollowUp = input.isPublicComment
    ? `${replyText}\n\n🔗 للتواصل المباشر عبر واتساب: https://wa.me/${profile.routes.whatsappNumber.replace(/\D/g, "")}`
    : undefined;

  return {
    routedBrand: profile.brand,
    agentName: profile.agentName,
    channel: input.channel,
    pageOrPhoneId: input.pageOrPhoneId,
    pillarsUsed,
    replyText,
    ...(commentAutoReply ? { commentAutoReply } : {}),
    ...(dmFollowUp ? { dmFollowUp } : {}),
    leadCaptureChecklist: [
      "1. الاسم الكامل (Full Name)",
      "2. المدينة (City)",
      "3. العنوان الدقيق ومكان الاستلام (Exact Address)",
      "4. رقم الهاتف (Active Phone)",
      "5. نهار التوصيل المفضل (Preferred Delivery Date)",
      "6. الوقت المناسب للتوصيل (صباحاً / مساءً / توقيت محدد)",
    ],
    suiviNotificationTarget: `وداد بلساوي - ${profile.persona.suiviSupervisor}`,
    liveData: {
      rollsInStock,
      shippingPolicy: profile.persona.shippingPolicy,
      ...(ozonTracking ? { ozonTracking } : {}),
    },
  };
}
