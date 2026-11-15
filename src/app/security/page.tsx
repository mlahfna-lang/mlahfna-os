import { Suspense } from "react";
import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import { ensureOmegaSingularitySeedAction } from "@/actions/omega-singularity.actions";
import { DashboardSkeleton } from "@/components/dashboard/DashboardSkeleton";
import { HrPayrollSecurityVaultClient } from "@/components/singularity/HrPayrollSecurityVaultClient";

async function SecurityVaultDataLoader() {
  await connection();
  await ensureOmegaSingularitySeedAction();

  const [employees, blocks, apiKeys] = await Promise.all([
    prisma.employee
      .findMany({
        orderBy: { hiredAt: "desc" },
        take: 25,
        select: {
          id: true,
          matricule: true,
          fullName: true,
          cin: true,
          cnssNumber: true,
          roleTitle: true,
          grossSalaryMad: true,
          familyDependents: true,
          cnssEmployeeMad: true,
          cnssEmployerMad: true,
          amoEmployeeMad: true,
          irTaxMad: true,
          netSalaryMad: true,
          attendanceRatePct: true,
        },
      })
      .catch(() => []),
    prisma.blockchainAuditBlock
      .findMany({
        orderBy: { blockIndex: "desc" },
        take: 25,
        select: {
          id: true,
          blockIndex: true,
          mutationType: true,
          entityName: true,
          entityId: true,
          actorEmail: true,
          blockHash: true,
          previousBlockHash: true,
          minedAt: true,
        },
      })
      .catch(() => []),
    prisma.externalApiKey
      .findMany({
        take: 15,
        select: {
          id: true,
          keyName: true,
          keyPrefix: true,
          scopes: true,
          webhookUrl: true,
          isActive: true,
        },
      })
      .catch(() => []),
  ]);

  return (
    <HrPayrollSecurityVaultClient
      initialTab="SECURITY_VAULT"
      initialEmployees={employees}
      initialBlocks={blocks.map((b) => ({
        id: b.id,
        blockIndex: b.blockIndex,
        mutationType: b.mutationType,
        entityName: b.entityName,
        entityId: b.entityId,
        actorEmail: b.actorEmail,
        blockHash: b.blockHash,
        previousBlockHash: b.previousBlockHash,
        minedAtIso: b.minedAt.toISOString().slice(0, 19).replace("T", " "),
      }))}
      initialApiKeys={apiKeys}
    />
  );
}

export default function SecurityMultiTenantPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-slate-950 p-6 lg:p-8">
          <DashboardSkeleton />
        </div>
      }
    >
      <SecurityVaultDataLoader />
    </Suspense>
  );
}
