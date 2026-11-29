import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const lotQrCode = (
      searchParams.get("lot_qr_code") ||
      searchParams.get("lot") ||
      searchParams.get("orderId") ||
      ""
    ).trim().toUpperCase();

    if (!lotQrCode) {
      // Return all recent factory audit logs as timeline events
      try {
        const logs = await prisma.auditLog.findMany({
          where: { entity: "OrdreDeFab" },
          orderBy: { createdAt: "desc" },
          take: 30,
        });

        const timeline = logs.map((log) => {
          const details = (log.details as Record<string, unknown>) || {};
          return {
            id: log.id,
            stage: (details.targetStage as string) || "ASSEMBLY",
            operatorName: (details.operatorName as string) || "مشغل الورشة",
            timestampIso: log.createdAt.toISOString().replace("T", " ").slice(0, 19),
            qtyProcessed: Number(details.qtyProcessed || 1),
            defectCode: String(details.defectCode || "NONE"),
            notes: (details.defectReason as string) || undefined,
          };
        });

        return NextResponse.json(timeline);
      } catch {
        return NextResponse.json([]);
      }
    }

    // Redirect or fetch for specific lot_qr_code
    try {
      const logs = await prisma.auditLog.findMany({
        where: {
          entity: "OrdreDeFab",
          entityId: lotQrCode,
        },
        orderBy: { createdAt: "desc" },
        take: 30,
      });

      const timeline = logs.map((log) => {
        const details = (log.details as Record<string, unknown>) || {};
        return {
          id: log.id,
          stage: (details.targetStage as string) || "ASSEMBLY",
          operatorName: (details.operatorName as string) || "مشغل الورشة",
          timestampIso: log.createdAt.toISOString().replace("T", " ").slice(0, 19),
          qtyProcessed: Number(details.qtyProcessed || 1),
          defectCode: String(details.defectCode || "NONE"),
          notes: (details.defectReason as string) || undefined,
        };
      });

      return NextResponse.json(timeline);
    } catch {
      return NextResponse.json([]);
    }
  } catch {
    return NextResponse.json([]);
  }
}
