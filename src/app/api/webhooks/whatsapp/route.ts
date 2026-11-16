import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { checkRateLimit } from "@/lib/rate-limiter";
import {
  ensureWickedLogicSeedDataAction,
  processWhatsAppCLevelMessage,
} from "@/features/audit/actions";

// Combined schema: handles customer notification dispatches and executive bot commands
const WebhookPayloadSchema = z.object({
  // Customer Notification Dispatch fields (Part 3)
  phone: z.string().optional(),
  eventType: z.enum(["SHIPPED", "CONFIRMED", "DELIVERED", "OUT_FOR_DELIVERY", "CANCELLED"]).optional(),
  orderId: z.string().optional(),
  carrier: z.string().optional(),

  // C-Level Executive Webhook incoming fields
  from: z.string().optional(),
  From: z.string().optional(),
  message: z.string().optional(),
  Body: z.string().optional(),
  text: z.string().optional(),
  senderRole: z.string().optional(),
});

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const challenge = searchParams.get("hub.challenge");
  if (challenge) {
    return new NextResponse(challenge, { status: 200 });
  }

  return NextResponse.json({
    status: "ONLINE",
    webhook: "Mlahfna OS — WhatsApp Business Cloud Automation & Executive Bot",
    supportedEvents: ["SHIPPED", "CONFIRMED", "DELIVERED", "OUT_FOR_DELIVERY"],
    supportedCommands: ["مبيعات اليوم", "وافق على PO-123"],
  });
}

export async function POST(request: NextRequest) {
  try {
    const clientIp =
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
      request.headers.get("x-real-ip") ??
      "webhook-caller";

    const rateCheck = checkRateLimit({
      key: `webhook:whatsapp:${clientIp}`,
      limit: 30,
      windowMs: 60_000,
    });

    if (!rateCheck.allowed) {
      return NextResponse.json(
        {
          success: false,
          error: "Too many webhook requests. Rate limit exceeded.",
          retryAfterSeconds: rateCheck.retryAfterSeconds,
        },
        {
          status: 429,
          headers: { "Retry-After": String(rateCheck.retryAfterSeconds) },
        }
      );
    }

    await ensureWickedLogicSeedDataAction();

    const bodyUnknown: unknown = await request.json();
    const parsed = WebhookPayloadSchema.safeParse(bodyUnknown);

    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          error: "Invalid WhatsApp webhook payload",
          details: parsed.error.issues,
        },
        { status: 400 }
      );
    }

    const { phone, eventType, orderId, carrier } = parsed.data;

    // PART 3: Automated Customer Notification Dispatch (n8n Webhook Simulation)
    if (eventType) {
      const recipientPhone = phone || "+212600000000";
      const cleanOrderId = orderId || "123";
      const carrierName = carrier || "شركة التوصيل";

      let simulatedMessage = "";
      switch (eventType) {
        case "SHIPPED":
          simulatedMessage = `مرحباً، طلبك رقم #${cleanOrderId} خرج مع شركة التوصيل (${carrierName})، غادي يوصلك قريباً.`;
          break;
        case "OUT_FOR_DELIVERY":
          simulatedMessage = `مرحباً، الموزع في طريقه إليك اليوم لتسليم طلبك #${cleanOrderId}. المرجو إبقاء هاتفك مفتوحاً.`;
          break;
        case "DELIVERED":
          simulatedMessage = `شكراً لثقتكم في ملاحفنا! تم تسليم طلبك #${cleanOrderId} بنجاح. بصحتك وراحتك!`;
          break;
        case "CONFIRMED":
          simulatedMessage = `تم تأكيد طلبك رقم #${cleanOrderId} بنجاح. جاري تحضيره في مستودع سابينو.`;
          break;
        default:
          simulatedMessage = `مرحباً بك، تحديث بخصوص طلبك رقم #${cleanOrderId}.`;
      }

      // Log in Prisma WhatsAppWebhookLog
      try {
        await prisma.whatsAppWebhookLog.create({
          data: {
            senderPhone: recipientPhone,
            incomingMessage: `DISPATCH_EVENT: ${eventType} (Order #${cleanOrderId})`,
            replyMessage: simulatedMessage,
            commandType: `NOTIFICATION_${eventType}`,
          },
        });
      } catch {
        // Non-fatal if table not synced yet
      }

      return NextResponse.json({
        success: true,
        data: {
          phone: recipientPhone,
          eventType,
          orderId: cleanOrderId,
          carrier: carrierName,
          sentMessage: simulatedMessage,
          status: "DELIVERED_TO_META_QUEUE",
          wamid: `wamid.HBgL${recipientPhone.replace(/[^0-9]/g, "")}FS${Date.now()}`,
          dispatchedAt: new Date().toISOString(),
        },
      });
    }

    // Default: C-Level Executive Message processing
    const senderPhone = parsed.data.from ?? parsed.data.From ?? "+212600000001";
    const incomingText =
      parsed.data.message ?? parsed.data.Body ?? parsed.data.text ?? "";
    const senderRole = parsed.data.senderRole ?? "SUPER_ADMIN";

    if (senderRole !== "SUPER_ADMIN") {
      return NextResponse.json(
        {
          success: false,
          error: "غير مصرح: هذا البوت مخصص للقيادة العليا (SUPER_ADMIN) فقط.",
        },
        { status: 403 }
      );
    }

    const result = await processWhatsAppCLevelMessage({
      from: senderPhone,
      message: incomingText,
      senderRole,
    });

    if (!result.success) {
      return NextResponse.json(
        {
          success: false,
          error: result.error,
        },
        { status: 422 }
      );
    }

    return NextResponse.json({
      success: true,
      reply: result.data.reply,
      intent: result.data.intent,
      poNumber: result.data.poNumber ?? null,
      todayTotalMad: result.data.todayTotalMad ?? null,
    });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error
            ? error.message
            : "Internal WhatsApp Webhook Error",
      },
      { status: 500 }
    );
  }
}
