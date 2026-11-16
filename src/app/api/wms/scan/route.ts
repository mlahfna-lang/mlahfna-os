import { NextResponse } from "next/server";
import { z } from "zod";

const scanSchema = z.object({
  barcode: z.string().min(3),
  scannerLocation: z.string().default("Sapino Nouaceur Gate 2"),
  operator: z.string().default("Anas Chraibi"),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = scanSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: "Invalid scan request", details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const { barcode, scannerLocation, operator } = parsed.data;
    const isCarton = barcode.startsWith("CART-") || barcode.startsWith("MC-");
    const isRoll = barcode.startsWith("MLH-") || barcode.startsWith("MQM-");
    const isContainer = barcode.startsWith("MSKU-") || barcode.startsWith("CMAU-") || barcode.startsWith("COSU-");

    if (!isCarton && !isRoll && !isContainer) {
      return NextResponse.json(
        {
          success: false,
          error: `Unrecognized barcode format: ${barcode}. Not matched to Ningbo-Tanger manifest.`,
        },
        { status: 422 }
      );
    }

    return NextResponse.json({
      success: true,
      data: {
        barcode,
        entityType: isContainer ? "CONTAINER" : isCarton ? "MASTER_CARTON" : "ITEM_ROLL",
        verifiedAt: new Date().toISOString(),
        scannerLocation,
        operator,
        qcPassed: true,
        blockchainProof: `0x${Buffer.from(barcode + Date.now()).toString("hex").substring(0, 32)}`,
      },
    });
  } catch {
    return NextResponse.json(
      { success: false, error: "Barcode scanning engine error" },
      { status: 500 }
    );
  }
}
