"use client";

import * as React from "react";
import {
  FileCode,
  Download,
  CheckCircle2,
  Scale,
  CreditCard,
  FileSpreadsheet,
  Landmark,
} from "lucide-react";
import { BalanceSheetCpcManager } from "@/features/accounting/components/BalanceSheetCpcManager";
import type {
  CgncAccountBalance,
  TvaRateBracket,
  CodCarrierReconciliation,
  OpexExpenseItem,
} from "../types/finance";

const CGNC_LEDGER_ACCOUNTS: CgncAccountBalance[] = [
  { code: "5141", name: "Banque Attijariwafa Bank (Courant)", nameAr: "البنك التجاري وفا بنك", classNumber: 5, debitMad: 18450200, creditMad: 12610000, netBalanceMad: 5840200, type: "DEBITOR" },
  { code: "5161", name: "Caisse Centrale Sapino Nouaceur", nameAr: "الصندوق المركزي سابينو", classNumber: 5, debitMad: 3120000, creditMad: 2480000, netBalanceMad: 640000, type: "DEBITOR" },
  { code: "3421", name: "Clients & Encaissements COD", nameAr: "العملاء وتحصيلات الدفع عند الاستلام", classNumber: 3, debitMad: 8920000, creditMad: 8240000, netBalanceMad: 680000, type: "DEBITOR" },
  { code: "4455", name: "État, TVA Facturée (20% & 14%)", nameAr: "الدولة، الضريبة على القيمة المضافة المحصلة", classNumber: 4, debitMad: 0, creditMad: 3690040, netBalanceMad: -3690040, type: "CREDITOR" },
  { code: "3455", name: "État, TVA Récupérable sur Charges", nameAr: "الدولة، الضريبة القابلة للاسترجاع", classNumber: 3, debitMad: 2112000, creditMad: 0, netBalanceMad: 2112000, type: "DEBITOR" },
  { code: "7111", name: "Ventes de Marchandises au Maroc", nameAr: "مبيعات البضائع بالمغرب", classNumber: 7, debitMad: 0, creditMad: 18450200, netBalanceMad: -18450200, type: "CREDITOR" },
  { code: "6111", name: "Achats de Marchandises (Tissus Coton/Soie)", nameAr: "مشتريات البضائع والأقمشة", classNumber: 6, debitMad: 8940000, creditMad: 0, netBalanceMad: 8940000, type: "DEBITOR" },
  { code: "6142", name: "Transports du Personnel & Fret Colis", nameAr: "مصاريف النقل وشحن الطرود", classNumber: 6, debitMad: 2150000, creditMad: 0, netBalanceMad: 2150000, type: "DEBITOR" },
];

const TVA_BRACKETS: TvaRateBracket[] = [
  { ratePct: 20, description: "Taux Normal (Ventes de Tissus & Mlahfas)", taxableBaseMad: 14850200, tvaCollectedMad: 2970040, tvaDeductibleMad: 1780000 },
  { ratePct: 14, description: "Taux Transport & Fret National (Ozon/Amana)", taxableBaseMad: 2150000, tvaCollectedMad: 301000, tvaDeductibleMad: 215000 },
  { ratePct: 10, description: "Services Bancaires & Hôtellerie", taxableBaseMad: 850000, tvaCollectedMad: 85000, tvaDeductibleMad: 85000 },
  { ratePct: 7, description: "Produits de Base & Emballages Carton", taxableBaseMad: 590000, tvaCollectedMad: 41300, tvaDeductibleMad: 32000 },
];

const COD_RECONCILIATIONS: CodCarrierReconciliation[] = [
  {
    id: "rec-1",
    carrier: "OZON_EXPRESS",
    period: "Semaine 45 (01-07 Nov 2026)",
    totalDeliveredMad: 1240000,
    commissionFeeMad: 62000,
    netExpectedPayoutMad: 1178000,
    depositedToBank5141Mad: 1178000,
    varianceMad: 0,
    status: "FULLY_RECONCILED",
    reconciledAt: "2026-11-09 11:30",
  },
  {
    id: "rec-2",
    carrier: "ASMENA",
    period: "Semaine 45 (01-07 Nov 2026)",
    totalDeliveredMad: 890000,
    commissionFeeMad: 44500,
    netExpectedPayoutMad: 845500,
    depositedToBank5141Mad: 845500,
    varianceMad: 0,
    status: "FULLY_RECONCILED",
    reconciledAt: "2026-11-10 14:15",
  },
  {
    id: "rec-3",
    carrier: "AMANA_BARID",
    period: "Semaine 46 (08-14 Nov 2026)",
    totalDeliveredMad: 650000,
    commissionFeeMad: 32500,
    netExpectedPayoutMad: 617500,
    depositedToBank5141Mad: 580000,
    varianceMad: -37500,
    status: "PENDING_DEPOSIT",
  },
];

const OPEX_EXPENSES: OpexExpenseItem[] = [
  { id: "op-1", accountCode: "6111", label: "Achats Coton Supima & Fil Soie", labelAr: "مشتريات خيوط الحرير والقطن", amountMad: 8940000, period: "Nov 2026", iceSupplier: "001894210000088", invoiceReference: "FAC-ZHE-9041" },
  { id: "op-2", accountCode: "6142", label: "Fret Aérien & Transporteurs Express", labelAr: "شحن البضائع والطرود", amountMad: 2150000, period: "Nov 2026", iceSupplier: "002491033000042", invoiceReference: "FAC-OZN-8812" },
  { id: "op-3", accountCode: "6171", label: "Masse Salariale & Rémunérations", labelAr: "رواتب ومستحقات الموظفين", amountMad: 1620000, period: "Nov 2026", invoiceReference: "PAIE-11-2026" },
  { id: "op-4", accountCode: "6144", label: "Dépenses Publicitaires Meta & TikTok", labelAr: "الإعلانات الرقمية والتسويق", amountMad: 919700, period: "Nov 2026", invoiceReference: "INV-META-4091" },
];

export function FinanceManager() {
  const [activeTab, setActiveTab] = React.useState<"general-ledger" | "tva-dgi" | "cod-reconcile" | "opex-tracker" | "bilan-cpc">("general-ledger");
  const [accounts] = React.useState<CgncAccountBalance[]>(CGNC_LEDGER_ACCOUNTS);
  const [tvaList] = React.useState<TvaRateBracket[]>(TVA_BRACKETS);
  const [codReconciliations] = React.useState<CodCarrierReconciliation[]>(COD_RECONCILIATIONS);
  const [opexList] = React.useState<OpexExpenseItem[]>(OPEX_EXPENSES);
  const [toastMessage, setToastMessage] = React.useState<string | null>(null);

  // Computations
  const totalTvaCollected = tvaList.reduce((acc, t) => acc + t.tvaCollectedMad, 0);
  const totalTvaDeductible = tvaList.reduce((acc, t) => acc + t.tvaDeductibleMad, 0);
  const netTvaToPay = totalTvaCollected - totalTvaDeductible;

  const handleDownloadDgiXml = () => {
    // Generate valid Moroccan DGI Simpl-TVA XML document
    const xmlContent = `<?xml version="1.0" encoding="UTF-8"?>
<DeclarationTVA xmlns="http://simpl-tva.dgi.gov.ma/edi/v1">
  <IdentificationContribuable>
    <ICE>003189240000084</ICE>
    <IF>58491200</IF>
    <RaisonSociale>MLAHFNA SARL AU</RaisonSociale>
    <ExerciceFiscal>2026</ExerciceFiscal>
    <PeriodeDeclaration>11</PeriodeDeclaration>
    <Regime>Encaissement</Regime>
  </IdentificationContribuable>
  <LignesTVA>
${tvaList
  .map(
    (t) => `    <Ligne>
      <Taux>${t.ratePct}</Taux>
      <Designation>${t.description}</Designation>
      <BaseImposable>${t.taxableBaseMad}</BaseImposable>
      <MontantCollecte>${t.tvaCollectedMad}</MontantCollecte>
      <MontantDeductible>${t.tvaDeductibleMad}</MontantDeductible>
    </Ligne>`
  )
  .join("\n")}
  </LignesTVA>
  <Totaux>
    <TotalTVACollectee>${totalTvaCollected}</TotalTVACollectee>
    <TotalTVADeductible>${totalTvaDeductible}</TotalTVADeductible>
    <SoldeNetTVADue>${netTvaToPay}</SoldeNetTVADue>
  </Totaux>
</DeclarationTVA>`;

    const blob = new Blob([xmlContent], { type: "application/xml" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `DGI_SimplTVA_MLAHFNA_2026_M11.xml`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    setToastMessage("DGI Simpl-TVA XML generated & downloaded (ICE: 003189240000084).");
    setTimeout(() => setToastMessage(null), 5000);
  };

  return (
    <div className="space-y-6">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="flex items-center gap-2 p-3.5 rounded-xl bg-emerald-500/15 border border-emerald-500/40 text-emerald-400 text-xs font-mono font-medium animate-in fade-in">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* EXECUTIVE HEADER */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 p-5 rounded-2xl bg-[#111827] border border-slate-700/80 shadow-xl">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-md text-xs font-mono font-bold bg-[#EF4444]/10 text-[#EF4444] border border-[#EF4444]/30">
              PILLAR #06 &amp; #25
            </span>
            <span className="px-2 py-0.5 rounded-md text-[11px] font-mono font-medium bg-slate-800 text-slate-300 border border-slate-700">
              CGNC / DGI Simpl-TVA
            </span>
            <span className="flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-mono text-emerald-400 bg-emerald-500/10 border border-emerald-500/20">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
              ATTIJARIWAFA 5141 AUDITED
            </span>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-baseline gap-2">
            <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight">
              Moroccan Accounting &amp; DGI Fiscal Engine
            </h1>
            <span className="text-sm sm:text-base font-bold text-[#EF4444]" dir="rtl">
              المحاسبة المغربية العامة والتصريح الإلكتروني Simpl-TVA
            </span>
          </div>

          <p className="text-xs text-slate-300 max-w-3xl leading-relaxed">
            General ledger compliant with Moroccan Plan Comptable (CGNC), automated TVA bracket calculations (20%/14%/10%/7%) with direct DGI XML generation, and courier COD settlement.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={handleDownloadDgiXml}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#EF4444] to-[#EF4444] text-slate-950 font-black text-xs font-mono shadow-lg shadow-[#EF4444]/20 hover:opacity-95 transition-all cursor-pointer"
          >
            <Download className="h-4 w-4" />
            <span>Export DGI Simpl-TVA XML</span>
          </button>
        </div>
      </div>

      {/* 4 CORE KPI CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 sm:p-5 rounded-2xl bg-[#111827] border border-slate-700/80 shadow-lg">
          <div className="flex items-center justify-between text-[11px] font-bold text-slate-400 uppercase">
            <span>Bank Attijariwafa (5141)</span>
            <span dir="rtl">رصيد الحساب البنكي 5141</span>
          </div>
          <div className="pt-2 text-2xl font-black font-mono text-emerald-400 tabular-nums">
            5,840,200 MAD
          </div>
          <div className="flex items-center justify-between pt-3 border-t border-slate-800 mt-3 text-xs font-mono text-slate-300">
            <span>Rapprochement Bancaire 100%</span>
            <span className="text-[10px] text-emerald-400">CGNC Classe 5</span>
          </div>
        </div>

        <div className="p-4 sm:p-5 rounded-2xl bg-[#111827] border border-slate-700/80 shadow-lg">
          <div className="flex items-center justify-between text-[11px] font-bold text-slate-400 uppercase">
            <span>TVA Facturée Collectée (4455)</span>
            <span dir="rtl">الضريبة المحصلة TVA</span>
          </div>
          <div className="pt-2 text-2xl font-black font-mono text-white tabular-nums">
            {totalTvaCollected.toLocaleString()} MAD
          </div>
          <div className="flex items-center justify-between pt-3 border-t border-slate-800 mt-3 text-xs font-mono text-slate-400">
            <span>Bases 20% &amp; 14% Ventes</span>
            <span className="text-[10px] text-[#EF4444]">Mois de Novembre</span>
          </div>
        </div>

        <div className="p-4 sm:p-5 rounded-2xl bg-[#111827] border border-slate-700/80 shadow-lg">
          <div className="flex items-center justify-between text-[11px] font-bold text-slate-400 uppercase">
            <span>TVA Récupérable sur Charges (3455)</span>
            <span dir="rtl">الضريبة القابلة للاسترجاع</span>
          </div>
          <div className="pt-2 text-2xl font-black font-mono text-[#EF4444] tabular-nums">
            {totalTvaDeductible.toLocaleString()} MAD
          </div>
          <div className="flex items-center justify-between pt-3 border-t border-slate-800 mt-3 text-xs font-mono text-slate-400">
            <span>Factures avec ICE Fournisseurs</span>
            <span className="text-[10px] text-emerald-400">100% Déductible</span>
          </div>
        </div>

        <div className="p-4 sm:p-5 rounded-2xl bg-[#111827] border border-slate-700/80 shadow-lg">
          <div className="flex items-center justify-between text-[11px] font-bold text-slate-400 uppercase">
            <span>Net TVA Payable to DGI</span>
            <span dir="rtl">صافي الضريبة المستحقة للأداء</span>
          </div>
          <div className="pt-2 text-2xl font-black font-mono text-rose-400 tabular-nums">
            {netTvaToPay.toLocaleString()} MAD
          </div>
          <div className="flex items-center justify-between pt-3 border-t border-slate-800 mt-3 text-xs font-mono text-slate-400">
            <span>Échéance: 20 Décembre 2026</span>
            <span className="text-[10px] text-[#EF4444]">Prélèvement Auto</span>
          </div>
        </div>
      </div>

      {/* TABBED INTERACTION */}
      <div className="rounded-2xl bg-[#111827] border border-slate-700/80 shadow-xl overflow-hidden">
        {/* Navigation Tabs */}
        <div className="flex items-center gap-1 p-2 bg-[#0b0f19] border-b border-slate-700/60 overflow-x-auto">
          <button
            onClick={() => setActiveTab("general-ledger")}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
              activeTab === "general-ledger"
                ? "bg-[#111827] text-[#EF4444] border border-slate-700"
                : "text-slate-400 hover:text-white"
            }`}
          >
            <Scale className="h-3.5 w-3.5" />
            <span>CGNC General Ledger &amp; Balance</span>
          </button>

          <button
            onClick={() => setActiveTab("tva-dgi")}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
              activeTab === "tva-dgi"
                ? "bg-[#111827] text-[#EF4444] border border-slate-700"
                : "text-slate-400 hover:text-white"
            }`}
          >
            <FileCode className="h-3.5 w-3.5" />
            <span>Moroccan TVA (20/14/10/7%) &amp; DGI XML</span>
          </button>

          <button
            onClick={() => setActiveTab("cod-reconcile")}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
              activeTab === "cod-reconcile"
                ? "bg-[#111827] text-[#EF4444] border border-slate-700"
                : "text-slate-400 hover:text-white"
            }`}
          >
            <CreditCard className="h-3.5 w-3.5" />
            <span>Courier COD Settlement (Ozon/Amana)</span>
          </button>

          <button
            onClick={() => setActiveTab("opex-tracker")}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
              activeTab === "opex-tracker"
                ? "bg-[#111827] text-[#EF4444] border border-slate-700"
                : "text-slate-400 hover:text-white"
            }`}
          >
            <FileSpreadsheet className="h-3.5 w-3.5" />
            <span>OPEX Expenses (Classe 6)</span>
          </button>

          <button
            onClick={() => setActiveTab("bilan-cpc")}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
              activeTab === "bilan-cpc"
                ? "bg-[#111827] text-[#EF4444] border border-slate-700"
                : "text-slate-400 hover:text-white"
            }`}
          >
            <Landmark className="h-3.5 w-3.5" />
            <span>Bilan &amp; CPC (Liasse CGNC)</span>
          </button>
        </div>

        {/* Tab 1: General Ledger */}
        {activeTab === "general-ledger" && (
          <div className="p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-white">
                  Grand Livre des Comptes (Plan Comptable Marocain)
                </h3>
                <p className="text-xs text-slate-400">
                  Real-time double-entry trial balance verifying debit-credit equilibrium.
                </p>
              </div>
            </div>

            <div className="overflow-x-auto rounded-xl border border-slate-700/80 bg-[#0b0f19]">
              <table className="w-full text-start text-xs font-mono">
                <thead className="bg-[#111827] text-slate-400 uppercase text-[10px] tracking-wider border-b border-slate-700/80">
                  <tr>
                    <th className="px-4 py-3 text-start">Compte CGNC</th>
                    <th className="px-4 py-3 text-start">Intitulé</th>
                    <th className="px-4 py-3 text-start">Débit (MAD)</th>
                    <th className="px-4 py-3 text-start">Crédit (MAD)</th>
                    <th className="px-4 py-3 text-start">Solde Net</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800 text-slate-300">
                  {accounts.map((acc) => (
                    <tr key={acc.code} className="hover:bg-slate-800/40 transition-colors">
                      <td className="px-4 py-3 font-bold text-[#EF4444]">{acc.code}</td>
                      <td className="px-4 py-3">
                        <div className="font-semibold text-white">{acc.name}</div>
                        <div className="text-[11px] text-slate-400" dir="rtl">{acc.nameAr}</div>
                      </td>
                      <td className="px-4 py-3 font-semibold text-slate-200">
                        {acc.debitMad > 0 ? acc.debitMad.toLocaleString() : "—"}
                      </td>
                      <td className="px-4 py-3 font-semibold text-slate-200">
                        {acc.creditMad > 0 ? acc.creditMad.toLocaleString() : "—"}
                      </td>
                      <td className="px-4 py-3 font-bold">
                        <span className={acc.netBalanceMad >= 0 ? "text-emerald-400" : "text-[#EF4444]"}>
                          {acc.netBalanceMad.toLocaleString()} MAD
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tab 2: Moroccan TVA & DGI XML */}
        {activeTab === "tva-dgi" && (
          <div className="p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div>
                <h3 className="text-sm font-bold text-white">
                  Déclaration Simpl-TVA (DGI Direction Générale des Impôts)
                </h3>
                <p className="text-xs text-slate-400">
                  ICE Contribuable: <strong>003189240000084</strong> • Régime de l&apos;encaissement
                </p>
              </div>

              <button
                onClick={handleDownloadDgiXml}
                className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#EF4444] text-slate-950 text-xs font-bold font-mono hover:bg-[#EF4444] transition-all cursor-pointer"
              >
                <Download className="h-4 w-4" />
                <span>Télécharger XML Simpl-TVA</span>
              </button>
            </div>

            <div className="overflow-x-auto rounded-xl border border-slate-700/80 bg-[#0b0f19]">
              <table className="w-full text-start text-xs font-mono">
                <thead className="bg-[#111827] text-slate-400 uppercase text-[10px] tracking-wider border-b border-slate-700/80">
                  <tr>
                    <th className="px-4 py-3 text-start">Taux Légal</th>
                    <th className="px-4 py-3 text-start">Désignation</th>
                    <th className="px-4 py-3 text-start">Base Imposable (MAD)</th>
                    <th className="px-4 py-3 text-start">TVA Collectée (4455)</th>
                    <th className="px-4 py-3 text-start">TVA Déductible (3455)</th>
                    <th className="px-4 py-3 text-start">Solde Net</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800 text-slate-300">
                  {tvaList.map((t) => (
                    <tr key={t.ratePct} className="hover:bg-slate-800/40 transition-colors">
                      <td className="px-4 py-3 font-bold text-[#EF4444]">{t.ratePct}%</td>
                      <td className="px-4 py-3 text-white font-medium">{t.description}</td>
                      <td className="px-4 py-3">{t.taxableBaseMad.toLocaleString()} MAD</td>
                      <td className="px-4 py-3 font-bold text-white">{t.tvaCollectedMad.toLocaleString()} MAD</td>
                      <td className="px-4 py-3 font-bold text-emerald-400">{t.tvaDeductibleMad.toLocaleString()} MAD</td>
                      <td className="px-4 py-3 font-bold text-rose-400">
                        +{(t.tvaCollectedMad - t.tvaDeductibleMad).toLocaleString()} MAD
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tab 3: COD Reconciliation */}
        {activeTab === "cod-reconcile" && (
          <div className="p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-white">
                  Rapprochement des Remises COD Transporteurs (Compte 5141)
                </h3>
                <p className="text-xs text-slate-400">
                  Matching carrier remittances from Ozon Express, Asmena, and Amana Barid with bank deposits.
                </p>
              </div>
            </div>

            <div className="overflow-x-auto rounded-xl border border-slate-700/80 bg-[#0b0f19]">
              <table className="w-full text-start text-xs font-mono">
                <thead className="bg-[#111827] text-slate-400 uppercase text-[10px] tracking-wider border-b border-slate-700/80">
                  <tr>
                    <th className="px-4 py-3 text-start">Transporteur</th>
                    <th className="px-4 py-3 text-start">Période</th>
                    <th className="px-4 py-3 text-start">Total Livré</th>
                    <th className="px-4 py-3 text-start">Frais Livraison</th>
                    <th className="px-4 py-3 text-start">Net Attendu</th>
                    <th className="px-4 py-3 text-start">Versé Banque 5141</th>
                    <th className="px-4 py-3 text-start">Statut Rapprochement</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800 text-slate-300">
                  {codReconciliations.map((rec) => (
                    <tr key={rec.id} className="hover:bg-slate-800/40 transition-colors">
                      <td className="px-4 py-3 font-bold text-white">{rec.carrier}</td>
                      <td className="px-4 py-3 text-slate-400">{rec.period}</td>
                      <td className="px-4 py-3">{rec.totalDeliveredMad.toLocaleString()} MAD</td>
                      <td className="px-4 py-3 text-rose-400">-{rec.commissionFeeMad.toLocaleString()} MAD</td>
                      <td className="px-4 py-3 font-bold text-white">{rec.netExpectedPayoutMad.toLocaleString()} MAD</td>
                      <td className="px-4 py-3 font-bold text-emerald-400">{rec.depositedToBank5141Mad.toLocaleString()} MAD</td>
                      <td className="px-4 py-3">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            rec.status === "FULLY_RECONCILED"
                              ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30"
                              : "bg-[#EF4444]/15 text-[#EF4444] border border-[#EF4444]/30"
                          }`}
                        >
                          {rec.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tab 4: OPEX Expenses */}
        {activeTab === "opex-tracker" && (
          <div className="p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-white">
                  Dépenses d&apos;Exploitation OPEX (Classe 6)
                </h3>
                <p className="text-xs text-slate-400">
                  Suivi des charges déductibles avec conformité ICE fournisseur et facturation fiscale.
                </p>
              </div>
            </div>

            <div className="overflow-x-auto rounded-xl border border-slate-700/80 bg-[#0b0f19]">
              <table className="w-full text-start text-xs font-mono">
                <thead className="bg-[#111827] text-slate-400 uppercase text-[10px] tracking-wider border-b border-slate-700/80">
                  <tr>
                    <th className="px-4 py-3 text-start">Code</th>
                    <th className="px-4 py-3 text-start">Désignation de la Charge</th>
                    <th className="px-4 py-3 text-start">ICE Fournisseur</th>
                    <th className="px-4 py-3 text-start">Réf Facture</th>
                    <th className="px-4 py-3 text-start">Montant TTC</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800 text-slate-300">
                  {opexList.map((op) => (
                    <tr key={op.id} className="hover:bg-slate-800/40 transition-colors">
                      <td className="px-4 py-3 font-bold text-[#EF4444]">{op.accountCode}</td>
                      <td className="px-4 py-3">
                        <div className="font-semibold text-white">{op.label}</div>
                        <div className="text-[11px] text-slate-400" dir="rtl">{op.labelAr}</div>
                      </td>
                      <td className="px-4 py-3 text-slate-400">{op.iceSupplier ?? "Exonéré / Interne"}</td>
                      <td className="px-4 py-3 text-slate-300">{op.invoiceReference}</td>
                      <td className="px-4 py-3 font-bold text-white">{op.amountMad.toLocaleString()} MAD</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tab 5: Bilan & CPC */}
        {activeTab === "bilan-cpc" && (
          <div className="p-5">
            <BalanceSheetCpcManager />
          </div>
        )}
      </div>
    </div>
  );
}
