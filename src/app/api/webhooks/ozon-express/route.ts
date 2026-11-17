import { NextResponse } from "next/server";
import crypto from "crypto";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { mapOzonStatus } from "@/lib/ozon/status-mapper";

const ozonWebhookSchema = z.object({
  orderId: z.string().min(1),
  orderStatus: z.string().min(1),
  situation: z.string().optional(),
  note: z.string().optional(),
});

function verifyWebhookSecret(req: Request): boolean {
  const configuredSecret = process.env.OZON_WEBHOOK_SECRET;
  if (!configuredSecret) {
    // Allow local Ngrok / development testing when secret is not configured
    return true;
  }

  const headerSecret =
    req.headers.get("x-ozon-secret") ||
    req.headers.get("x-webhook-secret") ||
    "";

  if (!headerSecret) return false;

  const expectedBuf = Buffer.from(configuredSecret);
  const actualBuf = Buffer.from(headerSecret);
  if (expectedBuf.length !== actualBuf.length) return false;
  return crypto.timingSafeEqual(expectedBuf, actualBuf);
}

export async function GET() {
  return NextResponse.json({
    success: true,
    service: "Mlahfna Holding OS — Ozon Express Webhook Listener",
    endpoint: "/api/webhooks/ozon-express",
    status: "READY",
  });
}

export async function POST(req: Request) {
  try {
    if (!verifyWebhookSecret(req)) {
      return NextResponse.json(
        { success: false, error: "Unauthorized webhook signature" },
        { status: 401 }
      );
    }

    const rawBody = await req.json();
    const parsed = ozonWebhookSchema.safeParse(rawBody);

    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          error: "Invalid Ozon Express webhook payload",
          issues: parsed.error.issues,
        },
        { status: 400 }
      );
    }

    const { orderId, orderStatus, situation, note } = parsed.data;
    const mapped = mapOzonStatus(orderStatus);

    // Attempt to locate and update the order in PostgreSQL
    let updatedOrderNumber: string | null = null;
    try {
      const existingOrder = await prisma.order.findFirst({
        where: {
          OR: [
            { carrierTrackingRef: orderId },
            { orderNumber: orderId },
            { trackingCode: orderId },
          ],
        },
        select: {
          id: true,
          orderNumber: true,
          customerId: true,
        },
      });

      if (existingOrder) {
        await prisma.$transaction(async (tx) => {
          await tx.order.update({
            where: { id: existingOrder.id },
            data: {
              status: mapped.internalStatus,
              ...(mapped.paymentStatus ? { paymentStatus: mapped.paymentStatus } : {}),
              ...(mapped.internalStatus === "LIVRE" ? { deliveredAt: new Date() } : {}),
            },
          });

          if (mapped.isNegativeOutcome) {
            await tx.customer.update({
              where: { id: existingOrder.customerId },
              data: {
                returnedCount: { increment: 1 },
              },
            });
          }
        });
        updatedOrderNumber = existingOrder.orderNumber;
      }
    } catch (dbErr) {
      // Log safely without breaking 200 OK acknowledgement to Ozon servers
      console.error("[Ozon Webhook DB Sync Warning]:", dbErr);
    }

    // Always return 200 OK to prevent duplicate webhook triggers from Ozon Express
    return NextResponse.json(
      {
        success: true,
        acknowledged: true,
        orderId,
        updatedOrderNumber,
        mappedStatus: mapped,
        situation: situation || mapped.labelFr,
        note: note || null,
        processedAt: new Date().toISOString(),
      },
      { status: 200 }
    );
  } catch {
    return NextResponse.json(
      { success: false, error: "Malformed JSON payload" },
      { status: 400 }
    );
  }
}
