import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";

const CarrierWebhookPayloadSchema = z.object({
  orderId: z.string().trim().min(1),
  trackingNumber: z.string().trim().min(1),
  status: z.enum([
    "En Cours",
    "Ramassé",
    "Livré",
    "Retourné",
    "Refusé",
    "Reporté",
    "Injoignable",
    "Boite Vocal",
  ]),
  previousStatus: z.string().optional(),
  timestamp: z.string().optional(),
  reason: z.string().max(240).optional(),
});

export async function POST(
  request: Request,
  context: { params: Promise<{ carrierSlug: string }> }
) {
  try {
    const { carrierSlug } = await context.params;
    const rawBody = await request.text();
    const signature = request.headers.get("x-carrier-signature") ?? "";
    const configuredSecret = process.env.CARRIER_WEBHOOK_SECRET;

    if (configuredSecret && signature) {
      const expected = crypto
        .createHmac("sha256", configuredSecret)
        .update(rawBody)
        .digest("hex");
      const sigBuf = Buffer.from(signature);
      const expBuf = Buffer.from(expected);
      if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
        return NextResponse.json(
          { success: false, error: "Invalid HMAC signature" },
          { status: 401 }
        );
      }
    }

    let jsonBody: unknown;
    try {
      jsonBody = JSON.parse(rawBody);
    } catch {
      return NextResponse.json(
        { success: false, error: "Malformed JSON payload" },
        { status: 400 }
      );
    }

    const parsed = CarrierWebhookPayloadSchema.safeParse(jsonBody);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: "Invalid webhook payload schema" },
        { status: 422 }
      );
    }

    const { orderId, trackingNumber, status, previousStatus } = parsed.data;
    const statusChanged = !previousStatus || previousStatus !== status;
    const autoLivreTriggered = statusChanged && status === "Livré";

    return NextResponse.json({
      success: true,
      data: {
        carrierSlug,
        orderId,
        trackingNumber,
        status,
        statusChanged,
        autoLivreTriggered,
        deduplicationLockKey: `livre-lock:${carrierSlug}:${orderId}`,
        receivedAt: new Date().toISOString(),
      },
    });
  } catch {
    return NextResponse.json(
      { success: false, error: "Internal webhook processing error" },
      { status: 500 }
    );
  }
}
