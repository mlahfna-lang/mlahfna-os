import React, { Suspense } from "react";
import { prisma } from "@/lib/prisma";
import {
  UsineWorkspaceClient,
  type UsineDbAuditRecord,
} from "@/components/usine/UsineWorkspaceClient";

export const metadata = {
  title: "المصنع (Usine) | MLAHFNA OS",
  description:
    "Live shop-floor Usine manufacturing: multi-brand models, multi-unit BOMs, atomic Lot QR scanning, Traçabilité 360, and MAD cost breakdown.",
};

async function UsineDataLoader() {
  let mapped: UsineDbAuditRecord[] = [];
  try {
    const logs = await prisma.auditLog.findMany({
      where: { entity: "OrdreDeFab" },
      orderBy: { createdAt: "desc" },
      take: 30,
      select: {
        id: true,
        action: true,
        entityId: true,
        createdAt: true,
        details: true,
        user: {
          select: { email: true },
        },
      },
    });

    mapped = logs.map((log) => {
      const details = (log.details ?? {}) as {
        qtyProcessed?: number;
        defectCode?: string;
      };
      return {
        id: log.id,
        action: log.action,
        entityId: log.entityId ?? "OF-2026-001",
        createdAtIso: log.createdAt.toISOString().replace("T", " ").slice(0, 19),
        operatorEmail: log.user?.email ?? "operator@mlahfna.ma",
        qtyProcessed: Number(details.qtyProcessed ?? 0),
        defectCode: String(details.defectCode ?? "NONE"),
      };
    });
  } catch {
    mapped = [];
  }

  return <UsineWorkspaceClient initialAuditLogs={mapped} />;
}

export default function UsinePage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#021024] p-6 text-[#C1E8FF] text-sm font-bold">
          جاري تحميل منصة المصنع (Usine)...
        </div>
      }
    >
      <UsineDataLoader />
    </Suspense>
  );
}
