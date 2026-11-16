import { Suspense } from "react";
import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import { ensureOmegaSingularitySeedAction } from "@/features/singularity/actions";
import {
  computeMoroccanBilan,
  computeMoroccanCpc,
  computeMoroccanGrandLivre,
  type CgncLedgerLineInput,
} from "@/features/accounting/lib/cgnc-financial-reports";
import { buildBullMqOfflineSyncBatch } from "@/features/pos/lib/pos-offline-indexeddb";
import { CgncFinancialReportsClient } from "@/features/accounting/components/CgncFinancialReportsClient";
import { DashboardSkeleton } from "@/components/shared/DashboardSkeleton";

async function CgncFinancialReportsLoader() {
  await connection();
  await ensureOmegaSingularitySeedAction();

  const [company, entries, posTxs] = await Promise.all([
    prisma.company.findFirst({
      where: { code: "MLAHFNA-HQ" },
      select: { name: true, ice: true },
    }),
    prisma.journalEntry.findMany({
      take: 50,
      include: { lines: true },
    }),
    prisma.posTransaction.findMany({
      take: 25,
      orderBy: { createdAt: "desc" },
    }),
  ]);

  const rawLines: CgncLedgerLineInput[] = [
    // Baseline opening capital & fixed assets to complement live journal entries
    {
      entryNumber: "EC-OPEN-01",
      entryDateIso: "2026-01-01",
      journalCode: "OD",
      accountCode: "1111",
      accountName: "Capital Social (Mlahfna Holding S.A.)",
      classNumber: 1,
      debitMad: 0,
      creditMad: 1500000,
    },
    {
      entryNumber: "EC-OPEN-01",
      entryDateIso: "2026-01-01",
      journalCode: "OD",
      accountCode: "2332",
      accountName: "Matériel et outillage (Métiers à tisser Tanger-Med)",
      classNumber: 2,
      debitMad: 900000,
      creditMad: 0,
    },
    {
      entryNumber: "EC-OPEN-01",
      entryDateIso: "2026-01-01",
      journalCode: "OD",
      accountCode: "5141",
      accountName: "Banques Attijariwafa / CIH (Solde Débiteur)",
      classNumber: 5,
      debitMad: 600000,
      creditMad: 0,
    },
  ];

  for (const entry of entries) {
    for (const l of entry.lines) {
      rawLines.push({
        entryNumber: entry.entryNumber,
        entryDateIso: entry.entryDate.toISOString().slice(0, 10),
        journalCode: entry.journalCode,
        accountCode: l.accountCode,
        accountName: l.accountName,
        classNumber: l.classNumber,
        debitMad: l.debitMad,
        creditMad: l.creditMad,
      });
    }
  }

  const bilan = computeMoroccanBilan({
    companyName: company?.name ?? "Mlahfna Holding Impérial S.A.",
    companyIce: company?.ice ?? "001234567000089",
    fiscalYear: "2026",
    lines: rawLines,
  });

  const cpc = computeMoroccanCpc(rawLines);
  const grandLivre = computeMoroccanGrandLivre(rawLines);

  const offlineSyncSummary = buildBullMqOfflineSyncBatch(
    posTxs.map((tx) => ({
      idempotencyKey: tx.idempotencyKey,
      receiptNumber: tx.receiptNumber,
      branchCode: tx.branchCode,
      posDeviceId: tx.posDeviceId,
      cashierEmail: tx.cashierEmail,
      subtotalHtMad: tx.subtotalHtMad,
      tvaRatePct: 20,
      tvaAmountMad: tx.tvaAmountMad,
      totalTtcMad: tx.totalTtcMad,
      scannedBarcodes: ["ITM-2026-00001"],
      createdOfflineAtIso: tx.createdAt.toISOString(),
    }))
  );

  return (
    <CgncFinancialReportsClient
      bilan={bilan}
      cpc={cpc}
      grandLivre={grandLivre}
      offlineSyncSummary={offlineSyncSummary}
    />
  );
}

export default function CgncReportsPage() {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <CgncFinancialReportsLoader />
    </Suspense>
  );
}
