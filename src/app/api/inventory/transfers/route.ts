import { NextResponse } from "next/server";
import { z } from "zod";

const transferSchema = z.object({
  sourceWarehouseId: z.string().min(1),
  destinationWarehouseId: z.string().min(1),
  fabricSku: z.string().min(1),
  rollsCount: z.number().int().positive(),
  scannedBarcodes: z.array(z.string()).default([]),
});

export async function POST(req: Request) {
  try {
    const json = await req.json();
    const result = transferSchema.safeParse(json);

    if (!result.success) {
      return NextResponse.json(
        { success: false, error: "Validation failed", issues: result.error.issues },
        { status: 400 }
      );
    }

    const { sourceWarehouseId, destinationWarehouseId, fabricSku, rollsCount, scannedBarcodes } = result.data;

    if (sourceWarehouseId === destinationWarehouseId) {
      return NextResponse.json(
        { success: false, error: "Source and destination warehouses cannot be the same" },
        { status: 400 }
      );
    }

    const transferRecord = {
      id: `tr-${Date.now()}`,
      transferNumber: `TRF-2026-${Math.floor(1000 + Math.random() * 9000)}`,
      sourceWarehouseId,
      destinationWarehouseId,
      fabricSku,
      rollsCount,
      scannedBarcodes,
      status: "PENDING_ORIGIN_APPROVAL",
      initiatedAt: new Date().toISOString(),
    };

    return NextResponse.json({
      success: true,
      data: transferRecord,
      message: "Transfer initiated successfully. Awaiting origin supervisor approval.",
    });
  } catch {
    return NextResponse.json(
      { success: false, error: "Internal server error processing transfer" },
      { status: 500 }
    );
  }
}
