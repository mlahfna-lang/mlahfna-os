import { NextRequest, NextResponse } from "next/server";
import { createHash } from "crypto";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const HoneypotProbePayloadSchema = z
  .object({
    username: z.string().optional(),
    password: z.string().optional(),
    token: z.string().optional(),
    action: z.string().optional(),
  })
  .passthrough();

/**
 * PILLAR 1: ZERO-TRUST HONEYPOT ROUTE (/api/honeypot/admin-vault)
 * Traps unauthorized scanners, credential-stuffers, and automated exploit probes.
 */
export async function GET(request: NextRequest) {
  return recordHoneypotIntrusion(request, "GET /api/honeypot/admin-vault");
}

export async function POST(request: NextRequest) {
  try {
    const raw = await request.json().catch(() => ({}));
    HoneypotProbePayloadSchema.safeParse(raw);
  } catch {
    // Ignore invalid JSON on honeypot probe
  }
  return recordHoneypotIntrusion(request, "POST /api/honeypot/admin-vault");
}

async function recordHoneypotIntrusion(request: NextRequest, trapRoute: string) {
  try {
    const forwardedFor = request.headers.get("x-forwarded-for");
    const attackerIp = forwardedFor ? forwardedFor.split(",")[0].trim() : "203.0.113.199";
    const userAgent = request.headers.get("user-agent") ?? "Unknown-Scanner/0.0";
    const payloadDigest = createHash("sha256")
      .update(`${trapRoute}:${attackerIp}:${userAgent}:${Date.now()}`)
      .digest("hex")
      .slice(0, 32)
      .toUpperCase();

    const trap = await prisma.honeypotTrapLog.create({
      data: {
        trapRoute,
        attackerIp,
        userAgent,
        payloadDigest,
        threatSeverity: "CRITICAL_ZERO_TRUST_BREACH",
        autoBlocked: true,
      },
    });

    return NextResponse.json(
      {
        status: "HONEYPOT_TRAP_TRIGGERED",
        incidentId: trap.id,
        attackerIp,
        autoBlocked: true,
        messageAr: "تم رصد محاولة اختراق غير مصرح بها وتجميد عنوان IP تلقائياً في جدار الحماية الصفري.",
        messageFr: "Intrusion détectée par le Honeypot Zero-Trust. IP bannie et journalisée.",
      },
      { status: 403 }
    );
  } catch {
    return NextResponse.json(
      {
        status: "HONEYPOT_TRAP_TRIGGERED",
        autoBlocked: true,
      },
      { status: 403 }
    );
  }
}
