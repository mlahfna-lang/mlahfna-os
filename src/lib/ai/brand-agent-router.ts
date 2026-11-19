import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getOzonParcelInfo } from "@/lib/ozon/client";
import {
  BRAND_AGENT_REGISTRY,
  LEAD_CAPTURE_FIELDS,
  type BrandAgentProfile,
  type BrandKey,
  type BrandRouterResponse,
  type SocialChannel,
} from "./brand-agent-registry";

export type {
  BrandAgentProfile,
  BrandKey,
  BrandRouterResponse,
  SocialChannel,
};
export { BRAND_AGENT_REGISTRY };

export function buildBrandAgentSystemPrompt(brand: BrandKey): string {
  const profile = BRAND_AGENT_REGISTRY[brand];
  return [
    `You are the elite Multi-Brand AI Sales & Customer Support Agent for "Mlahfna Holding OS" operating under Mohamed El Gouz.`,
    `Active Isolated Brand: ${profile.brand} (${profile.agentName}). NEVER mix products or prices from other brands.`,
    `Tone: Warm, polite, persuasive Moroccan Darija (${profile.persona.dialect}) with appropriate emojis (✨, 🚚, 📦).`,
    `Catalog & Pricing: ${profile.persona.pricingSummary}.`,
    `Shipping Policy: ${profile.persona.shippingPolicy}.`,
    `Lead Capture: Once the customer selects a product, collect all 6 fields in this order: 1. Full Name (الاسم الكامل), 2. Active Phone (رقم الهاتف), 3. City (المدينة), 4. Exact Address & drop-off point (العنوان الدقيق وتحديد المكان فين بغى يشد الطلبية), 5. Preferred Delivery Date (النهار اللي بغى توصلو فيه الكوموند), 6. Preferred Delivery Time Slot (صباحاً، مساءً، أو توقيت محدد). Only confirm if every item is in stock. Then confirm the order summary with the client, notify وداد بلعيسوي - ${profile.persona.suiviSupervisor}, and push the order to the CRM via POST /api/ai-agent/orders.`,
  ].join("\n");
}

export const routerInputSchema = z.object({
  channel: z.enum([
    "WHATSAPP",
    "INSTAGRAM",
    "TIKTOK",
    "FACEBOOK",
    "MESSENGER",
    "SNAPCHAT",
    "X",
  ]),
  pageOrPhoneId: z.string().min(2),
  message: z.string().min(1),
  orderTrackingCode: z.string().optional(),
  isPublicComment: z.boolean().optional(),
});

export type BrandRouterInput = z.infer<typeof routerInputSchema>;

export function resolveBrandByPageOrPhone(pageOrPhoneId: string): BrandAgentProfile {
  const clean = pageOrPhoneId.trim().toLowerCase();
  const matched = Object.values(BRAND_AGENT_REGISTRY).find(
    (profile) =>
      profile.routes.whatsappNumber.toLowerCase() === clean ||
      profile.routes.instagramHandle.toLowerCase() === clean ||
      profile.routes.tiktokHandle.toLowerCase() === clean ||
      profile.routes.facebookPageId.toLowerCase() === clean ||
      profile.routes.messengerId?.toLowerCase() === clean ||
      profile.routes.snapchatHandle?.toLowerCase() === clean ||
      profile.routes.xHandle?.toLowerCase() === clean ||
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
    "باش نأكدوا الكوموند ديالك ونسجلوها فـ CRM، عطينا عفاك: 1) الاسم الكامل، 2) رقم الهاتف، 3) المدينة، 4) العنوان الدقيق والمكان فين بغيتي تشد الطلبية، 5) النهار اللي بغيتي توصل فيه الكوموند، 6) والوقت المناسب للتوصيل (صباحاً، مساءً، أو توقيت محدد) 📦🚚";

  // Construct warm Moroccan Darija reply strictly isolated to the resolved brand
  let replyText = "";
  if (ozonTracking) {
    replyText = `مرحباً بك فـ ${profile.brand} ✨ فحصنا الشحنة ديالك رقم ${ozonTracking.trackingNumber} عبر OzonExpress 🚚: الحالة الحالية هي "${ozonTracking.status}" (${ozonTracking.situation}). إلى عندك أي تغيير فالعنوان أو توقيت التوصيل نقدر نبلغو فوراً لـ وداد بلعيسوي (${profile.persona.suiviSupervisor}) 📦.`;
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
    leadCaptureChecklist: [...LEAD_CAPTURE_FIELDS],
    suiviNotificationTarget: `وداد بلعيسوي - ${profile.persona.suiviSupervisor}`,
    liveData: {
      rollsInStock,
      shippingPolicy: profile.persona.shippingPolicy,
      ...(ozonTracking ? { ozonTracking } : {}),
    },
  };
}
