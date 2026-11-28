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
    brandCode: "MUQAM",
    outputSku: "MUQ-TNC-SOI-0001",
    targetQty: 120,
    completedQty: 40,
    currentStage: "CUT",
    pieceRateMad: 18.5,
    bomLines: [
      {
        componentSku: "RAW-CREPE-185GSM",
        nameAr: "قماش كريب حريري (Length: Meters • 185 GSM • Sizes: S, M, L, XL)",
        nameFr: "Crêpe de Soie (Length: Meters • 185 GSM • Sizes: S, M, L, XL)",
        unit: "METER",
        qtyPerOutputUnit: 2.5,
        dimensionsSpec: "Sizes: S, M, L, XL • 185 GSM",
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
    const body: unknown = await request.json();
    const isTabletMode = Boolean((body as any)?.tabletMode || (body as any)?.lot_qr_code);

    if (!session?.user?.id && !isTabletMode) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      );
    }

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

    const operatorUserId = session?.user?.id || parsed.data.worker_id || "worker-tablet-01";
    try {
      await prisma.auditLog.create({
        data: {
          userId: operatorUserId,
          action: `USINE_SCAN_${parsed.data.targetStage}_${parsed.data.action}`,
          entity: "OrdreDeFab",
          entityId: parsed.data.ordreDeFabId,
          details: {
            qtyProcessed: parsed.data.qtyProcessed,
            defectCode: parsed.data.defectCode,
            defectReason: parsed.data.defect_reason,
            action: parsed.data.action,
            sourcingAlertsCount: transition.sourcingAlerts.length,
          },
        },
      });
    } catch {
      // Continue even if database audit log is offline
    }

    return NextResponse.json({
      success: true,
      data: {
        updatedOrder: transition.updatedOrder,
        sourcingAlerts: transition.sourcingAlerts,
      },
      sourcing_alerts: transition.sourcingAlerts,
      updated_order: transition.updatedOrder,
    });
  } catch {
    return NextResponse.json(
      { success: false, error: "Internal Usine scan error" },
      { status: 500 }
    );
  }
}
