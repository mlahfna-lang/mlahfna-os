import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { checkRateLimit } from "@/lib/rate-limiter";
import {
  routeBrandAiMessage,
  resolveBrandByPageOrPhone,
} from "@/lib/ai/brand-agent-router";
import type { SocialChannel } from "@/lib/ai/brand-agent-registry";

/**
 * Universal Omnichannel Webhook Schema for Meta (WhatsApp, Messenger, Instagram),
 * TikTok, Snapchat, and X (Twitter) inbound payloads.
 */
const InboundWebhookSchema = z.object({
  channel: z
    .enum(["WHATSAPP", "INSTAGRAM", "TIKTOK", "FACEBOOK", "MESSENGER", "SNAPCHAT", "X"])
    .optional(),
  pageOrPhoneId: z.string().optional(),
  sender: z.string().optional(),
  message: z.string().optional(),
  isPublicComment: z.boolean().optional(),
  orderTrackingCode: z.string().optional(),

  // Meta Graph API specific structures
  entry: z
    .array(
      z.object({
        id: z.string().optional(),
        messaging: z
          .array(
            z.object({
              sender: z.object({ id: z.string() }).optional(),
              recipient: z.object({ id: z.string() }).optional(),
              message: z.object({ text: z.string().optional() }).optional(),
            })
          )
          .optional(),
        changes: z
          .array(
            z.object({
              value: z
                .object({
                  messages: z
                    .array(
                      z.object({
                        from: z.string().optional(),
                        text: z.object({ body: z.string().optional() }).optional(),
                      })
                    )
                    .optional(),
                  metadata: z
                    .object({
                      display_phone_number: z.string().optional(),
                      phone_number_id: z.string().optional(),
                    })
                    .optional(),
                })
                .optional(),
            })
          )
          .optional(),
      })
    )
    .optional(),

  // TikTok event wrapper
  event: z.string().optional(),
  data: z
    .object({
      conversation_id: z.string().optional(),
      content: z.string().optional(),
      sender_id: z.string().optional(),
    })
    .optional(),
});

/**
 * GET /api/webhooks/omnichannel
 * Hub verification challenge for Meta Graph APIs and health checks for all 7 channels.
 */
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const mode = searchParams.get("hub.mode");
  const token = searchParams.get("hub.verify_token");
  const challenge = searchParams.get("hub.challenge");

  const expectedToken = process.env.META_WEBHOOK_VERIFY_TOKEN ?? "mlahfna_omnichannel_secret_token";

  if (mode === "subscribe" && token === expectedToken) {
    return new NextResponse(challenge ?? "OK", { status: 200 });
  }

  return NextResponse.json({
    status: "READY",
    service: "Mlahfna Holding OS — Unified Omnichannel Webhook Gateway",
    supportedChannels: [
      "1. WHATSAPP",
      "2. INSTAGRAM",
      "3. TIKTOK",
      "4. FACEBOOK",
      "5. MESSENGER",
      "6. SNAPCHAT",
      "7. X",
    ],
    supervisor: "Widad Belaaissoui (وداد بلعيسوي)",
    slaTarget: "<1s Darija AI Autonomous Response",
  });
}

/**
 * POST /api/webhooks/omnichannel
 * Ingestion and sub-second Darija AI dispatch for customer queries across all 7 channels.
 */
export async function POST(req: NextRequest) {
  const startTime = Date.now();

  try {
    const clientIp =
      req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
      req.headers.get("x-real-ip") ??
      "omnichannel-webhook";

    const rateCheck = checkRateLimit({
      key: `webhook:omnichannel:${clientIp}`,
      limit: 100,
      windowMs: 60_000,
    });

    if (!rateCheck.allowed) {
      return NextResponse.json(
        { success: false, error: "Rate limit exceeded" },
        { status: 429, headers: { "Retry-After": String(rateCheck.retryAfterSeconds) } }
      );
    }

    const rawJson = (await req.json()) as unknown;
    const parsed = InboundWebhookSchema.safeParse(rawJson);

    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: "Invalid webhook payload structure", issues: parsed.error.issues },
        { status: 400 }
      );
    }

    const data = parsed.data;

    // Normalizing incoming message and channel
    let resolvedChannel: SocialChannel = data.channel ?? "WHATSAPP";
    let messageText = data.message ?? "";
    let senderId = data.sender ?? "unknown-sender";
    let pageOrPhoneId = data.pageOrPhoneId ?? "";

    // 1. Check Meta WhatsApp cloud messages
    const metaMessage = data.entry?.[0]?.changes?.[0]?.value?.messages?.[0];
    if (metaMessage) {
      resolvedChannel = "WHATSAPP";
      messageText = metaMessage.text?.body ?? "";
      senderId = metaMessage.from ?? senderId;
      pageOrPhoneId = data.entry?.[0]?.changes?.[0]?.value?.metadata?.display_phone_number ?? pageOrPhoneId;
    }

    // 2. Check Meta Messenger or Instagram Direct messages
    const messagingEntry = data.entry?.[0]?.messaging?.[0];
    if (messagingEntry) {
      messageText = messagingEntry.message?.text ?? "";
      senderId = messagingEntry.sender?.id ?? senderId;
      pageOrPhoneId = messagingEntry.recipient?.id ?? pageOrPhoneId;
      resolvedChannel = pageOrPhoneId.includes("ig") || senderId.includes("ig") ? "INSTAGRAM" : "MESSENGER";
    }

    // 3. Check TikTok webhook event
    if (data.data?.content) {
      resolvedChannel = "TIKTOK";
      messageText = data.data.content;
      senderId = data.data.sender_id ?? senderId;
    }

    if (!messageText.trim()) {
      return NextResponse.json({
        success: true,
        message: "Event received with no actionable text. Acknowledged.",
      });
    }

    // Resolve isolated brand context
    const brandProfile = resolveBrandByPageOrPhone(pageOrPhoneId || resolvedChannel);

    // Trigger AI response generation (<1s)
    const aiResponse = await routeBrandAiMessage({
      channel: resolvedChannel,
      pageOrPhoneId: pageOrPhoneId || brandProfile.routes.whatsappNumber,
      message: messageText,
      isPublicComment: data.isPublicComment,
      orderTrackingCode: data.orderTrackingCode,
    });

    const latencyMs = Date.now() - startTime;

    // Log telemetry into database
    try {
      await prisma.whatsAppWebhookLog.create({
        data: {
          senderPhone: senderId,
          incomingMessage: `[${resolvedChannel} / ${brandProfile.brand}] ${messageText}`,
          replyMessage: aiResponse.replyText,
          commandType: `OMNICHANNEL_${resolvedChannel}`,
        },
      });
    } catch {
      // Telemetry log failure shouldn't abort webhook response
    }

    return NextResponse.json({
      success: true,
      channel: resolvedChannel,
      brand: brandProfile.brand,
      agentName: brandProfile.agentName,
      senderId,
      replyText: aiResponse.replyText,
      commentAutoReply: aiResponse.commentAutoReply,
      dmFollowUp: aiResponse.dmFollowUp,
      leadCaptureChecklist: aiResponse.leadCaptureChecklist,
      suiviSupervisor: "Widad Belaaissoui (وداد بلعيسوي)",
      latencyMs,
    });
  } catch (error) {
    console.error("[POST /api/webhooks/omnichannel]:", error);
    return NextResponse.json(
      { success: false, error: "Internal omnichannel processing error" },
      { status: 500 }
    );
  }
}
