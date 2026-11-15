import { Suspense } from "react";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { DashboardShell, CgncClassSummary } from "@/components/dashboard/DashboardShell";
import { DashboardSkeleton } from "@/components/dashboard/DashboardSkeleton";

export const dynamic = "force-dynamic";

const CGNC_CLASS_METADATA: Record<number, { labelFr: string; labelAr: string }> = {
  1: {
    labelFr: "Comptes de financement permanent",
    labelAr: "حسابات التمويل الدائم",
  },
  2: {
    labelFr: "Comptes d'actif immobilisé",
    labelAr: "حسابات الأصول الثابتة",
  },
  3: {
    labelFr: "Comptes d'actif circulant (hors trésorerie)",
    labelAr: "حسابات الأصول المتداولة",
  },
  4: {
    labelFr: "Comptes de passif circulant (hors trésorerie)",
    labelAr: "حسابات الخصوم المتداولة",
  },
  5: {
    labelFr: "Comptes de trésorerie",
    labelAr: "حسابات الخزينة",
  },
  6: {
    labelFr: "Comptes de charges",
    labelAr: "حسابات التكاليف",
  },
  7: {
    labelFr: "Comptes de produits",
    labelAr: "حسابات العائدات",
  },
  8: {
    labelFr: "Comptes de résultats",
    labelAr: "حسابات النتائج",
  },
};

async function DashboardDataLoader() {
  const session = await auth();

  const [
    hqCompany,
    companiesCount,
    cgncAccountsCount,
    usersCount,
    rolesCount,
    permissionsCount,
    auditLogsCount,
    classGrouped,
    recentLogs,
  ] = await Promise.all([
    prisma.company.findFirst({
      where: { code: "MLAHFNA-HQ" },
    }),
    prisma.company.count({ where: { isActive: true } }),
    prisma.account.count({ where: { isActive: true } }),
    prisma.user.count({ where: { isActive: true } }),
    prisma.role.count(),
    prisma.permission.count(),
    prisma.auditLog.count(),
    prisma.account.groupBy({
      by: ["classNumber"],
      _count: { _all: true },
      orderBy: { classNumber: "asc" },
    }),
    prisma.auditLog.findMany({
      take: 8,
      orderBy: { createdAt: "desc" },
      include: {
        user: {
          select: { email: true },
        },
      },
    }),
  ]);

  const classCountMap = new Map<number, number>();
  for (const row of classGrouped) {
    classCountMap.set(row.classNumber, row._count._all);
  }

  const cgncClasses: CgncClassSummary[] = [1, 2, 3, 4, 5, 6, 7, 8].map(
    (classNumber) => ({
      classNumber,
      labelFr: CGNC_CLASS_METADATA[classNumber]?.labelFr ?? `Classe ${classNumber}`,
      labelAr: CGNC_CLASS_METADATA[classNumber]?.labelAr ?? `القسم ${classNumber}`,
      count: classCountMap.get(classNumber) ?? 0,
    })
  );

  const recentAudits = recentLogs.map((log) => ({
    id: log.id,
    action: log.action,
    entity: log.entity,
    createdAtIso: log.createdAt.toISOString().replace("T", " ").slice(0, 19),
    actorEmail: log.user?.email ?? "system@mlahfna.ma",
  }));

  return (
    <DashboardShell
      user={
        session?.user
          ? {
              id: session.user.id,
              name: session.user.name,
              email: session.user.email,
              role: session.user.role,
              permissions: session.user.permissions,
              companyName: session.user.companyName ?? hqCompany?.name ?? "Mlahfna Holding S.A.",
            }
          : null
      }
      companyInfo={{
        name: hqCompany?.name ?? "Mlahfna Holding S.A.",
        code: hqCompany?.code ?? "MLAHFNA-HQ",
        ice: hqCompany?.ice ?? "001234567000089",
        ifNumber: hqCompany?.ifNumber ?? "12345678",
        rc: hqCompany?.rc ?? "543210",
        cnss: hqCompany?.cnss ?? "8765432",
        currency: hqCompany?.currency ?? "MAD",
        city: hqCompany?.city ?? "Casablanca",
      }}
      stats={{
        companiesCount,
        cgncAccountsCount,
        usersCount,
        rolesCount,
        permissionsCount,
        auditLogsCount,
      }}
      cgncClasses={cgncClasses}
      recentAudits={recentAudits}
    />
  );
}

export default function HomePage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-slate-950 p-6 lg:p-8">
          <DashboardSkeleton />
        </div>
      }
    >
      <DashboardDataLoader />
    </Suspense>
  );
}
