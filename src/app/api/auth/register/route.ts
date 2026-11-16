import { NextResponse, type NextRequest } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { checkRateLimit } from "@/lib/rate-limiter";
import { logTelemetry } from "@/lib/telemetry";
import { RegistrationSchema } from "@/features/auth/schemas";

const noStoreHeaders = { "Cache-Control": "no-store" };

function registrationAccepted() {
  return NextResponse.json(
    {
      success: true,
      data: { message: "Request accepted. Continue to sign in." },
    },
    { status: 202, headers: noStoreHeaders }
  );
}

async function readBodyWithinLimit(
  request: NextRequest,
  maxBytes: number
): Promise<string | null> {
  const reader = request.body?.getReader();
  if (!reader) {
    return "";
  }

  const chunks: Uint8Array[] = [];
  let totalBytes = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) {
        break;
      }
      totalBytes += value.byteLength;
      if (totalBytes > maxBytes) {
        await reader.cancel();
        return null;
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }

  const body = new Uint8Array(totalBytes);
  let offset = 0;
  for (const chunk of chunks) {
    body.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return new TextDecoder().decode(body);
}

function isUniqueConstraintError(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === "P2002"
  );
}

export async function POST(request: NextRequest) {
  const forwardedFor = request.headers.get("x-forwarded-for");
  const clientIp =
    forwardedFor?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "unknown-ip";
  const rate = checkRateLimit({
    key: `auth:register:${clientIp}`,
    limit: 5,
    windowMs: 15 * 60_000,
  });

  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Too many registration attempts. Please try again later.", code: "RATE_LIMITED" },
      { status: 429, headers: noStoreHeaders }
    );
  }

  const contentLength = Number(request.headers.get("content-length") ?? 0);
  if (contentLength > 8_192) {
    return NextResponse.json(
      { error: "Request body is too large.", code: "PAYLOAD_TOO_LARGE" },
      { status: 413, headers: noStoreHeaders }
    );
  }

  if (!request.headers.get("content-type")?.includes("application/json")) {
    return NextResponse.json(
      { error: "Content-Type must be application/json.", code: "UNSUPPORTED_MEDIA_TYPE" },
      { status: 415, headers: noStoreHeaders }
    );
  }

  let payload: unknown;
  try {
    const body = await readBodyWithinLimit(request, 8_192);
    if (body === null) {
      return NextResponse.json(
        { error: "Request body is too large.", code: "PAYLOAD_TOO_LARGE" },
        { status: 413, headers: noStoreHeaders }
      );
    }
    payload = JSON.parse(body);
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON request body.", code: "INVALID_JSON" },
      { status: 400, headers: noStoreHeaders }
    );
  }

  const parsed = RegistrationSchema.safeParse(payload);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Registration details are invalid.", code: "VALIDATION_ERROR" },
      { status: 400, headers: noStoreHeaders }
    );
  }

  try {
    const passwordHash = await bcrypt.hash(parsed.data.password, 12);
    const existing = await prisma.user.findUnique({
      where: { email: parsed.data.email },
      select: { id: true },
    });
    if (existing) {
      return registrationAccepted();
    }

    const defaultRole = await prisma.role.upsert({
      where: { code: "USER" },
      update: { permissions: { set: [] } },
      create: {
        code: "USER",
        name: "User",
        description: "Default role for self-registered accounts",
      },
      select: { id: true },
    });

    await prisma.$transaction(async (transaction) => {
      const createdUser = await transaction.user.create({
        data: {
          email: parsed.data.email,
          name: parsed.data.name,
          passwordHash,
          roleId: defaultRole.id,
        },
        select: { id: true },
      });

      await transaction.auditLog.create({
        data: {
          action: "USER_REGISTERED",
          entity: "User",
          entityId: createdUser.id,
          userId: createdUser.id,
          details: { email: parsed.data.email, role: "USER" },
        },
        select: { id: true },
      });

    });

    return registrationAccepted();
  } catch (error) {
    if (isUniqueConstraintError(error)) {
      return registrationAccepted();
    }
    logTelemetry("ERROR", "auth.register", "Registration failed", {
      error: error instanceof Error ? error.message : "unknown",
    });
    return NextResponse.json(
      { error: "Registration is temporarily unavailable.", code: "INTERNAL_ERROR" },
      { status: 500, headers: noStoreHeaders }
    );
  }
}
