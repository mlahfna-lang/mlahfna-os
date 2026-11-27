import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  executeUsineScanTransition,
  UsineScanInputSchema,
  type UsineWorkOrder,
} from "@/features/usine/usine-engine";

const SEED_WORK_ORDERS: Record<string, UsineWorkOrder> = {
  "OF-2026-001": {
    ordreDeFabId: "OF-2026-001",
    brandCode: "MLAHFNA",
    outputSku: "MLH-MLF-SOI-0001",
    targetQty: 120,
    completedQty: 40,
    currentStage: "CUT",
    pieceRateMad: 18.5,
    bomLines: [
      {
        componentSku: "RAW-SOIE-450x150",
        nameAr: "رولو حرير ملحفة (4.50m × 1.50m)",
        nameFr: "Rouleau Soie Melhfa (4.50m × 1.50m)",
        unit: "METER",
        qtyPerOutputUnit: 4.5,
        dimensionsSpec: "4.50m × 1.50m",
        availableMaterialQty: 540,
        reorderThresholdQty: 120,
      },
    ],
    traceability360: [],
  },
  "OF-2026-002": {
    ordreDeFabId: "OF-2026-002",
    brandCode: "DOU",
    outputSku: "DOU-LED-PRO-0012",
    targetQty: 80,
    completedQty: 20,
    currentStage: "ASSEMBLY",
    pieceRateMad: 22.0,
    bomLines: [
      {
        componentSku: "RAW-DOU-DRIVER-24V",
        nameAr: "محول كهربائي LED 24V (DÔU)",
        nameFr: "Driver LED 24V (DÔU)",
        unit: "PIECE",
        qtyPerOutputUnit: 1,
        availableMaterialQty: 95,
        reorderThresholdQty: 30,
      },
    ],
    traceability360: [],
  },
};

export async function POST(request: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      );
    }

    const body: unknown = await request.json();
    const parsed = UsineScanInputSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          error: parsed.error.issues[0]?.message ?? "Invalid Usine scan payload",
        },
        { status: 400 }
      );
    }

    const order =
      SEED_WORK_ORDERS[parsed.data.ordreDeFabId] ?? SEED_WORK_ORDERS["OF-2026-001"];

    const transition = executeUsineScanTransition(order, parsed.data);
    if (!transition.success || !transition.updatedOrder) {
      return NextResponse.json(
        { success: false, error: transition.error ?? "Stage transition rejected" },
        { status: 422 }
      );
    }

    await prisma.auditLog.create({
      data: {
        userId: session.user.id,
        action: `USINE_SCAN_${parsed.data.targetStage}`,
        entity: "OrdreDeFab",
        entityId: parsed.data.ordreDeFabId,
        details: {
          qtyProcessed: parsed.data.qtyProcessed,
          defectCode: parsed.data.defectCode,
          sourcingAlertsCount: transition.sourcingAlerts.length,
        },
      },
    });

    return NextResponse.json({
      success: true,
      data: {
        updatedOrder: transition.updatedOrder,
        sourcingAlerts: transition.sourcingAlerts,
      },
    });
  } catch {
    return NextResponse.json(
      { success: false, error: "Internal Usine scan error" },
      { status: 500 }
    );
  }
}
