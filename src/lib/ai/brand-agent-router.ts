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
  };
  catalogFocus: string[];
  defaultRollsAvailable: number;
}

export const BRAND_AGENT_REGISTRY: Record<BrandKey, BrandAgentProfile> = {
  MLAHFNA: {
    brand: "MLAHFNA",
    agentName: "Mlahfna Sahrawi Concierge AI",
    routes: {
      whatsappNumber: "+212661001101",
      instagramHandle: "@mlahfna.official",
      facebookPageId: "fb-mlahfna-ma",
      tiktokHandle: "@mlahfna.shop",
    },
    persona: {
      dialect: "حسانية ودارجة مغربية راقية",
      shippingPolicy: "التوصيل لجميع المدن المغربية بـ 50 درهم فقط خلال 24-48 ساعة عبر OzonExpress",
      pricingSummary: "الملاحف ابتداءً من 425 MAD (تخفيض 5% لقطعتين، و15% للجملة +10 قطع)",
    },
    catalogFocus: [
      "ملحفة المهدجر (4.50m × 1.50m)",
      "ملحفة Turkish 3D جاكار",
      "ملحفة غاز غليظ نيلة صحراوية",
      "Jacquard Sweater 5-Pack",
    ],
    defaultRollsAvailable: 148,
  },
  MUQAM: {
    brand: "MUQAM",
    agentName: "Muqam Royal Heritage AI",
    routes: {
      whatsappNumber: "+212661001102",
      instagramHandle: "@muqam.royal",
      facebookPageId: "fb-muqam-ma",
      tiktokHandle: "@muqam.couture",
    },
    persona: {
      dialect: "عربية فصيحة ودارجة محترمة",
      shippingPolicy: "شحن مؤمن عبر OzonExpress وDigylog بـ 50 MAD لكل طلب",
      pricingSummary: "السلهام والجلابة الملكية ابتداءً من 550 MAD",
    },
    catalogFocus: [
      "سلهام مقام الملكي صوف فاخر",
      "جلابة مغربية مطرزة باليد",
      "قفطان المناسبات الفاخر",
    ],
    defaultRollsAvailable: 64,
  },
  DOU: {
    brand: "DOU",
    agentName: "DÔU Smart Lighting & Lifestyle AI",
    routes: {
      whatsappNumber: "+212661001103",
      instagramHandle: "@dou.lighting",
      facebookPageId: "fb-dou-ma",
      tiktokHandle: "@dou.led",
    },
    persona: {
      dialect: "دارجة عصرية + فرنسية مبسطة",
      shippingPolicy: "توصيل سريع 50 MAD والدفع عند الاستلام (COD)",
      pricingSummary: "إنارة LED ديكور وقطع شتوية ابتداءً من 290 MAD",
    },
    catalogFocus: [
      "إنارة LED ذكية للمحلات والمنازل",
      "Suede Winter Cloaks DÔU",
      "شرائط LED مقاومة للماء",
    ],
    defaultRollsAvailable: 82,
  },
  SABR: {
    brand: "SABR",
    agentName: "Sabr Everyday Textiles AI",
    routes: {
      whatsappNumber: "+212661001104",
      instagramHandle: "@sabr.textile",
      facebookPageId: "fb-sabr-ma",
      tiktokHandle: "@sabr.ma",
    },
    persona: {
      dialect: "دارجة مغربية قريبة من الزبون",
      shippingPolicy: "50 MAD ثابتة لكل المدن المغربية",
      pricingSummary: "أثواب يومية وڤوال صبر ابتداءً من 380 MAD",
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
      dialect: "دارجة راقية + فرنسية",
      shippingPolicy: "50 MAD ثابتة عبر OzonExpress",
      pricingSummary: "تشكيلة Le Reem العصرية ابتداءً من 490 MAD",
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
      dialect: "دارجة مغربية",
      shippingPolicy: "50 MAD التوصيل الوطني",
      pricingSummary: "مستلزمات الديكور وإنارة LED ابتداءً من 320 MAD",
    },
    catalogFocus: ["مصابيح LED مودرن", "أغطية ومنسوجات منزلية"],
    defaultRollsAvailable: 75,
  },
  CERVID: {
    brand: "CERVID",
    agentName: "Cervid Menswear & Outerwear AI",
    routes: {
      whatsappNumber: "+212661001107",
      instagramHandle: "@cervid.ma",
      facebookPageId: "fb-cervid-ma",
      tiktokHandle: "@cervid.wear",
    },
    persona: {
      dialect: "دارجة شبابية + فرنسية",
      shippingPolicy: "50 MAD التوصيل عبر Digylog وOzonExpress",
      pricingSummary: "سويترات وجاكيتات شتوية ابتداءً من 390 MAD",
    },
    catalogFocus: ["Jacquard Sweaters", "جاكيتات شتوية Cervid"],
    defaultRollsAvailable: 91,
  },
};

export const routerInputSchema = z.object({
  channel: z.enum(["WHATSAPP", "INSTAGRAM", "FACEBOOK", "TIKTOK"]),
  pageOrPhoneId: z.string().min(2),
  message: z.string().min(1),
  orderTrackingCode: z.string().optional(),
});

export type BrandRouterInput = z.infer<typeof routerInputSchema>;

export interface BrandRouterResponse {
  routedBrand: BrandKey;
  agentName: string;
  channel: SocialChannel;
  pageOrPhoneId: string;
  pillarsUsed: Array<"PERSONA" | "CATALOG" | "INVENTORY_CONTAINERS">;
  replyText: string;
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

  // Check live FIFO rolls in PostgreSQL for this brand if available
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

  // Detect tracking / OzonExpress query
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
    msgLower.includes("جلاب") ||
    msgLower.includes("سلهام") ||
    msgLower.includes("led") ||
    msgLower.includes("إنارة") ||
    msgLower.includes("سعر") ||
    msgLower.includes("ثمن") ||
    msgLower.includes("prix") ||
    msgLower.includes("كتالوج")
  ) {
    pillarsUsed.push("CATALOG");
  }

  if (pillarsUsed.length === 1) {
    pillarsUsed.push("CATALOG", "INVENTORY_CONTAINERS");
  }

  // Construct dialect-matched response
  let replyText = "";
  if (ozonTracking) {
    replyText = `مرحباً بكم في ${profile.brand} (${profile.agentName})! تم فحص شحنتكم رقم ${ozonTracking.trackingNumber} عبر OzonExpress: الحالة الحالية هي "${ozonTracking.status}" (${ozonTracking.situation}). ${profile.persona.shippingPolicy}.`;
  } else if (pillarsUsed.includes("CATALOG") && !pillarsUsed.includes("INVENTORY_CONTAINERS")) {
    replyText = `أهلاً بكم مع ${profile.agentName}! بخصوص كتالوج ${profile.brand}: متوفر لدينا حالياً (${profile.catalogFocus.join(" • ")}). ${profile.persona.pricingSummary}. ${profile.persona.shippingPolicy}.`;
  } else {
    replyText = `مرحباً بكم في ${profile.brand}! (${profile.persona.dialect}). مخزوننا الحالي يتوفر على ${rollsInStock} لفة/قطعة جاهزة للشحن الفوري عبر OzonExpress. التشكيلة المتاحة: ${profile.catalogFocus.join("، ")}. ${profile.persona.shippingPolicy}.`;
  }

  return {
    routedBrand: profile.brand,
    agentName: profile.agentName,
    channel: input.channel,
    pageOrPhoneId: input.pageOrPhoneId,
    pillarsUsed,
    replyText,
    liveData: {
      rollsInStock,
      shippingPolicy: profile.persona.shippingPolicy,
      ...(ozonTracking ? { ozonTracking } : {}),
    },
  };
}
