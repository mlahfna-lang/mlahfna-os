import { describe, expect, it } from "vitest";
import {
  computeMoroccanBilan,
  computeMoroccanCpc,
  computeMoroccanGrandLivre,
  type CgncLedgerLineInput,
} from "@/features/accounting/lib/cgnc-financial-reports";
import { buildBullMqOfflineSyncBatch } from "@/features/pos/lib/pos-offline-indexeddb";

const SAMPLE_CGNC_LINES: CgncLedgerLineInput[] = [
  // Capital social (Classe 1) vs Banque (Classe 5)
  {
    entryNumber: "EC-001",
    entryDateIso: "2026-11-01",
    journalCode: "OD",
    accountCode: "5141",
    accountName: "Banques (Solde Débiteur)",
    classNumber: 5,
    debitMad: 500000,
    creditMad: 0,
  },
  {
    entryNumber: "EC-001",
    entryDateIso: "2026-11-01",
    journalCode: "OD",
    accountCode: "1111",
    accountName: "Capital Social",
    classNumber: 1,
    debitMad: 0,
    creditMad: 500000,
  },
  // Achat Matières Premières (Classe 6) vs Fournisseurs (Classe 4)
  {
    entryNumber: "EC-002",
    entryDateIso: "2026-11-05",
    journalCode: "ACH",
    accountCode: "6121",
    accountName: "Achats de matières premières (Coton Tadla)",
    classNumber: 6,
    debitMad: 40000,
    creditMad: 0,
  },
  {
    entryNumber: "EC-002",
    entryDateIso: "2026-11-05",
    journalCode: "ACH",
    accountCode: "4411",
    accountName: "Fournisseurs",
    classNumber: 4,
    debitMad: 0,
    creditMad: 40000,
  },
  // Vente Marchandises (Classe 3 Clients vs Classe 7 Ventes & Classe 4 TVA)
  {
    entryNumber: "EC-003",
    entryDateIso: "2026-11-10",
    journalCode: "VTE",
    accountCode: "3421",
    accountName: "Clients",
    classNumber: 3,
    debitMad: 120000,
    creditMad: 0,
  },
  {
    entryNumber: "EC-003",
    entryDateIso: "2026-11-10",
    journalCode: "VTE",
    accountCode: "7111",
    accountName: "Ventes de marchandises au Maroc",
    classNumber: 7,
    debitMad: 0,
    creditMad: 100000,
  },
  {
    entryNumber: "EC-003",
    entryDateIso: "2026-11-10",
    journalCode: "VTE",
    accountCode: "4455",
    accountName: "État, TVA facturée",
    classNumber: 4,
    debitMad: 0,
    creditMad: 20000,
  },
];

describe("Pillar 4 & Pillar 5: Moroccan CGNC Financial Statements & Offline POS BullMQ Sync", () => {
  it("computes a strictly balanced Moroccan CGNC Bilan (Total Actif Net === Total Passif Net)", () => {
    const bilan = computeMoroccanBilan({
      companyName: "Mlahfna Holding Impérial S.A.",
      companyIce: "001234567000089",
      fiscalYear: "2026",
      lines: SAMPLE_CGNC_LINES,
    });

    expect(bilan.isBalanced).toBe(true);
    expect(bilan.totalActifNetMad).toBe(620000);
    expect(bilan.totalPassifNetMad).toBe(620000);
  });

  it("computes Moroccan Compte de Produits et Charges (CPC) and Corporate Tax (IS)", () => {
    const cpc = computeMoroccanCpc(SAMPLE_CGNC_LINES);
    expect(cpc.produitsExploitationMad).toBe(100000);
    expect(cpc.chargesExploitationMad).toBe(40000);
    expect(cpc.resultatExploitationMad).toBe(60000);
    expect(cpc.impotSurSocietesMad).toBe(12000);
    expect(cpc.resultatNetExerciceMad).toBe(48000);
    expect(cpc.isProfitable).toBe(true);
  });

  it("aggregates Grand Livre accounts sorted by CGNC code", () => {
    const grandLivre = computeMoroccanGrandLivre(SAMPLE_CGNC_LINES);
    expect(grandLivre.length).toBe(7);
    expect(grandLivre[0].accountCode).toBe("1111");
    expect(grandLivre[0].soldeCrediteurMad).toBe(500000);
  });

  it("deduplicates offline IndexedDB POS receipts by idempotencyKey for BullMQ sync", () => {
    const batch = buildBullMqOfflineSyncBatch(
      [
        {
          idempotencyKey: "OFFLINE-KEY-001",
          receiptNumber: "POS-OFF-001",
          branchCode: "BR-CASA-MAARIF",
          posDeviceId: "DEV-1",
          cashierEmail: "cashier@mlahfna.ma",
          subtotalHtMad: 1000,
          tvaRatePct: 20,
          tvaAmountMad: 200,
          totalTtcMad: 1200,
          scannedBarcodes: ["ITM-2026-00001"],
          createdOfflineAtIso: "2026-11-15T08:00:00Z",
        },
        {
          // Duplicate retry of the same offline ticket
          idempotencyKey: "OFFLINE-KEY-001",
          receiptNumber: "POS-OFF-001",
          branchCode: "BR-CASA-MAARIF",
          posDeviceId: "DEV-1",
          cashierEmail: "cashier@mlahfna.ma",
          subtotalHtMad: 1000,
          tvaRatePct: 20,
          tvaAmountMad: 200,
          totalTtcMad: 1200,
          scannedBarcodes: ["ITM-2026-00001"],
          createdOfflineAtIso: "2026-11-15T08:00:00Z",
        },
      ],
      new Set()
    );

    expect(batch.acceptedCount).toBe(1);
    expect(batch.duplicateSkippedCount).toBe(1);
    expect(batch.totalSyncedTtcMad).toBe(1200);
    expect(batch.merkleRootHash).toHaveLength(64);
  });
});
