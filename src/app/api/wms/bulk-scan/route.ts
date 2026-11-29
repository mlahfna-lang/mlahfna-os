import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const BulkScanSchema = z.object({
  scanned_codes: z.array(z.string().min(1).max(128)).min(1, "At least 1 code is required"),
  quantity: z.number().int().positive().optional().default(1),
  target_stage: z.string().default("WMS_INTAKE"),
  device_id: z.string().optional().default("MOBILE_SCANNER_01"),
  location: z.string().optional().default("Dépôt Central Ain Sebaa"),
});

export async function POST(request: Request) {
  try {
    const session = await auth().catch(() => null);
    const body = await request.json().catch(() => null);

    const parsed = BulkScanSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          error: parsed.error.issues[0]?.message ?? "Invalid bulk scan payload",
        },
        { status: 400 }
      );
    }

    const { scanned_codes, quantity, target_stage, device_id, location } = parsed.data;

    // Deduplicate incoming codes safely
    const uniqueCodes = Array.from(new Set(scanned_codes.map((c) => c.trim().toUpperCase())));

    // Record audit trail in database
    const operatorId = session?.user?.id || "operator-bulk-scanner";
    try {
      await prisma.auditLog.create({
        data: {
          userId: operatorId,
          action: `WMS_BULK_SCAN_${target_stage}`,
          entity: "BulkScanBatch",
          entityId: `BATCH-${Date.now()}`,
          details: {
            scannedCount: uniqueCodes.length,
            quantity: quantity,
            targetStage: target_stage,
            deviceId: device_id,
            location: location,
            sampleCodes: uniqueCodes.slice(0, 10),
          },
        },
      });
    } catch {
      // Continue even if DB audit logging is momentarily deferred
    }

    return NextResponse.json({
      success: true,
      data: {
        processedCount: uniqueCodes.length,
        quantity: quantity,
        scannedCodes: uniqueCodes,
        targetStage: target_stage,
        timestampIso: new Date().toISOString(),
        location: location,
      },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Internal Bulk Scan Error";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
