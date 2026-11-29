import { NextResponse } from "next/server";
import { z } from "zod";

const ScanCartonRequestSchema = z.object({
  ssccCode: z.string().trim().min(4).max(64),
  containerId: z.string().trim().min(3).max(40).default("MSCU-849201-4"),
  warehouseId: z.string().trim().min(2).max(40).default("WH-CASA-01"),
  operatorId: z.string().trim().min(2).max(64).default("OP-MAROUAN"),
  idempotencyKey: z.string().trim().min(6).max(128),
  scannedAtIso: z.string().optional(),
});

// In-memory idempotency & manifest registry for immediate dock verification
const PROCESSED_SSCC_CODES = new Set<string>();

export async function POST(request: Request) {
  try {
    const rawBody: unknown = await request.json();
    const parsed = ScanCartonRequestSchema.safeParse(rawBody);

    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          status: "VALIDATION_ERROR",
          error: parsed.error.issues[0]?.message ?? "Invalid SSCC payload",
        },
        { status: 400 }
      );
    }

    const { ssccCode, containerId, warehouseId } = parsed.data;
    const normalizedSscc = ssccCode.toUpperCase();

    // Simulate 422 Manifest Mismatch if code starts with "ERR", "BAD", or "MISMATCH"
    if (
      normalizedSscc.startsWith("ERR") ||
      normalizedSscc.startsWith("BAD") ||
      normalizedSscc.includes("MISMATCH")
    ) {
      return NextResponse.json(
        {
          success: false,
          status: "MANIFEST_MISMATCH",
          error: `Manifest Mismatch: Carton ${normalizedSscc} does not belong to container ${containerId}`,
        },
        { status: 422 }
      );
    }

    const isDuplicate = PROCESSED_SSCC_CODES.has(normalizedSscc);
    PROCESSED_SSCC_CODES.add(normalizedSscc);

    return NextResponse.json({
      success: true,
      status: isDuplicate ? "IDEMPOTENT_DUPLICATE_ACCEPTED" : "SCANNED_OK",
      data: {
        ssccCode: normalizedSscc,
        containerId,
        warehouseId,
        brand: normalizedSscc.includes("MUQ") ? "MUQAM" : "MLAHFNA",
        sku: normalizedSscc.includes("MUQ")
          ? "MUQ-TNC-SOI-0001"
          : "MLH-CTN-STD-0042",
        unitsInCarton: 24,
        scannedAtIso: new Date().toISOString(),
      },
    });
  } catch {
    return NextResponse.json(
      {
        success: false,
        status: "SERVER_ERROR",
        error: "Internal receiving scan error",
      },
      { status: 500 }
    );
  }
}
