import { NextResponse } from "next/server";
import { z } from "zod";

const createTransferSchema = z.object({
  sourceWarehouse: z.string().min(2),
  destinationBranch: z.enum(["Maarif - Casablanca", "Gueliz - Marrakech"]),
  branchManager: z.enum(["Youssef Fassi", "Salma Bennani"]),
  makerName: z.string().min(2),
  items: z.array(
    z.object({
      sku: z.string(),
      description: z.string(),
      quantityRolls: z.number().int().positive(),
      declaredValueMad: z.number().positive(),
    })
  ).min(1),
  notes: z.string().optional(),
});

export async function GET() {
  return NextResponse.json({
    success: true,
    data: {
      activeFleet: "Ningbo to Tanger-Med",
      containersCount: 14,
      totalInventoryValueMad: 24000000,
      customsStatus: "DUM Validated",
      partner: "Ayoub Ait Fkir Freight & Transit",
      terminal: "Tanger-Med Terminal 2",
    },
  });
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = createTransferSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: "Validation failed", details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const transferRef = `TRF-SAP-2025-${Math.floor(1000 + Math.random() * 9000)}`;

    return NextResponse.json({
      success: true,
      message: `Dual-approval transfer ${transferRef} registered as PENDING_CHECKER`,
      data: {
        transferRef,
        ...parsed.data,
        status: "PENDING_CHECKER",
        createdAt: new Date().toISOString(),
      },
    });
  } catch {
    return NextResponse.json(
      { success: false, error: "Failed to process transfer creation" },
      { status: 500 }
    );
  }
}
