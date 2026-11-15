import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  ensureWickedLogicSeedDataAction,
  processWhatsAppCLevelMessage,
} from "@/actions/wicked-logic.actions";

const WebhookPayloadSchema = z.object({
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
    webhook: "Mlahfna OS — WhatsApp C-Level Executive Bot",
    supportedCommands: ["مبيعات اليوم", "وافق على PO-123"],
  });
}

export async function POST(request: NextRequest) {
  try {
    await ensureWickedLogicSeedDataAction();

    const bodyUnknown: unknown = await request.json();
    const parsed = WebhookPayloadSchema.safeParse(bodyUnknown);

    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          error: "Invalid WhatsApp webhook payload",
        },
        { status: 400 }
      );
    }

    const senderPhone =
      parsed.data.from ?? parsed.data.From ?? "+212600000001";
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
