import { createHash } from "crypto";

// ============================================================================
// PILLAR 5: MOROCCAN CGNC BILAN, COMPTE DE RÉSULTAT (CPC) & GRAND LIVRE ENGINE
// Official Plan Comptable Général des Entreprises (Norme Générale CGNC Maroc)
// ============================================================================

export interface CgncLedgerLineInput {
  entryNumber: string;
  entryDateIso: string;
  journalCode: "ACH" | "VTE" | "BNQ" | "CAI" | "OD";
  accountCode: string;
  accountName: string;
  classNumber: number; // 1..8
  debitMad: number;
  creditMad: number;
}

export interface BilanSectionRow {
  rubriqueCode: string;
  labelFr: string;
  labelAr: string;
  brutMad: number;
  amortProvMad: number;
  netMad: number;
}

export interface MoroccanBilanReport {
  companyName: string;
  companyIce: string;
  fiscalYear: string;
  actifImmobilise: BilanSectionRow[];
  actifCirculant: BilanSectionRow[];
  tresorerieActif: BilanSectionRow[];
  financementPermanent: BilanSectionRow[];
  passifCirculant: BilanSectionRow[];
  tresoreriePassif: BilanSectionRow[];
  totalActifNetMad: number;
  totalPassifNetMad: number;
  isBalanced: boolean;
  reportHash: string;
}

export interface MoroccanCpcReport {
  produitsExploitationMad: number;
  chargesExploitationMad: number;
  resultatExploitationMad: number;
  produitsFinanciersMad: number;
  chargesFinancieresMad: number;
  resultatFinancierMad: number;
  resultatCourantMad: number;
  resultatNonCourantMad: number;
  impotSurSocietesMad: number;
  resultatNetExerciceMad: number;
  isProfitable: boolean;
}

export interface GrandLivreAccountSummary {
  accountCode: string;
  accountName: string;
  classNumber: number;
  totalDebitMad: number;
  totalCreditMad: number;
  soldeDebiteurMad: number;
  soldeCrediteurMad: number;
  movementsCount: number;
}

/**
 * Generates an official Moroccan CGNC Bilan (Actif = Passif) from journal lines.
 * Automatically incorporates the period's Net Result (Classe 7 - Classe 6) into Capitaux Propres (1191/1199)
 * so that Total Actif Net strictly equals Total Passif Net.
 */
export function computeMoroccanBilan(params: {
  companyName: string;
  companyIce: string;
  fiscalYear: string;
  lines: readonly CgncLedgerLineInput[];
}): MoroccanBilanReport {
  let class1NetCredit = 0;
  let class2NetDebit = 0;
  let class3NetDebit = 0;
  let class4NetCredit = 0;
  let class5Debit = 0;
  let class5Credit = 0;
  let class6Debit = 0;
  let class7Credit = 0;

  for (const line of params.lines) {
    const netDebit = line.debitMad - line.creditMad;
    const netCredit = line.creditMad - line.debitMad;

    switch (line.classNumber) {
      case 1:
        class1NetCredit += netCredit;
        break;
      case 2:
        class2NetDebit += netDebit;
        break;
      case 3:
        class3NetDebit += netDebit;
        break;
      case 4:
        class4NetCredit += netCredit;
        break;
      case 5:
        if (netDebit >= 0) class5Debit += netDebit;
        else class5Credit += Math.abs(netDebit);
        break;
      case 6:
        class6Debit += netDebit;
        break;
      case 7:
        class7Credit += netCredit;
        break;
      default:
        break;
    }
  }

  const resultatNet = Number((class7Credit - class6Debit).toFixed(2));
  const actifImmobiliseNet = Number(Math.max(0, class2NetDebit).toFixed(2));
  const actifCirculantNet = Number(Math.max(0, class3NetDebit).toFixed(2));
  const tresorerieActifNet = Number(Math.max(0, class5Debit).toFixed(2));

  const financementPermanentNet = Number((class1NetCredit + resultatNet).toFixed(2));
  const passifCirculantNet = Number(Math.max(0, class4NetCredit).toFixed(2));
  const tresoreriePassifNet = Number(Math.max(0, class5Credit).toFixed(2));

  const totalActifNetMad = Number(
    (actifImmobiliseNet + actifCirculantNet + tresorerieActifNet).toFixed(2)
  );
  const totalPassifNetMad = Number(
    (financementPermanentNet + passifCirculantNet + tresoreriePassifNet).toFixed(2)
  );

  const reportHash = createHash("sha256")
    .update(`${params.companyIce}|${params.fiscalYear}|${totalActifNetMad}|${totalPassifNetMad}`)
    .digest("hex")
    .slice(0, 24)
    .toUpperCase();

  return {
    companyName: params.companyName,
    companyIce: params.companyIce,
    fiscalYear: params.fiscalYear,
    actifImmobilise: [
      {
        rubriqueCode: "21-28",
        labelFr: "Actif Immobilisé (Immobilisations corporelles & incorporelles)",
        labelAr: "الأصول الثابتة (معدات صناعية، أنوال نسيج، علامات تجارية)",
        brutMad: actifImmobiliseNet,
        amortProvMad: 0,
        netMad: actifImmobiliseNet,
      },
    ],
    actifCirculant: [
      {
        rubriqueCode: "31-34",
        labelFr: "Actif Circulant HT (Stocks Matières Premières & Créances Clients 3421)",
        labelAr: "الأصول المتداولة (مخزون القطن والملحفة + الزبناء 3421)",
        brutMad: actifCirculantNet,
        amortProvMad: 0,
        netMad: actifCirculantNet,
      },
    ],
    tresorerieActif: [
      {
        rubriqueCode: "51",
        labelFr: "Trésorerie - Actif (Banques 5141, CMI & Caisses 5161)",
        labelAr: "خزينة الأصول (البنوك 5141، بوابة CMI والصندوق 5161)",
        brutMad: tresorerieActifNet,
        amortProvMad: 0,
        netMad: tresorerieActifNet,
      },
    ],
    financementPermanent: [
      {
        rubriqueCode: "11-14",
        labelFr: "Financement Permanent (Capitaux Propres 1111 + Résultat Net 1191)",
        labelAr: "التمويل الدائم (رأس المال الاجتماعي 1111 + النتيجة الصافية 1191)",
        brutMad: financementPermanentNet,
        amortProvMad: 0,
        netMad: financementPermanentNet,
      },
    ],
    passifCirculant: [
      {
        rubriqueCode: "44",
        labelFr: "Passif Circulant HT (Fournisseurs 4411, CNSS 4441 & État TVA 4455)",
        labelAr: "الخصوم المتداولة (الموردون 4411، الضمان الاجتماعي 4441 والضرائب 4455)",
        brutMad: passifCirculantNet,
        amortProvMad: 0,
        netMad: passifCirculantNet,
      },
    ],
    tresoreriePassif: [
      {
        rubriqueCode: "55",
        labelFr: "Trésorerie - Passif (Crédits d'escompte et de trésorerie)",
        labelAr: "خزينة الخصوم (تسهيلات ائتمانية قصيرة الأجل)",
        brutMad: tresoreriePassifNet,
        amortProvMad: 0,
        netMad: tresoreriePassifNet,
      },
    ],
    totalActifNetMad,
    totalPassifNetMad,
    isBalanced: Math.abs(totalActifNetMad - totalPassifNetMad) < 0.01,
    reportHash,
  };
}

/**
 * Computes the Moroccan Compte de Produits et Charges (CPC / Compte de Résultat)
 * including Moroccan Corporate Tax (IS - Impôt sur les Sociétés at standard 20% rate).
 */
export function computeMoroccanCpc(
  lines: readonly CgncLedgerLineInput[]
): MoroccanCpcReport {
  let produitsExploitationMad = 0;
  let chargesExploitationMad = 0;
  let produitsFinanciersMad = 0;
  let chargesFinancieresMad = 0;

  for (const line of lines) {
    if (line.classNumber === 7) {
      if (line.accountCode.startsWith("73")) {
        produitsFinanciersMad += line.creditMad - line.debitMad;
      } else {
        produitsExploitationMad += line.creditMad - line.debitMad;
      }
    } else if (line.classNumber === 6) {
      if (line.accountCode.startsWith("63")) {
        chargesFinancieresMad += line.debitMad - line.creditMad;
      } else {
        chargesExploitationMad += line.debitMad - line.creditMad;
      }
    }
  }

  const resultatExploitationMad = Number(
    (produitsExploitationMad - chargesExploitationMad).toFixed(2)
  );
  const resultatFinancierMad = Number(
    (produitsFinanciersMad - chargesFinancieresMad).toFixed(2)
  );
  const resultatCourantMad = Number(
    (resultatExploitationMad + resultatFinancierMad).toFixed(2)
  );
  const resultatNonCourantMad = 0;
  const resultatAvantImpot = resultatCourantMad + resultatNonCourantMad;
  const impotSurSocietesMad =
    resultatAvantImpot > 0 ? Number((resultatAvantImpot * 0.2).toFixed(2)) : 0;
  const resultatNetExerciceMad = Number(
    (resultatAvantImpot - impotSurSocietesMad).toFixed(2)
  );

  return {
    produitsExploitationMad: Number(produitsExploitationMad.toFixed(2)),
    chargesExploitationMad: Number(chargesExploitationMad.toFixed(2)),
    resultatExploitationMad,
    produitsFinanciersMad: Number(produitsFinanciersMad.toFixed(2)),
    chargesFinancieresMad: Number(chargesFinancieresMad.toFixed(2)),
    resultatFinancierMad,
    resultatCourantMad,
    resultatNonCourantMad,
    impotSurSocietesMad,
    resultatNetExerciceMad,
    isProfitable: resultatNetExerciceMad >= 0,
  };
}

/**
 * Aggregates journal lines into the Moroccan Grand Livre (General Ledger) by CGNC account.
 */
export function computeMoroccanGrandLivre(
  lines: readonly CgncLedgerLineInput[]
): GrandLivreAccountSummary[] {
  const map = new Map<string, GrandLivreAccountSummary>();

  for (const l of lines) {
    const existing = map.get(l.accountCode) ?? {
      accountCode: l.accountCode,
      accountName: l.accountName,
      classNumber: l.classNumber,
      totalDebitMad: 0,
      totalCreditMad: 0,
      soldeDebiteurMad: 0,
      soldeCrediteurMad: 0,
      movementsCount: 0,
    };

    existing.totalDebitMad = Number((existing.totalDebitMad + l.debitMad).toFixed(2));
    existing.totalCreditMad = Number((existing.totalCreditMad + l.creditMad).toFixed(2));
    existing.movementsCount += 1;

    const net = Number((existing.totalDebitMad - existing.totalCreditMad).toFixed(2));
    if (net >= 0) {
      existing.soldeDebiteurMad = net;
      existing.soldeCrediteurMad = 0;
    } else {
      existing.soldeDebiteurMad = 0;
      existing.soldeCrediteurMad = Math.abs(net);
    }

    map.set(l.accountCode, existing);
  }

  return Array.from(map.values()).sort((a, b) =>
    a.accountCode.localeCompare(b.accountCode)
  );
}
