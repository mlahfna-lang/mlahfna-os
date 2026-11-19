// SERVER-ONLY: imports Prisma. Never import this file from a "use client" component.
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import {
  BRAND_AGENT_REGISTRY,
  BRAND_CATALOG_ITEMS,
  TIME_SLOTS,
  TIME_SLOT_LABELS,
  WHOLESALE_MIN_PIECES,
  getBrandShippingFeeMAD,
  type AiOrderCaptureResult,
  type BrandKey,
} from "./brand-agent-registry";

const BRAND_KEYS = ["MLAHFNA", "MUQAM", "SABR", "LE_REEM", "ARZI", "DOU", "CERVID"] as const;
const CHANNELS = ["WHATSAPP", "INSTAGRAM", "TIKTOK", "FACEBOOK", "MESSENGER", "SNAPCHAT", "X", "POS"] as const;

/** The 6 mandatory order-finalization fields + selected items. */
export const aiOrderCaptureSchema = z
  .object({
    brand: z.enum(BRAND_KEYS),
    channel: z.enum(CHANNELS).optional().default("WHATSAPP"),
    fullName: z.string().trim().min(3, "الاسم الكامل مطلوب"),
    phone: z
      .string()
      .trim()
      .regex(/^(?:\+?212|0)?[5-7]\d{8}$/, "رقم الهاتف المغربي غير صالح (06/07/05...)"),
    city: z.string().trim().min(2, "المدينة مطلوبة"),
    address: z.string().trim().min(6, "العنوان الدقيق ومكان الاستلام مطلوب"),
    deliveryDate: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, "تاريخ التوصيل غير صالح (YYYY-MM-DD)"),
    timeSlot: z.enum(TIME_SLOTS),
    exactTime: z.string().trim().optional(),
    note: z.string().trim().max(500).optional(),
    items: z
      .array(
        z.object({
          sku: z.string().min(1),
          qty: z.number().int().positive().max(500),
        })
      )
      .min(1, "اختر منتجاً واحداً على الأقل"),
  })
  .refine((d) => d.timeSlot !== "PRECIS" || Boolean(d.exactTime), {
    message: "حدد التوقيت المضبوط للتوصيل",
    path: ["exactTime"],
  })
  .refine(
    (d) => {
      const day = new Date(`${d.deliveryDate}T00:00:00`);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      return day.getTime() >= today.getTime();
    },
    { message: "تاريخ التوصيل لا يمكن أن يكون في الماضي", path: ["deliveryDate"] }
  );

export type AiOrderCaptureInput = z.infer<typeof aiOrderCaptureSchema>;

export class OrderCaptureError extends Error {}

function normalizeMoroccanPhone(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  if (digits.startsWith("212")) return `+${digits}`;
  if (digits.startsWith("0")) return `+212${digits.slice(1)}`;
  return `+212${digits}`;
}

function randomDigits(length: number): string {
  let out = "";
  for (let i = 0; i < length; i++) out += Math.floor(Math.random() * 10).toString();
  return out;
}

/**
 * Validates stock, upserts the customer, creates an A_CONFIRMER order on the
 * WHATSAPP_AI channel, and assigns it to Widad Belaaissoui for suivi.
 */
export async function captureAiOrder(input: AiOrderCaptureInput): Promise<AiOrderCaptureResult> {
  const brand: BrandKey = input.brand;
  const catalog = BRAND_CATALOG_ITEMS[brand];
  if (!catalog || catalog.length === 0) {
    throw new OrderCaptureError(
      `البراند ${brand} ما عندوش لائحة أثمنة معتمدة فالنظام. خاص عرض ثمن (devis) من الفريق قبل تسجيل الطلبية.`
    );
  }

  // Resolve prices (wholesale tier when qty >= 10 and a wholesale price exists).
  const lines = input.items.map((item) => {
    const product = catalog.find((p) => p.sku === item.sku);
    if (!product) {
      throw new OrderCaptureError(`المنتج ${item.sku} ماشي من كتالوج ${brand}.`);
    }
    const unitPriceMAD =
      item.qty >= WHOLESALE_MIN_PIECES && product.wholesalePriceMAD
        ? product.wholesalePriceMAD
        : product.retailPriceMAD;
    return { sku: product.sku, name: product.name, qty: item.qty, unitPriceMAD };
  });

  const subtotalMAD = lines.reduce((sum, l) => sum + l.unitPriceMAD * l.qty, 0);
  const shippingFeeMAD = getBrandShippingFeeMAD(brand);
  const codAmountMAD = subtotalMAD + shippingFeeMAD;
  const phone = normalizeMoroccanPhone(input.phone);
  const timeSlotLabel =
    input.timeSlot === "PRECIS" && input.exactTime
      ? `${TIME_SLOT_LABELS.PRECIS}: ${input.exactTime}`
      : TIME_SLOT_LABELS[input.timeSlot];

  const result = await prisma.$transaction(async (tx) => {
    // 1) Real-time stock check: only confirm if every SKU is in stock.
    for (const line of lines) {
      const agg = await tx.fifoBatch.aggregate({
        _sum: { remainingQty: true },
        where: { sku: line.sku, remainingQty: { gt: 0 }, qcAbarVerified: true },
      });
      const available = agg._sum.remainingQty ?? 0;
      if (available < line.qty) {
        throw new OrderCaptureError(
          `السلعة ${line.name} ما متوفراش بالكمية المطلوبة (المتوفر: ${available}، المطلوب: ${line.qty}).`
        );
      }
    }

    // 2) Fulfilment location.
    const location = await tx.stockLocation.findFirst({
      where: { isActive: true },
      orderBy: [{ isPrimary: "desc" }, { createdAt: "asc" }],
      select: { id: true },
    });
    if (!location) {
      throw new OrderCaptureError("ما كاين حتى مستودع نشط فالنظام لتسجيل الطلبية.");
    }

    // 3) Upsert customer (phone is the identity key).
    const channelOrigin = input.channel ?? "WHATSAPP";
    const deliveryNote = `[قناة البيع: ${channelOrigin}] استلام: ${input.address} | نهار التوصيل: ${input.deliveryDate} | الوقت: ${timeSlotLabel}${input.note ? ` | ملاحظة: ${input.note}` : ""}`;
    const existing = await tx.customer.findFirst({
      where: { phone },
      select: { id: true, riskTier: true, preferredBrands: true },
    });

    if (existing?.riskTier === "BLACKLISTED") {
      throw new OrderCaptureError("هاد الرقم محظور (Blacklist) بسبب رفض متكرر للطلبيات.");
    }

    const customer = existing
      ? await tx.customer.update({
          where: { id: existing.id },
          data: {
            fullName: input.fullName,
            city: input.city,
            address: input.address,
            locationNotes: deliveryNote,
            preferredBrands: existing.preferredBrands.includes(brand)
              ? existing.preferredBrands
              : [...existing.preferredBrands, brand],
            totalOrders: { increment: 1 },
          },
          select: { id: true },
        })
      : await tx.customer.create({
          data: {
            fullName: input.fullName,
            phone,
            city: input.city,
            address: input.address,
            locationNotes: deliveryNote,
            preferredBrands: [brand],
            totalOrders: 1,
          },
          select: { id: true },
        });

    // 4) Assign suivi to Widad Belaaissoui when her user account exists.
    const widad = await tx.user.findFirst({
      where: {
        isActive: true,
        OR: [
          { name: { contains: "Widad", mode: "insensitive" } },
          { name: { contains: "وداد" } },
        ],
      },
      select: { id: true },
    });

    // 5) Create the order.
    const ymd = new Date().toISOString().slice(0, 10).replace(/-/g, "");
    const order = await tx.order.create({
      data: {
        orderNumber: `CMD-${ymd}-${randomDigits(4)}`,
        trackingCode: `MLH-${randomDigits(6)}`,
        brand,
        channel: channelOrigin === "POS" ? "POS_SHOP" : "WHATSAPP_AI",
        customerId: customer.id,
        stockLocationId: location.id,
        status: "A_CONFIRMER",
        paymentStatus: "NON_PAYE",
        subtotalMAD,
        codAmountMAD,
        shippingFeeMAD,
        carrier: "OZON_EXPRESS",
        etaDate: new Date(`${input.deliveryDate}T12:00:00`),
        suiviAgentId: widad?.id ?? null,
        items: {
          create: lines.map((l) => ({
            sku: l.sku,
            productName: l.name,
            qty: l.qty,
            unitPriceMAD: l.unitPriceMAD,
            unitCogsMAD: 0,
          })),
        },
      },
      select: { orderNumber: true, trackingCode: true },
    });

    return { order, suiviAssigned: Boolean(widad) };
  });

  const profile = BRAND_AGENT_REGISTRY[brand];
  const itemsText = lines.map((l) => `${l.qty} × ${l.name} (${l.unitPriceMAD} DH)`).join("، ");
  const shippingText = shippingFeeMAD > 0 ? `${shippingFeeMAD} DH توصيل` : "التوصيل مجاني";

  return {
    orderNumber: result.order.orderNumber,
    trackingCode: result.order.trackingCode,
    brand,
    channel: input.channel ?? "WHATSAPP",
    customerName: input.fullName,
    phone,
    city: input.city,
    address: input.address,
    deliveryDate: input.deliveryDate,
    timeSlotLabel,
    items: lines,
    subtotalMAD,
    shippingFeeMAD,
    codAmountMAD,
    suiviAssignee: profile.persona.suiviSupervisor,
    suiviAssigned: result.suiviAssigned,
    confirmationText:
      `تبارك الله عليك ${input.fullName} ✨ تسجلات الطلبية ديالك رقم ${result.order.orderNumber} عبر [${input.channel ?? "WHATSAPP"}] فـ ${brand}: ${itemsText}. ` +
      `المجموع: ${codAmountMAD} DH (${shippingText})، الأداء عند الاستلام 📦. ` +
      `التوصيل لـ ${input.city} - ${input.address}، نهار ${input.deliveryDate} ${timeSlotLabel} 🚚. ` +
      `وداد بلعيسوي غادي تتابع معاك الطلبية حتى توصلك. شكراً على ثقتك!`,
  };
}
