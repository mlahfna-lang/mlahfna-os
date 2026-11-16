"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Upload,
  FileSpreadsheet,
  CheckCircle2,
  AlertTriangle,
  Building2,
  Search,
  RefreshCw,
  Landmark,
  ShieldCheck,
  Truck,
  Receipt,
  Coins,
  Scale,
  X,
} from "lucide-react";

export interface CarrierReconciliationRecord {
  id: string;
  carrierName: string;
  carrierCode: string;
  deliveredOrdersCount: number;
  expectedAmountMad: number;
  receivedAmountMad: number;
  shippingFeesMad: number;
  returnFeesMad: number;
  netProfitMad: number;
  discrepancyMad: number;
  status: "MATCHED" | "DISCREPANCY" | "PENDING_TRANSFER";
  settlementReference?: string;
  clearedAt?: string;
}

const INITIAL_RECONCILIATION: CarrierReconciliationRecord[] = [
  {
    id: "rec-ozn",
    carrierName: "Ozon Express",
    carrierCode: "OZN",
    deliveredOrdersCount: 1420,
    expectedAmountMad: 485000,
    receivedAmountMad: 485000,
    shippingFeesMad: 42600,
    returnFeesMad: 4800,
    netProfitMad: 437600,
    discrepancyMad: 0,
    status: "MATCHED",
    settlementReference: "VIR-AWB-2026-08912",
    clearedAt: "15 Nov 2026, 11:30",
  },
  {
    id: "rec-amn",
    carrierName: "Amana Express (Barid Al-Maghrib)",
    carrierCode: "AMN",
    deliveredOrdersCount: 980,
    expectedAmountMad: 342000,
    receivedAmountMad: 327800,
    shippingFeesMad: 29400,
    returnFeesMad: 6200,
    netProfitMad: 292200,
    discrepancyMad: -14200,
    status: "DISCREPANCY",
    settlementReference: "VIR-BCP-2026-4410",
    clearedAt: "14 Nov 2026, 16:45",
  },
  {
    id: "rec-spd",
    carrierName: "Speedaf Express",
    carrierCode: "SPD",
    deliveredOrdersCount: 860,
    expectedAmountMad: 298500,
    receivedAmountMad: 298500,
    shippingFeesMad: 23220,
    returnFeesMad: 3800,
    netProfitMad: 271480,
    discrepancyMad: 0,
    status: "MATCHED",
    settlementReference: "VIR-CIH-2026-9018",
    clearedAt: "16 Nov 2026, 09:15",
  },
  {
    id: "rec-asm",
    carrierName: "Asmena Logistics",
    carrierCode: "ASM",
    deliveredOrdersCount: 640,
    expectedAmountMad: 218000,
    receivedAmountMad: 205000,
    shippingFeesMad: 22400,
    returnFeesMad: 5100,
    netProfitMad: 177500,
    discrepancyMad: -13000,
    status: "DISCREPANCY",
    settlementReference: "VIR-AWB-2026-1102",
    clearedAt: "13 Nov 2026, 14:20",
  },
];

export default function CodReconciliationPage() {
  const [records, setRecords] = useState<CarrierReconciliationRecord[]>(INITIAL_RECONCILIATION);
  const [searchQuery, setSearchQuery] = useState("");
  const [isUploadingCsv, setIsUploadingCsv] = useState(false);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [uploadSuccessMessage, setUploadSuccessMessage] = useState<string | null>(null);
  const [selectedRecordForDetail, setSelectedRecordForDetail] =
    useState<CarrierReconciliationRecord | null>(null);

  // Computations
  const totalDelivered = records.reduce((acc, r) => acc + r.deliveredOrdersCount, 0);
  const totalExpected = records.reduce((acc, r) => acc + r.expectedAmountMad, 0);
  const totalReceived = records.reduce((acc, r) => acc + r.receivedAmountMad, 0);
  const totalDiscrepancy = records.reduce((acc, r) => acc + r.discrepancyMad, 0);
  const totalNetProfit = records.reduce((acc, r) => acc + r.netProfitMad, 0);

  const handleSimulateCsvUpload = () => {
    setIsUploadingCsv(true);
    setTimeout(() => {
      setIsUploadingCsv(false);
      setShowUploadModal(false);

      // Reconcile all discrepancies
      setRecords((prev) =>
        prev.map((r) => ({
          ...r,
          receivedAmountMad: r.expectedAmountMad,
          discrepancyMad: 0,
          status: "MATCHED",
          clearedAt: "À l'instant (Reconciled via CSV Statement)",
          settlementReference: `VIR-CLEAR-${Math.floor(100000 + Math.random() * 900000)}`,
        }))
      );

      setUploadSuccessMessage(
        "Relevé bancaire transporteur importé avec succès: 27,200 MAD d'écarts régularisés et lettrés sur le compte 5141 (Attijariwafa Bank)."
      );
      setTimeout(() => setUploadSuccessMessage(null), 6000);
    }, 1500);
  };

  const filteredRecords = records.filter(
    (r) =>
      r.carrierName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.carrierCode.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen w-full bg-[#1B1E2F] text-slate-100 p-4 sm:p-6 lg:p-8 space-y-6 sm:space-y-7 relative overflow-x-hidden selection:bg-[#B51A2B] selection:text-white">
      {/* Sci-Fi Ambient Glow Spheres in the Deep Navy Background */}
      <div className="fixed top-0 left-1/4 w-[520px] h-[520px] bg-[#B51A2B]/10 rounded-full blur-[140px] pointer-events-none -z-10" />
      <div className="fixed bottom-1/4 right-1/4 w-[620px] h-[620px] bg-[#FFA586]/10 rounded-full blur-[160px] pointer-events-none -z-10" />

      {/* TOP EXECUTIVE BANKING HEADER */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 p-5 sm:p-6 rounded-3xl bg-[#242F49]/80 backdrop-blur-xl border border-[#384358] shadow-2xl">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="p-2 rounded-2xl bg-[#FFA586]/15 border border-[#FFA586]/30 text-[#FFA586]">
              <Landmark className="w-5 h-5" />
            </span>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white flex items-center gap-2">
              COD Banking Reconciliation &amp; Finance Clearing
            </h1>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-mono font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
              CGNC Compte 5141 / 3421
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-400">
            Automated Cash-On-Delivery matching • Attijariwafa Bank statement clearing • Carrier settlement audits
          </p>
        </div>

        {/* Action Button: Upload Statement */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setShowUploadModal(true)}
            className="px-5 py-2.5 rounded-2xl bg-[#FFA586] hover:bg-[#FFA586]/90 text-black font-bold text-xs font-mono transition-all duration-150 flex items-center gap-2 cursor-pointer shadow-lg shadow-[#FFA586]/20"
          >
            <Upload className="w-4 h-4" />
            <span>Upload Carrier Statement (CSV)</span>
          </button>
        </div>
      </div>

      {/* TOAST / SUCCESS BANNER */}
      {uploadSuccessMessage && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-4 rounded-2xl bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 text-xs font-mono flex items-center gap-2 shadow-lg"
        >
          <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
          <span>{uploadSuccessMessage}</span>
        </motion.div>
      )}

      {/* EXECUTIVE BANKING KPI CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
        {/* Total Expected COD */}
        <div className="p-5 rounded-3xl bg-[#242F49]/80 backdrop-blur-xl border border-[#384358] shadow-xl space-y-1">
          <div className="text-xs text-slate-400 font-mono uppercase flex items-center justify-between">
            <span>Expected COD (OMS)</span>
            <Receipt className="w-4 h-4 text-[#FFA586]" />
          </div>
          <div className="text-2xl sm:text-3xl font-black font-mono text-white tabular-nums">
            {totalExpected.toLocaleString()}{" "}
            <span className="text-xs text-slate-400 font-normal">MAD</span>
          </div>
          <div className="text-[11px] text-slate-400 font-mono pt-1">
            {totalDelivered.toLocaleString()} colis livrés au total
          </div>
        </div>

        {/* Total Received in Bank */}
        <div className="p-5 rounded-3xl bg-[#242F49]/80 backdrop-blur-xl border border-[#384358] shadow-xl space-y-1">
          <div className="text-xs text-slate-400 font-mono uppercase flex items-center justify-between">
            <span>Received in Bank (5141)</span>
            <Building2 className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl sm:text-3xl font-black font-mono text-emerald-400 tabular-nums">
            {totalReceived.toLocaleString()}{" "}
            <span className="text-xs text-emerald-400/80 font-normal">MAD</span>
          </div>
          <div className="text-[11px] text-emerald-400 font-mono pt-1 flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Attijariwafa Bank &amp; BCP</span>
          </div>
        </div>

        {/* Discrepancy Amount */}
        <div
          className={`p-5 rounded-3xl backdrop-blur-xl border shadow-xl space-y-1 ${
            totalDiscrepancy === 0
              ? "bg-emerald-500/10 border-emerald-500/30"
              : "bg-rose-500/10 border-rose-500/30"
          }`}
        >
          <div className="text-xs font-mono uppercase flex items-center justify-between">
            <span className={totalDiscrepancy === 0 ? "text-emerald-400" : "text-rose-400"}>
              Discrepancy (Écart de Caisse)
            </span>
            <Scale className={`w-4 h-4 ${totalDiscrepancy === 0 ? "text-emerald-400" : "text-rose-400"}`} />
          </div>
          <div
            className={`text-2xl sm:text-3xl font-black font-mono tabular-nums ${
              totalDiscrepancy === 0 ? "text-emerald-300" : "text-rose-400"
            }`}
          >
            {totalDiscrepancy.toLocaleString()}{" "}
            <span className="text-xs font-normal">MAD</span>
          </div>
          <div className="text-[11px] font-mono pt-1">
            {totalDiscrepancy === 0 ? (
              <span className="text-emerald-400 flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" /> 100% Rapproché au Dirham près
              </span>
            ) : (
              <span className="text-rose-400 flex items-center gap-1">
                <AlertTriangle className="w-3.5 h-3.5" /> Rapprochement incomplet (Amana / Asmena)
              </span>
            )}
          </div>
        </div>

        {/* Net Carrier Profit */}
        <div className="p-5 rounded-3xl bg-[#242F49]/80 backdrop-blur-xl border border-[#384358] shadow-xl space-y-1">
          <div className="text-xs text-slate-400 font-mono uppercase flex items-center justify-between">
            <span>Net COD Profit (Holding)</span>
            <Coins className="w-4 h-4 text-[#FFA586]" />
          </div>
          <div className="text-2xl sm:text-3xl font-black font-mono text-[#FFA586] tabular-nums">
            +{totalNetProfit.toLocaleString()}{" "}
            <span className="text-xs text-slate-400 font-normal">MAD</span>
          </div>
          <div className="text-[11px] text-slate-400 font-mono pt-1">
            Après déduction des frais de port et retours
          </div>
        </div>
      </div>

      {/* MAIN RECONCILIATION TABLE */}
      <div className="p-5 sm:p-6 rounded-3xl bg-[#242F49]/80 backdrop-blur-xl border border-[#384358] shadow-2xl space-y-4">
        {/* Table Top Toolbar */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 absolute left-3.5 top-3 text-slate-400" />
            <input
              type="text"
              placeholder="Rechercher par transporteur (Ozon, Amana, Speedaf...)"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-[#1B1E2F]/80 border border-[#384358] rounded-2xl text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-[#FFA586] font-sans"
            />
          </div>

          <div className="flex items-center gap-2 text-xs font-mono text-slate-400">
            <span>Mode Rapprochement:</span>
            <span className="px-2.5 py-1 rounded-xl bg-[#1B1E2F] border border-[#384358] text-[#FFA586] font-bold">
              Automatique &amp; Double Lettrage
            </span>
          </div>
        </div>

        {/* Table Container */}
        <div className="overflow-x-auto rounded-2xl border border-[#384358]/80 bg-[#1B1E2F]/60">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#1B1E2F] text-slate-400 uppercase font-mono text-[11px] border-b border-[#384358]">
              <tr>
                <th className="py-3 px-4">Carrier Name</th>
                <th className="py-3 px-4 text-center">Colis Livrés</th>
                <th className="py-3 px-4 text-right">Expected COD (MAD)</th>
                <th className="py-3 px-4 text-right">Received COD (MAD)</th>
                <th className="py-3 px-4 text-right">Frais Port &amp; Retours</th>
                <th className="py-3 px-4 text-right font-bold text-[#FFA586]">Net Profit (MAD)</th>
                <th className="py-3 px-4 text-center font-bold">Discrepancy</th>
                <th className="py-3 px-4 text-center">Statut Audit</th>
                <th className="py-3 px-3 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#384358]/40">
              {filteredRecords.map((r) => {
                const isMatched = r.discrepancyMad === 0;

                return (
                  <tr
                    key={r.id}
                    className="hover:bg-[#242F49]/70 transition-colors duration-150 font-mono"
                  >
                    {/* Carrier Name */}
                    <td className="py-3.5 px-4 font-sans font-bold text-white">
                      <div className="flex items-center gap-2">
                        <Truck className="w-4 h-4 text-[#FFA586]" />
                        <span>{r.carrierName}</span>
                      </div>
                      <div className="text-[10px] text-slate-400 font-mono mt-0.5">
                        Réf: {r.settlementReference || "Non assigné"}
                      </div>
                    </td>

                    {/* Delivered count */}
                    <td className="py-3.5 px-4 text-center text-slate-300 font-mono font-medium">
                      {r.deliveredOrdersCount.toLocaleString()}
                    </td>

                    {/* Expected Amount */}
                    <td className="py-3.5 px-4 text-right text-white font-bold tabular-nums">
                      {r.expectedAmountMad.toLocaleString()} MAD
                    </td>

                    {/* Received Amount */}
                    <td className="py-3.5 px-4 text-right text-emerald-400 font-bold tabular-nums">
                      {r.receivedAmountMad.toLocaleString()} MAD
                    </td>

                    {/* Shipping + Returns fees */}
                    <td className="py-3.5 px-4 text-right text-rose-400 tabular-nums">
                      -{(r.shippingFeesMad + r.returnFeesMad).toLocaleString()} MAD
                    </td>

                    {/* Net Profit */}
                    <td className="py-3.5 px-4 text-right font-black text-[#FFA586] tabular-nums text-sm">
                      +{r.netProfitMad.toLocaleString()} MAD
                    </td>

                    {/* Discrepancy */}
                    <td className="py-3.5 px-4 text-center">
                      {isMatched ? (
                        <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold font-mono bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          0 MAD (Parfait)
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold font-mono bg-rose-500/20 text-rose-400 border border-rose-500/40 animate-pulse">
                          <AlertTriangle className="w-3.5 h-3.5" />
                          {r.discrepancyMad.toLocaleString()} MAD
                        </span>
                      )}
                    </td>

                    {/* Status Badge */}
                    <td className="py-3.5 px-4 text-center">
                      {isMatched ? (
                        <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                          Rapproché
                        </span>
                      ) : (
                        <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded bg-amber-500/10 text-amber-400 border border-amber-500/20">
                          En Audit
                        </span>
                      )}
                    </td>

                    {/* Action Drilldown */}
                    <td className="py-3.5 px-3 text-center">
                      <button
                        type="button"
                        onClick={() => setSelectedRecordForDetail(r)}
                        className="px-2.5 py-1 rounded-xl bg-[#1B1E2F] hover:bg-[#FFA586] text-slate-300 hover:text-black font-sans font-bold text-xs transition cursor-pointer border border-[#384358]"
                      >
                        Détails
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Table Summary Footer */}
        <div className="pt-3 border-t border-[#384358]/60 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-400 font-mono gap-2">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>Lettrage Bancaire Certifié Attijariwafa Bank (Règlement DGI Simpl-IS)</span>
          </div>
          <div className="text-slate-300 font-bold">
            Total Net Collecté:{" "}
            <span className="text-[#FFA586] tabular-nums">{totalReceived.toLocaleString()} MAD</span>
          </div>
        </div>
      </div>

      {/* MODAL: UPLOAD CARRIER CSV STATEMENT */}
      <AnimatePresence>
        {showUploadModal && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowUploadModal(false)}
              className="fixed inset-0 bg-black/75 backdrop-blur-md z-50 cursor-pointer"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="fixed inset-0 m-auto max-w-lg h-fit p-6 rounded-3xl bg-[#242F49] border border-[#384358] shadow-2xl z-50 text-slate-100 space-y-5"
            >
              <div className="flex items-center justify-between pb-3 border-b border-[#384358]">
                <div className="flex items-center gap-2">
                  <FileSpreadsheet className="w-5 h-5 text-[#FFA586]" />
                  <h3 className="text-base font-bold text-white">
                    Import Relevé Transporteur (CSV / Excel)
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setShowUploadModal(false)}
                  className="p-1.5 rounded-xl bg-[#1B1E2F] hover:bg-slate-700 text-slate-400 hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-3 text-xs text-slate-300">
                <p>
                  Sélectionnez le fichier CSV fourni par <strong>Ozon Express</strong>,{" "}
                  <strong>Amana</strong>, ou <strong>Speedaf</strong> contenant les numéros de suivi et
                  montants encaissés.
                </p>

                {/* Dropzone simulator */}
                <div className="p-8 border-2 border-dashed border-[#384358] hover:border-[#FFA586] rounded-2xl bg-[#1B1E2F]/60 text-center space-y-2 cursor-pointer transition">
                  <Upload className="w-8 h-8 text-[#FFA586] mx-auto animate-bounce" />
                  <div className="font-bold text-white">
                    Cliquez ou glissez-déposez le relevé CSV
                  </div>
                  <div className="text-[11px] text-slate-400 font-mono">
                    Format accepté: .csv, .xlsx (colonnes: tracking_number, cod_collected_mad, fees)
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-[11px] text-emerald-300 font-mono">
                  L&apos;importation automatique effectue le lettrage comptable avec les comptes de
                  trésorerie 5141 et solde automatiquement les écarts en suspens.
                </div>
              </div>

              <div className="pt-2 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowUploadModal(false)}
                  className="px-4 py-2 rounded-xl bg-[#1B1E2F] hover:bg-slate-700 text-slate-300 font-semibold text-xs transition"
                >
                  Annuler
                </button>
                <button
                  type="button"
                  onClick={handleSimulateCsvUpload}
                  disabled={isUploadingCsv}
                  className="px-5 py-2 rounded-xl bg-[#FFA586] hover:bg-[#FFA586]/90 disabled:opacity-50 text-black font-bold text-xs font-mono transition flex items-center gap-2 cursor-pointer shadow-lg shadow-[#FFA586]/20"
                >
                  {isUploadingCsv ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      <span>Rapprochement en cours...</span>
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Lancer le Rapprochement Automatique</span>
                    </>
                  )}
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* MODAL: CARRIER DETAIL DRILLDOWN */}
      <AnimatePresence>
        {selectedRecordForDetail && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedRecordForDetail(null)}
              className="fixed inset-0 bg-black/75 backdrop-blur-md z-50 cursor-pointer"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="fixed inset-0 m-auto max-w-lg h-fit p-6 rounded-3xl bg-[#242F49] border border-[#384358] shadow-2xl z-50 text-slate-100 space-y-4"
            >
              <div className="flex items-center justify-between pb-3 border-b border-[#384358]">
                <div className="flex items-center gap-2">
                  <Truck className="w-5 h-5 text-[#FFA586]" />
                  <h3 className="text-base font-bold text-white">
                    {selectedRecordForDetail.carrierName} — Bordereau Rapproché
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedRecordForDetail(null)}
                  className="p-1.5 rounded-xl bg-[#1B1E2F] hover:bg-slate-700 text-slate-400 hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-3 text-xs font-mono">
                <div className="grid grid-cols-2 gap-2 p-3 rounded-2xl bg-[#1B1E2F]">
                  <div>
                    <span className="text-slate-400 block text-[10px]">Colis Livrés:</span>
                    <span className="text-white font-bold text-sm">
                      {selectedRecordForDetail.deliveredOrdersCount} colis
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px]">Réf Virement:</span>
                    <span className="text-[#FFA586] font-bold text-sm">
                      {selectedRecordForDetail.settlementReference || "En Attente"}
                    </span>
                  </div>
                </div>

                <div className="space-y-1.5 p-3 rounded-2xl bg-[#1B1E2F]">
                  <div className="flex justify-between text-slate-300">
                    <span>Montant Théorique (Expected):</span>
                    <span className="text-white font-bold">
                      {selectedRecordForDetail.expectedAmountMad.toLocaleString()} MAD
                    </span>
                  </div>
                  <div className="flex justify-between text-emerald-400">
                    <span>Montant Reçu en Banque:</span>
                    <span className="font-bold">
                      {selectedRecordForDetail.receivedAmountMad.toLocaleString()} MAD
                    </span>
                  </div>
                  <div className="flex justify-between text-rose-400">
                    <span>Frais de Livraison Retenus:</span>
                    <span>-{selectedRecordForDetail.shippingFeesMad.toLocaleString()} MAD</span>
                  </div>
                  <div className="flex justify-between text-rose-400">
                    <span>Frais Retours Retenus:</span>
                    <span>-{selectedRecordForDetail.returnFeesMad.toLocaleString()} MAD</span>
                  </div>
                  <div className="pt-2 border-t border-[#384358] flex justify-between font-bold text-base text-[#FFA586]">
                    <span>Bénéfice Net Transporteur:</span>
                    <span>+{selectedRecordForDetail.netProfitMad.toLocaleString()} MAD</span>
                  </div>
                </div>
              </div>

              <div className="pt-2 flex justify-end">
                <button
                  type="button"
                  onClick={() => setSelectedRecordForDetail(null)}
                  className="px-5 py-2 rounded-xl bg-[#384358] hover:bg-slate-700 text-white font-bold text-xs"
                >
                  Fermer
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
