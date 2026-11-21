import { createHmac, timingSafeEqual } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { checkRateLimit } from "@/lib/rate-limiter";
import { logTelemetry } from "@/lib/telemetry";
import { normalizeBrandCode } from "@/lib/security/brand-scope-guard";
import {
  maskMoroccanPhone,
  redactSensitivePayload,
} from "@/lib/security/pii-masker";

const WEBHOOK_SOURCE = "CATHEDIS";
const WEBHOOK_AUDIT_ACTION = "WEBHOOK_EVENT_PROCESSED";
const MAX_REPLAY_WINDOW_SECONDS = 300;
const MAX_IDEMPOTENCY_CACHE_SIZE = 5_000;

const processedIdempotencyCache = new Map<
  string,
  { eventId: string; status: string }
>();

function rememberIdempotencyKey(
  key: string,
  entry: { eventId: string; status: string }
): void {
  if (processedIdempotencyCache.size >= MAX_IDEMPOTENCY_CACHE_SIZE) {
    const oldestKey = processedIdempotencyCache.keys().next().value;
    if (oldestKey !== undefined) {
      processedIdempotencyCache.delete(oldestKey);
    }
  }
  processedIdempotencyCache.set(key, entry);
}

const CathedisStatusSchema = z.enum([
  "CREATED",
  "PICKED_UP",
  "AT_HUB",
  "OUT_FOR_DELIVERY",
  "DELIVERED",
  "RTO_INITIATED",
  "RETURNED",
  "COD_PAID",
]);

const CathedisWebhookPayloadSchema = z.object({
  eventId: z.string().min(1).max(128),
  parcelCode: z.string().min(3).max(64),
  orderRef: z.string().min(1).max(64),
  status: CathedisStatusSchema,
  codAmountMad: z.number().nonnegative().optional(),
  city: z.string().max(80).optional(),
  recipientPhone: z.string().max(32).optional(),
  deliveryAddress: z.string().max(255).optional(),
  companyId: z.string().min(1).optional(),
  brandCode: z.string().min(1).optional(),
  updatedAt: z.string().optional(),
});

function parseTimestampSeconds(rawHeader: string | null): number | null {
  if (!rawHeader) {
    return null;
  }
  const trimmed = rawHeader.trim();
  const numeric = Number(trimmed);
  if (Number.isFinite(numeric) && numeric > 0) {
    return numeric > 1_000_000_000_000 ? Math.floor(numeric / 1000) : Math.floor(numeric);
  }
  const parsedDate = Date.parse(trimmed);
  if (!Number.isNaN(parsedDate)) {
    return Math.floor(parsedDate / 1000);
  }
  return null;
}

function verifyHmacSha256TimingSafe(
  timestampHeader: string,
  rawBody: string,
  signatureHeader: string,
  secret: string
): boolean {
  const cleaned = signatureHeader.trim().replace(/^sha256=/i, "");
  if (!/^[a-fA-F0-9]{64}$/.test(cleaned)) {
    return false;
  }

  const expectedHex = createHmac("sha256", secret)
    .update(`${timestampHeader}.${rawBody}`, "utf8")
    .digest("hex");

  const providedBuf = Buffer.from(cleaned, "hex");
  const expectedBuf = Buffer.from(expectedHex, "hex");
  if (providedBuf.length !== expectedBuf.length) {
    return false;
  }

  return timingSafeEqual(providedBuf, expectedBuf);
}

function isPrismaUniqueConstraintError(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code?: unknown }).code === "P2002"
  );
}

export async function POST(request: NextRequest) {
  try {
    const clientIp =
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
    const rate = checkRateLimit({
      key: `webhook:cathedis:${clientIp}`,
      limit: 120,
      windowMs: 60_000,
    });
    if (!rate.allowed) {
      return NextResponse.json(
        { success: false, error: "Rate limit exceeded" },
        { status: 429 }
      );
    }

    const secret = process.env.CATHEDIS_WEBHOOK_SECRET;
    if (!secret) {
      logTelemetry(
        "ERROR",
        "webhook.cathedis.misconfigured",
        "CATHEDIS_WEBHOOK_SECRET is not configured"
      );
      return NextResponse.json(
        { success: false, error: "Webhook endpoint unavailable" },
        { status: 503 }
      );
    }

    const timestampHeader =
      request.headers.get("x-cathedis-timestamp") ??
      request.headers.get("x-webhook-timestamp");
    const timestampSeconds = parseTimestampSeconds(timestampHeader);
    const nowSeconds = Math.floor(Date.now() / 1000);

    if (
      timestampHeader === null ||
      timestampSeconds === null ||
      Math.abs(nowSeconds - timestampSeconds) >= MAX_REPLAY_WINDOW_SECONDS
    ) {
      logTelemetry(
        "SECURITY",
        "webhook.cathedis.replay_rejected",
        "Rejected Cathedis webhook outside 300s replay window",
        { clientIp }
      );
      return NextResponse.json(
        {
          success: false,
          error: "Webhook timestamp missing or expired (replay window exceeded)",
        },
        { status: 401 }
      );
    }

    const rawBody = await request.text();
    const signatureHeader =
      request.headers.get("x-cathedis-signature") ??
      request.headers.get("x-webhook-signature");

    if (
      !signatureHeader ||
      !verifyHmacSha256TimingSafe(timestampHeader, rawBody, signatureHeader, secret)
    ) {
      logTelemetry(
        "SECURITY",
        "webhook.cathedis.signature_invalid",
        "Rejected Cathedis webhook with invalid HMAC-SHA256 signature",
        { clientIp }
      );
      return NextResponse.json(
        { success: false, error: "Invalid webhook signature" },
        { status: 401 }
      );
    }

    let bodyUnknown: unknown;
    try {
      bodyUnknown = JSON.parse(rawBody);
    } catch {
      return NextResponse.json(
        { success: false, error: "Malformed JSON payload" },
        { status: 400 }
      );
    }

    const parsed = CathedisWebhookPayloadSchema.safeParse(bodyUnknown);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: "Invalid Cathedis webhook payload" },
        { status: 400 }
      );
    }

    const headerIdempotency = request.headers.get("x-idempotency-key")?.trim();
    const idempotencyKey = `${WEBHOOK_SOURCE}:${headerIdempotency || parsed.data.eventId}`;

    const cachedDuplicate = processedIdempotencyCache.get(idempotencyKey);
    if (cachedDuplicate) {
      return NextResponse.json(
        {
          success: true,
          duplicate: true,
          eventId: cachedDuplicate.eventId,
          status: cachedDuplicate.status,
        },
        { status: 200 }
      );
    }

    const existing = await prisma.auditLog.findFirst({
      where: {
        action: WEBHOOK_AUDIT_ACTION,
        entity: WEBHOOK_SOURCE,
        entityId: idempotencyKey,
      },
      select: {
        id: true,
      },
    });

    if (existing) {
      rememberIdempotencyKey(idempotencyKey, {
        eventId: existing.id,
        status: "PROCESSED",
      });
      return NextResponse.json(
        {
          success: true,
          duplicate: true,
          eventId: existing.id,
          status: "PROCESSED",
        },
        { status: 200 }
      );
    }

    let resolvedCompanyId: string | null = parsed.data.companyId ?? null;
    let resolvedBrandId: string | null = null;

    if (parsed.data.brandCode) {
      const normalizedBrand = normalizeBrandCode(parsed.data.brandCode);
      if (normalizedBrand) {
        const brand = await prisma.brand.findUnique({
          where: { code: normalizedBrand },
          select: { id: true, companyId: true },
        });
        if (brand) {
          resolvedBrandId = brand.id;
          resolvedCompanyId = resolvedCompanyId ?? brand.companyId;
        }
      }
    }

    const sanitizedPayload = redactSensitivePayload(parsed.data);

    try {
      const created = await prisma.auditLog.create({
        data: {
          action: WEBHOOK_AUDIT_ACTION,
          entity: WEBHOOK_SOURCE,
          entityId: idempotencyKey,
          ipAddress: clientIp,
          userAgent: request.headers.get("user-agent") ?? null,
          companyId: resolvedCompanyId,
          details: JSON.parse(
            JSON.stringify({
              source: WEBHOOK_SOURCE,
              eventType: `COD_${parsed.data.status}`,
              signatureValid: true,
              status: "PROCESSED",
              brandId: resolvedBrandId,
              payload: sanitizedPayload,
            })
          ) as Prisma.InputJsonValue,
        },
        select: {
          id: true,
          createdAt: true,
        },
      });

      rememberIdempotencyKey(idempotencyKey, {
        eventId: created.id,
        status: "PROCESSED",
      });

      logTelemetry(
        "INFO",
        "webhook.cathedis.processed",
        "Cathedis COD status webhook recorded",
        {
          webhookEventId: created.id,
          parcelCode: parsed.data.parcelCode,
          orderRef: parsed.data.orderRef,
          status: parsed.data.status,
          recipientPhoneMasked: parsed.data.recipientPhone
            ? maskMoroccanPhone(parsed.data.recipientPhone)
            : null,
        }
      );

      return NextResponse.json(
        {
          success: true,
          duplicate: false,
          eventId: created.id,
          status: "PROCESSED",
          parcelCode: parsed.data.parcelCode,
          codStatus: parsed.data.status,
        },
        { status: 200 }
      );
    } catch (createError: unknown) {
      if (isPrismaUniqueConstraintError(createError)) {
        return NextResponse.json(
          {
            success: true,
            duplicate: true,
            status: "PROCESSED",
          },
          { status: 200 }
        );
      }
      throw createError;
    }
  } catch {
    logTelemetry(
      "ERROR",
      "webhook.cathedis.error",
      "Unhandled exception in Cathedis webhook route"
    );
    return NextResponse.json(
      { success: false, error: "Internal Cathedis webhook processing error" },
      { status: 500 }
    );
  }
}
