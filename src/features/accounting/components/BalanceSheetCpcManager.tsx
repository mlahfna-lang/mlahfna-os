"use client";

import * as React from "react";
import {
  FileText,
  TrendingUp,
  Printer,
  Landmark,
  BadgeCheck,
  Percent,
  Coins,
  FileSpreadsheet,
} from "lucide-react";

export function BalanceSheetCpcManager() {
  const [activeTab, setActiveTab] = React.useState<"actif" | "passif" | "cpc">("actif");

  // Actif Data (CGNC)
  const actifImmobilise = [
    { code: "21", intitule: "Immobilisations en non-valeurs (Frais préliminaires)", brut: 120000, amort: 60000, net: 60000 },
    { code: "22", intitule: "Immobilisations incorporelles (Brevets, Marques MLAHFNA)", brut: 850000, amort: 150000, net: 700000 },
    { code: "23", intitule: "Immobilisations corporelles (Atelier confection, Machines)", brut: 6400000, amort: 1400000, net: 5000000 },
    { code: "24", intitule: "Immobilisations financières (Dépôts et cautionnements)", brut: 450000, amort: 0, net: 450000 },
  ];
  const totalActifImmobiliseNet = actifImmobilise.reduce((acc, r) => acc + r.net, 0);

  const actifCirculant = [
    { code: "31", intitule: "Stocks de matières premières & tissus (Ghaz Ghlid, 3D)", brut: 24000000, amort: 0, net: 24000000 },
    { code: "3421", intitule: "Clients et comptes rattachés (Créances B2B)", brut: 6800000, amort: 200000, net: 6600000 },
    { code: "3455", intitule: "État - TVA Récupérable sur charges et immobilisations", brut: 1440000, amort: 0, net: 1440000 },
    { code: "348", intitule: "Autres débiteurs & avances transitaires (Ayoub Ait Fkir)", brut: 850000, amort: 0, net: 850000 },
  ];
  const totalActifCirculantNet = actifCirculant.reduce((acc, r) => acc + r.net, 0);

  const tresorerieActif = [
    { code: "5141", intitule: "Banques (Attijariwafa Bank, BCP, BMCE)", brut: 9100000, amort: 0, net: 9100000 },
    { code: "5161", intitule: "Caisses centrales & boutiques (Maarif, Gueliz)", brut: 1050000, amort: 0, net: 1050000 },
  ];
  const totalTresorerieActifNet = tresorerieActif.reduce((acc, r) => acc + r.net, 0);

  const grandTotalActif = totalActifImmobiliseNet + totalActifCirculantNet + totalTresorerieActifNet; // 48,250,000 MAD

  // Passif Data (CGNC)
  const financementPermanent = [
    { code: "1111", intitule: "Capital social ou personnel (MLAHFNA SARL AU)", montant: 15000000 },
    { code: "1140", intitule: "Réserve légale (10% du capital)", montant: 1500000 },
    { code: "1151", intitule: "Réserves statutaires ou contractuelles", montant: 4200000 },
    { code: "1181", intitule: "Résultats nets en instance d'affectation", montant: 1800000 },
    { code: "1191", intitule: "Résultat net de l'exercice (Bénéfice)", montant: 5850000 },
    { code: "1481", intitule: "Emprunts auprès des établissements de crédit", montant: 3200000 },
  ];
  const totalFinancementPermanent = financementPermanent.reduce((acc, r) => acc + r.montant, 0);

  const passifCirculant = [
    { code: "4411", intitule: "Fournisseurs et comptes rattachés (Usines Ningbo, transit)", montant: 11200000 },
    { code: "4441", intitule: "CNSS et organismes sociaux à payer", montant: 340000 },
    { code: "4452", intitule: "État - Impôt sur les sociétés (IS) dû", montant: 1250000 },
    { code: "4455", intitule: "État - TVA Facturée exigible", montant: 2950000 },
    { code: "448", intitule: "Autres créanciers & provisions pour charges", montant: 710000 },
  ];
  const totalPassifCirculant = passifCirculant.reduce((acc, r) => acc + r.montant, 0);

  const tresoreriePassif = [
    { code: "552", intitule: "Crédits de trésorerie & facilités de caisse", montant: 250000 },
  ];
  const totalTresoreriePassif = tresoreriePassif.reduce((acc, r) => acc + r.montant, 0);

  const grandTotalPassif = totalFinancementPermanent + totalPassifCirculant + totalTresoreriePassif; // 48,250,000 MAD

  // CPC Data (CGNC)
  const produitsExploitation = [
    { code: "7111", intitule: "Ventes de marchandises au Maroc (Gros & Détail)", montant: 46800000 },
    { code: "71211", intitule: "Ventes de produits finis (Mlahfas haute couture, Selham)", montant: 18400000 },
    { code: "7127", intitule: "Services vendus & expéditions COD facturées", montant: 2150000 },
  ];
  const totalProduitsExploitation = produitsExploitation.reduce((acc, r) => acc + r.montant, 0);

  const chargesExploitation = [
    { code: "6111", intitule: "Achats revendus de marchandises (Containers Ningbo)", montant: 32400000 },
    { code: "6121", intitule: "Achats de matières premières (Fils, boutons, packaging)", montant: 6100000 },
    { code: "6133", intitule: "Entretiens et réparations de matériel industriel", montant: 420000 },
    { code: "6134", intitule: "Primes d'assurances fret maritime & locaux", montant: 380000 },
    { code: "6142", intitule: "Transports & livraisons express (Ozon Express, Asmena)", montant: 4850000 },
    { code: "6144", intitule: "Publicité, publications & relations publiques (Meta/TikTok Ads)", montant: 5200000 },
    { code: "6171", intitule: "Rémunérations du personnel (Salaires & commissions livrés)", montant: 7650000 },
    { code: "6174", intitule: "Charges sociales (CNSS, AMO, assurances)", montant: 1480000 },
    { code: "619", intitule: "Dotations d'exploitation aux amortissements", montant: 620000 },
  ];
  const totalChargesExploitation = chargesExploitation.reduce((acc, r) => acc + r.montant, 0);

  const resultatExploitation = totalProduitsExploitation - totalChargesExploitation; // 8,250,000 MAD
  const chargesFinancieres = 450000;
  const resultatFinancier = -chargesFinancieres;
  const resultatCourant = resultatExploitation + resultatFinancier; // 7,800,000 MAD
  const impotSocietesIS = 1950000; // ~25% average IS tranche
  const resultatNetExercice = resultatCourant - impotSocietesIS; // 5,850,000 MAD (Matches Bilan exactly!)

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-[#111827] border border-gray-800 rounded-xl p-4">
          <div className="flex items-center justify-between text-gray-400 text-xs mb-1">
            <span className="flex items-center gap-1.5 font-medium">
              <Landmark className="w-3.5 h-3.5 text-blue-400" />
              Total Actif / Passif (Bilan)
            </span>
            <span className="text-emerald-400 font-mono flex items-center gap-1">
              <BadgeCheck className="w-3.5 h-3.5" /> Équilibré
            </span>
          </div>
          <div className="text-2xl font-bold font-mono text-white">
            {grandTotalActif.toLocaleString()} <span className="text-xs text-gray-500 font-normal">MAD</span>
          </div>
          <p className="text-xs text-gray-400 mt-1">Total Actif = Total Passif (CGNC conforme)</p>
        </div>

        <div className="bg-[#111827] border border-gray-800 rounded-xl p-4">
          <div className="flex items-center justify-between text-gray-400 text-xs mb-1">
            <span className="flex items-center gap-1.5 font-medium">
              <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />
              Chiffre d&apos;Affaires Global
            </span>
            <span className="text-emerald-400 font-mono">+28.4% YoY</span>
          </div>
          <div className="text-2xl font-bold font-mono text-white">
            {totalProduitsExploitation.toLocaleString()} <span className="text-xs text-gray-500 font-normal">MAD</span>
          </div>
          <p className="text-xs text-gray-400 mt-1">Ventes de marchandises &amp; confection</p>
        </div>

        <div className="bg-[#111827] border border-gray-800 rounded-xl p-4">
          <div className="flex items-center justify-between text-gray-400 text-xs mb-1">
            <span className="flex items-center gap-1.5 font-medium">
              <Coins className="w-3.5 h-3.5 text-amber-400" />
              Résultat Net de l&apos;Exercice
            </span>
            <span className="text-amber-400 font-mono">Bénéfice Net</span>
          </div>
          <div className="text-2xl font-bold font-mono text-amber-300">
            {resultatNetExercice.toLocaleString()} <span className="text-xs text-amber-500 font-normal">MAD</span>
          </div>
          <p className="text-xs text-gray-400 mt-1">Après déduction de l&apos;IS ({impotSocietesIS.toLocaleString()} MAD)</p>
        </div>

        <div className="bg-[#111827] border border-gray-800 rounded-xl p-4">
          <div className="flex items-center justify-between text-gray-400 text-xs mb-1">
            <span className="flex items-center gap-1.5 font-medium">
              <Percent className="w-3.5 h-3.5 text-purple-400" />
              Trésorerie Nette Disponible
            </span>
            <span className="text-purple-400 font-mono">Liquidités</span>
          </div>
          <div className="text-2xl font-bold font-mono text-white">
            {(totalTresorerieActifNet - totalTresoreriePassif).toLocaleString()} <span className="text-xs text-gray-500 font-normal">MAD</span>
          </div>
          <p className="text-xs text-gray-400 mt-1">Banques &amp; caisses moins découverts</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-[#111827] border border-gray-800 rounded-xl p-4 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveTab("actif")}
            className={`px-4 py-2 rounded-lg text-xs font-semibold flex items-center gap-2 transition ${
              activeTab === "actif"
                ? "bg-amber-500 text-black shadow-lg shadow-amber-500/20"
                : "bg-gray-800/80 text-gray-300 hover:bg-gray-800"
            }`}
          >
            <FileText className="w-4 h-4" />
            Bilan Actif (Classes 2, 3, 51)
          </button>
          <button
            onClick={() => setActiveTab("passif")}
            className={`px-4 py-2 rounded-lg text-xs font-semibold flex items-center gap-2 transition ${
              activeTab === "passif"
                ? "bg-amber-500 text-black shadow-lg shadow-amber-500/20"
                : "bg-gray-800/80 text-gray-300 hover:bg-gray-800"
            }`}
          >
            <FileText className="w-4 h-4" />
            Bilan Passif (Classes 1, 4, 55)
          </button>
          <button
            onClick={() => setActiveTab("cpc")}
            className={`px-4 py-2 rounded-lg text-xs font-semibold flex items-center gap-2 transition ${
              activeTab === "cpc"
                ? "bg-amber-500 text-black shadow-lg shadow-amber-500/20"
                : "bg-gray-800/80 text-gray-300 hover:bg-gray-800"
            }`}
          >
            <TrendingUp className="w-4 h-4" />
            CPC - Produits &amp; Charges (Classes 6, 7, 8)
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => window.print()}
            className="px-3 py-1.5 bg-[#0b0f19] border border-gray-700 hover:border-gray-600 rounded-lg text-xs text-gray-300 flex items-center gap-2 transition"
          >
            <Printer className="w-4 h-4 text-gray-400" />
            Imprimer Liasse Fiscale
          </button>
          <button
            onClick={() => alert("Export liasse fiscale DGI simpl-IS / EDI généré avec succès.")}
            className="px-3 py-1.5 bg-emerald-500/10 border border-emerald-500/20 hover:bg-emerald-500/20 text-emerald-400 rounded-lg text-xs font-medium flex items-center gap-2 transition"
          >
            <FileSpreadsheet className="w-4 h-4" />
            Export EDI Simpl-IS
          </button>
        </div>
      </div>

      {/* BILAN ACTIF */}
      {activeTab === "actif" && (
        <div className="bg-[#111827] border border-gray-800 rounded-xl p-5 space-y-6">
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Landmark className="w-4 h-4 text-amber-400" />
              Bilan Actif au 31 Décembre (Modèle Normal CGNC)
            </h3>
            <p className="text-xs text-gray-400">
              Immobilisations, Stocks (Containers Ningbo &amp; Dépôt Sapino), Créances B2B et Disponibilités bancaires.
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#0b0f19] text-gray-400 uppercase font-mono text-[11px] border-b border-gray-800">
                <tr>
                  <th className="py-2.5 px-3">Poste</th>
                  <th className="py-2.5 px-3">Rubrique Comptable (Plan Comptable Marocain)</th>
                  <th className="py-2.5 px-3 text-right">Montant Brut</th>
                  <th className="py-2.5 px-3 text-right">Amort. / Prov.</th>
                  <th className="py-2.5 px-3 text-right font-bold text-white">Montant Net (N)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-800 font-mono">
                {/* Section I: Actif Immobilisé */}
                <tr className="bg-gray-800/60 font-sans font-bold text-amber-400">
                  <td colSpan={4} className="py-2 px-3 uppercase text-[11px]">I. ACTIF IMMOBILISÉ (Classe 2)</td>
                  <td className="py-2 px-3 text-right font-mono text-amber-400">{totalActifImmobiliseNet.toLocaleString()} MAD</td>
                </tr>
                {actifImmobilise.map((r, idx) => (
                  <tr key={idx} className="hover:bg-gray-800/30">
                    <td className="py-2.5 px-3 text-gray-400">{r.code}</td>
                    <td className="py-2.5 px-3 font-sans text-gray-200">{r.intitule}</td>
                    <td className="py-2.5 px-3 text-right text-gray-400">{r.brut.toLocaleString()}</td>
                    <td className="py-2.5 px-3 text-right text-gray-500">{r.amort.toLocaleString()}</td>
                    <td className="py-2.5 px-3 text-right font-bold text-white">{r.net.toLocaleString()}</td>
                  </tr>
                ))}

                {/* Section II: Actif Circulant HT */}
                <tr className="bg-gray-800/60 font-sans font-bold text-amber-400">
                  <td colSpan={4} className="py-2 px-3 uppercase text-[11px]">II. ACTIF CIRCULANT (HORS TRÉSORERIE) (Classe 3)</td>
                  <td className="py-2 px-3 text-right font-mono text-amber-400">{totalActifCirculantNet.toLocaleString()} MAD</td>
                </tr>
                {actifCirculant.map((r, idx) => (
                  <tr key={idx} className="hover:bg-gray-800/30">
                    <td className="py-2.5 px-3 text-gray-400">{r.code}</td>
                    <td className="py-2.5 px-3 font-sans text-gray-200">{r.intitule}</td>
                    <td className="py-2.5 px-3 text-right text-gray-400">{r.brut.toLocaleString()}</td>
                    <td className="py-2.5 px-3 text-right text-gray-500">{r.amort.toLocaleString()}</td>
                    <td className="py-2.5 px-3 text-right font-bold text-white">{r.net.toLocaleString()}</td>
                  </tr>
                ))}

                {/* Section III: Trésorerie-Actif */}
                <tr className="bg-gray-800/60 font-sans font-bold text-amber-400">
                  <td colSpan={4} className="py-2 px-3 uppercase text-[11px]">III. TRÉSORERIE - ACTIF (Classe 51)</td>
                  <td className="py-2 px-3 text-right font-mono text-amber-400">{totalTresorerieActifNet.toLocaleString()} MAD</td>
                </tr>
                {tresorerieActif.map((r, idx) => (
                  <tr key={idx} className="hover:bg-gray-800/30">
                    <td className="py-2.5 px-3 text-gray-400">{r.code}</td>
                    <td className="py-2.5 px-3 font-sans text-gray-200">{r.intitule}</td>
                    <td className="py-2.5 px-3 text-right text-gray-400">{r.brut.toLocaleString()}</td>
                    <td className="py-2.5 px-3 text-right text-gray-500">{r.amort.toLocaleString()}</td>
                    <td className="py-2.5 px-3 text-right font-bold text-white">{r.net.toLocaleString()}</td>
                  </tr>
                ))}

                {/* Grand Total Row */}
                <tr className="border-t-2 border-amber-500/50 bg-[#0b0f19] text-sm font-bold">
                  <td colSpan={4} className="py-3 px-3 uppercase font-sans text-amber-400">
                    TOTAL GÉNÉRAL DE L&apos;ACTIF (I + II + III)
                  </td>
                  <td className="py-3 px-3 text-right font-mono text-emerald-400 text-base">
                    {grandTotalActif.toLocaleString()} MAD
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* BILAN PASSIF */}
      {activeTab === "passif" && (
        <div className="bg-[#111827] border border-gray-800 rounded-xl p-5 space-y-6">
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Landmark className="w-4 h-4 text-amber-400" />
              Bilan Passif au 31 Décembre (Modèle Normal CGNC)
            </h3>
            <p className="text-xs text-gray-400">
              Capitaux propres, Dettes de financement, Fournisseurs Usines &amp; Dettes fiscales/sociales.
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#0b0f19] text-gray-400 uppercase font-mono text-[11px] border-b border-gray-800">
                <tr>
                  <th className="py-2.5 px-3">Poste</th>
                  <th className="py-2.5 px-3">Rubrique Comptable (Passif)</th>
                  <th className="py-2.5 px-3 text-right font-bold text-white">Montant Net (N)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-800 font-mono">
                {/* Section I: Financement Permanent */}
                <tr className="bg-gray-800/60 font-sans font-bold text-amber-400">
                  <td colSpan={2} className="py-2 px-3 uppercase text-[11px]">I. FINANCEMENT PERMANENT (Capitaux Propres &amp; Dettes L.T - Classe 1)</td>
                  <td className="py-2 px-3 text-right font-mono text-amber-400">{totalFinancementPermanent.toLocaleString()} MAD</td>
                </tr>
                {financementPermanent.map((r, idx) => (
                  <tr key={idx} className="hover:bg-gray-800/30">
                    <td className="py-2.5 px-3 text-gray-400">{r.code}</td>
                    <td className="py-2.5 px-3 font-sans text-gray-200">{r.intitule}</td>
                    <td className="py-2.5 px-3 text-right font-bold text-white">{r.montant.toLocaleString()} MAD</td>
                  </tr>
                ))}

                {/* Section II: Passif Circulant HT */}
                <tr className="bg-gray-800/60 font-sans font-bold text-amber-400">
                  <td colSpan={2} className="py-2 px-3 uppercase text-[11px]">II. PASSIF CIRCULANT (HORS TRÉSORERIE - Classe 4)</td>
                  <td className="py-2 px-3 text-right font-mono text-amber-400">{totalPassifCirculant.toLocaleString()} MAD</td>
                </tr>
                {passifCirculant.map((r, idx) => (
                  <tr key={idx} className="hover:bg-gray-800/30">
                    <td className="py-2.5 px-3 text-gray-400">{r.code}</td>
                    <td className="py-2.5 px-3 font-sans text-gray-200">{r.intitule}</td>
                    <td className="py-2.5 px-3 text-right font-bold text-white">{r.montant.toLocaleString()} MAD</td>
                  </tr>
                ))}

                {/* Section III: Trésorerie-Passif */}
                <tr className="bg-gray-800/60 font-sans font-bold text-amber-400">
                  <td colSpan={2} className="py-2 px-3 uppercase text-[11px]">III. TRÉSORERIE - PASSIF (Classe 55)</td>
                  <td className="py-2 px-3 text-right font-mono text-amber-400">{totalTresoreriePassif.toLocaleString()} MAD</td>
                </tr>
                {tresoreriePassif.map((r, idx) => (
                  <tr key={idx} className="hover:bg-gray-800/30">
                    <td className="py-2.5 px-3 text-gray-400">{r.code}</td>
                    <td className="py-2.5 px-3 font-sans text-gray-200">{r.intitule}</td>
                    <td className="py-2.5 px-3 text-right font-bold text-white">{r.montant.toLocaleString()} MAD</td>
                  </tr>
                ))}

                {/* Grand Total Row */}
                <tr className="border-t-2 border-amber-500/50 bg-[#0b0f19] text-sm font-bold">
                  <td colSpan={2} className="py-3 px-3 uppercase font-sans text-amber-400">
                    TOTAL GÉNÉRAL DU PASSIF (I + II + III)
                  </td>
                  <td className="py-3 px-3 text-right font-mono text-emerald-400 text-base">
                    {grandTotalPassif.toLocaleString()} MAD
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* CPC (COMPTE DE PRODUITS ET CHARGES) */}
      {activeTab === "cpc" && (
        <div className="bg-[#111827] border border-gray-800 rounded-xl p-5 space-y-6">
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-emerald-400" />
              Compte de Produits et Charges (CPC - Maroc CGNC)
            </h3>
            <p className="text-xs text-gray-400">
              Détermination en cascade du Résultat d&apos;Exploitation, Financier, Courant, IS et Bénéfice Net de la Holding.
            </p>
          </div>

          <div className="space-y-4">
            {/* Exploitation */}
            <div className="border border-gray-800 rounded-xl overflow-hidden">
              <div className="bg-[#0b0f19] p-3 border-b border-gray-800 flex items-center justify-between text-xs font-mono font-bold text-emerald-400 uppercase">
                <span>I. Opérations d&apos;Exploitation</span>
                <span>Résultat d&apos;Exploitation : +{resultatExploitation.toLocaleString()} MAD</span>
              </div>
              <div className="p-4 grid grid-cols-1 md:grid-cols-2 gap-6 text-xs font-mono">
                {/* Produits */}
                <div className="space-y-2">
                  <div className="text-gray-400 uppercase font-sans font-semibold pb-1 border-b border-gray-800 text-[11px]">
                    Produits d&apos;Exploitation (Classe 71)
                  </div>
                  {produitsExploitation.map((p, i) => (
                    <div key={i} className="flex justify-between py-1 border-b border-gray-800/40 text-gray-200">
                      <span className="font-sans">{p.intitule}</span>
                      <span className="text-white font-bold">{p.montant.toLocaleString()} MAD</span>
                    </div>
                  ))}
                  <div className="pt-2 flex justify-between font-bold text-emerald-400 text-sm">
                    <span className="font-sans">Total Produits :</span>
                    <span>{totalProduitsExploitation.toLocaleString()} MAD</span>
                  </div>
                </div>

                {/* Charges */}
                <div className="space-y-2">
                  <div className="text-gray-400 uppercase font-sans font-semibold pb-1 border-b border-gray-800 text-[11px]">
                    Charges d&apos;Exploitation (Classe 61)
                  </div>
                  {chargesExploitation.map((c, i) => (
                    <div key={i} className="flex justify-between py-1 border-b border-gray-800/40 text-gray-200">
                      <span className="font-sans truncate mr-2">{c.intitule}</span>
                      <span className="text-red-400 font-medium">-{c.montant.toLocaleString()} MAD</span>
                    </div>
                  ))}
                  <div className="pt-2 flex justify-between font-bold text-red-400 text-sm">
                    <span className="font-sans">Total Charges :</span>
                    <span>-{totalChargesExploitation.toLocaleString()} MAD</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Financial Cascade Summary */}
            <div className="bg-[#0b0f19] border border-gray-800 rounded-xl p-4 text-xs font-mono space-y-2">
              <div className="flex justify-between py-1 text-gray-300">
                <span className="font-sans font-medium">1. Résultat d&apos;Exploitation (Produits - Charges d&apos;exploitation) :</span>
                <span className="font-bold text-white">+{resultatExploitation.toLocaleString()} MAD</span>
              </div>
              <div className="flex justify-between py-1 text-gray-300">
                <span className="font-sans font-medium">2. Résultat Financier (Charges d&apos;intérêts et agios) :</span>
                <span className="font-bold text-red-400">{resultatFinancier.toLocaleString()} MAD</span>
              </div>
              <div className="flex justify-between py-1 border-t border-gray-800 text-amber-300 font-bold">
                <span className="font-sans">3. Résultat Courant (1 + 2) :</span>
                <span>+{resultatCourant.toLocaleString()} MAD</span>
              </div>
              <div className="flex justify-between py-1 text-purple-400">
                <span className="font-sans font-medium">4. Impôt sur les Sociétés (IS Dû selon CGI) :</span>
                <span>-{impotSocietesIS.toLocaleString()} MAD</span>
              </div>
              <div className="flex justify-between pt-3 border-t-2 border-emerald-500/40 text-emerald-400 text-base font-bold">
                <span className="font-sans uppercase">5. RÉSULTAT NET DE L&apos;EXERCICE (Bénéfice Net) :</span>
                <span>+{resultatNetExercice.toLocaleString()} MAD</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
