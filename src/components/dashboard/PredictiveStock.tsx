"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Sparkles,
  CheckCircle2,
  RefreshCw,
  Building2,
  Zap,
  Clock,
  ShieldCheck,
  PackageCheck,
} from "lucide-react";

export interface StockPrediction {
  id: string;
  branch: string;
  city: string;
  branchManager: string;
  productName: string;
  sku: string;
  currentStock: number;
  recommendedTransfer: number;
  salesVelocityPerDay: number;
  daysUntilStockout: number;
  urgencyLevel: "CRITICAL" | "HIGH" | "OPTIMAL";
  reasoning: string;
  estimatedRevenueImpactMad: number;
}

const PREDICTIVE_STOCK_RECOMMENDATIONS: StockPrediction[] = [
  {
    id: "pred-1",
    branch: "Casablanca Maârif Hub",
    city: "Casablanca",
    branchManager: "Youssef Fassi",
    productName: "Mlahfa Al-Mehjer (Écru Royal)",
    sku: "MLH-MHJ-70",
    currentStock: 18,
    recommendedTransfer: 200,
    salesVelocityPerDay: 32,
    daysUntilStockout: 1.2,
    urgencyLevel: "CRITICAL",
    reasoning:
      "Casablanca branch needs +200 units of 'Melhfa Mahjar' for next week based on current sales velocity and Friday prayer surge.",
    estimatedRevenueImpactMad: 18000,
  },
  {
    id: "pred-2",
    branch: "Marrakech Guéliz Boutique",
    city: "Marrakech",
    branchManager: "Salma Bennani",
    productName: "Mlahfa Ghaz Ghlid (Bleu Indigo)",
    sku: "MLH-GHZ-50",
    currentStock: 25,
    recommendedTransfer: 150,
    salesVelocityPerDay: 24,
    daysUntilStockout: 2.1,
    urgencyLevel: "HIGH",
    reasoning:
      "Marrakech Guéliz branch requires +150 units ahead of tourist weekend footfall and VIP bridal orders.",
    estimatedRevenueImpactMad: 10500,
  },
  {
    id: "pred-3",
    branch: "Laâyoune Central Depot",
    city: "Laâyoune",
    branchManager: "Brahim Mlahfna",
    productName: "Turkish 3D Textured Voile",
    sku: "MLH-TRK-60",
    currentStock: 40,
    recommendedTransfer: 120,
    salesVelocityPerDay: 18,
    daysUntilStockout: 3.5,
    urgencyLevel: "OPTIMAL",
    reasoning:
      "Laâyoune wholesale cluster requires +120 units to fulfill confirmed B2B pre-orders from Smara & Dakhla.",
    estimatedRevenueImpactMad: 9600,
  },
];

export interface PredictiveStockProps {
  className?: string;
  onTransferGenerated?: (transferRef: string) => void;
}

export function PredictiveStock({
  className = "",
  onTransferGenerated,
}: PredictiveStockProps) {
  const [selectedPrediction, setSelectedPrediction] = useState<StockPrediction>(
    PREDICTIVE_STOCK_RECOMMENDATIONS[0]!
  );
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedTransfers, setGeneratedTransfers] = useState<Record<string, string>>({});

  const handleGenerateTransfer = (prediction: StockPrediction) => {
    setIsGenerating(true);
    setTimeout(() => {
      setIsGenerating(false);
      const transferRef = `TRF-${prediction.city.substring(0, 3).toUpperCase()}-2026-${Math.floor(
        1000 + Math.random() * 9000
      )}`;

      setGeneratedTransfers((prev) => ({
        ...prev,
        [prediction.id]: transferRef,
      }));

      if (onTransferGenerated) {
        onTransferGenerated(transferRef);
      }
    }, 1000);
  };

  const getUrgencyBadge = (level: StockPrediction["urgencyLevel"]) => {
    switch (level) {
      case "CRITICAL":
        return {
          bg: "bg-rose-500/15",
          text: "text-rose-400",
          border: "border-rose-500/30",
          dot: "bg-rose-400 animate-pulse",
          label: "Rupture Imminente (Critique)",
        };
      case "HIGH":
        return {
          bg: "bg-[#A4C639]/15",
          text: "text-[#A4C639]",
          border: "border-[#A4C639]/30",
          dot: "bg-[#A4C639]/15",
          label: "Stock Faible (Élevé)",
        };
      case "OPTIMAL":
      default:
        return {
          bg: "bg-emerald-500/15",
          text: "text-emerald-400",
          border: "border-emerald-500/30",
          dot: "bg-emerald-400",
          label: "Réappro B2B Anticipé",
        };
    }
  };

  const currentUrgency = getUrgencyBadge(selectedPrediction.urgencyLevel);
  const isTransferred = Boolean(generatedTransfers[selectedPrediction.id]);

  return (
    <div
      className={`bg-[#242F49]/80 backdrop-blur-xl border border-[#384358] rounded-3xl p-5 sm:p-6 shadow-2xl relative overflow-hidden flex flex-col justify-between gap-5 ${className}`}
    >
      {/* Decorative ambient subtle AI glows */}
      <div className="absolute top-0 right-0 w-72 h-72 bg-[#A4C639]/10 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-72 h-72 bg-[#4C621A]/10 rounded-full blur-[100px] pointer-events-none" />

      {/* TOP HEADER: TITLE & LIVE AI BADGE */}
      <div className="flex items-start justify-between gap-3 pb-3 border-b border-[#384358]/60 relative z-10">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-2xl bg-[#A4C639]/15 border border-[#A4C639]/30 text-[#A4C639]">
              <Sparkles className="w-4 h-4" />
            </span>
            <h3 className="text-base sm:text-lg font-bold text-white tracking-tight flex items-center gap-2">
              Predictive Inventory AI
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 font-mono">
                Prophet v3.2 Live
              </span>
            </h3>
          </div>
          <p className="text-xs text-slate-400">
            Real-time branch velocity analysis &amp; automated Sapino replenishment suggestions
          </p>
        </div>

        {/* Selected Prediction Urgency Pill */}
        <span
          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold font-mono border ${currentUrgency.bg} ${currentUrgency.text} ${currentUrgency.border} shrink-0`}
        >
          <span className={`w-1.5 h-1.5 rounded-full ${currentUrgency.dot}`} />
          {currentUrgency.label}
        </span>
      </div>

      {/* BRANCH PREDICTION SWITCHER TABS */}
      <div className="grid grid-cols-3 gap-2 relative z-10">
        {PREDICTIVE_STOCK_RECOMMENDATIONS.map((p) => {
          const isSelected = selectedPrediction.id === p.id;
          const hasTransfer = Boolean(generatedTransfers[p.id]);

          return (
            <button
              key={p.id}
              onClick={() => setSelectedPrediction(p)}
              className={`p-2.5 rounded-2xl border text-left transition-all cursor-pointer relative overflow-hidden ${
                isSelected
                  ? "bg-[#1B1E2F] border-[#A4C639] shadow-lg shadow-[#A4C639]/10"
                  : "bg-[#1B1E2F]/60 border-[#384358]/80 hover:bg-[#1B1E2F]/90 text-slate-400"
              }`}
            >
              <div className="flex items-center justify-between">
                <span className={`text-xs font-bold ${isSelected ? "text-white" : "text-slate-300"}`}>
                  {p.city}
                </span>
                {hasTransfer ? (
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                ) : (
                  <span
                    className={`text-[10px] font-mono px-1.5 py-0.2 rounded ${
                      p.urgencyLevel === "CRITICAL"
                        ? "text-rose-400 bg-rose-500/10"
                        : "text-[#A4C639] bg-[#A4C639]/10"
                    }`}
                  >
                    +{p.recommendedTransfer}
                  </span>
                )}
              </div>
              <div className="text-[10px] text-slate-400 truncate mt-0.5">
                {p.productName}
              </div>
            </button>
          );
        })}
      </div>

      {/* ACTIVE PREDICTION CARD (GLOWING GLASS) */}
      <AnimatePresence mode="wait">
        <motion.div
          key={selectedPrediction.id}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.18 }}
          className="p-4 sm:p-5 rounded-2xl bg-[#1B1E2F]/90 border border-[#384358] space-y-4 relative z-10 shadow-xl"
        >
          {/* Main Recommendation Text Callout */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs text-slate-400 font-mono">
              <span className="flex items-center gap-1.5 text-[#A4C639]">
                <Building2 className="w-3.5 h-3.5" />
                {selectedPrediction.branch}
              </span>
              <span>Manager: {selectedPrediction.branchManager}</span>
            </div>

            <p className="text-sm sm:text-base font-medium text-white leading-snug">
              &ldquo;{selectedPrediction.reasoning}&rdquo;
            </p>
          </div>

          {/* Metrics Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-2 border-t border-[#384358]/70">
            {/* Current Stock */}
            <div className="p-2.5 rounded-xl bg-[#242F49]/70 border border-[#384358]/80 text-xs">
              <div className="text-slate-400 text-[10px] font-mono uppercase">Stock Actuel</div>
              <div className="font-mono text-base font-bold text-rose-400 tabular-nums mt-0.5">
                {selectedPrediction.currentStock}{" "}
                <span className="text-[10px] text-slate-400 font-normal">unités</span>
              </div>
            </div>

            {/* Sales Velocity */}
            <div className="p-2.5 rounded-xl bg-[#242F49]/70 border border-[#384358]/80 text-xs">
              <div className="text-slate-400 text-[10px] font-mono uppercase">Vélocité Vente</div>
              <div className="font-mono text-base font-bold text-[#A4C639] tabular-nums mt-0.5">
                {selectedPrediction.salesVelocityPerDay}{" "}
                <span className="text-[10px] text-slate-400 font-normal">pcs / jour</span>
              </div>
            </div>

            {/* Days to stockout */}
            <div className="p-2.5 rounded-xl bg-[#242F49]/70 border border-[#384358]/80 text-xs">
              <div className="text-slate-400 text-[10px] font-mono uppercase">Rupture dans</div>
              <div className="font-mono text-base font-bold text-[#A4C639] tabular-nums mt-0.5 flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" />
                <span>{selectedPrediction.daysUntilStockout} jours</span>
              </div>
            </div>

            {/* Revenue to protect */}
            <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-xs">
              <div className="text-emerald-400 text-[10px] font-mono uppercase">C.A. à Sécuriser</div>
              <div className="font-mono text-base font-bold text-emerald-300 tabular-nums mt-0.5">
                +{selectedPrediction.estimatedRevenueImpactMad.toLocaleString()} MAD
              </div>
            </div>
          </div>

          {/* Days-to-stockout Progress Bar */}
          <div className="space-y-1">
            <div className="flex items-center justify-between text-[11px] font-mono text-slate-400">
              <span>Niveau de sécurité du stock</span>
              <span className="text-rose-400 font-bold">
                {Math.round((selectedPrediction.currentStock / (selectedPrediction.currentStock + selectedPrediction.recommendedTransfer)) * 100)}% Restant
              </span>
            </div>
            <div className="w-full h-2 rounded-full bg-[#242F49] overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-rose-500 via-[#A4C639] to-emerald-400 rounded-full transition-all duration-500"
                style={{
                  width: `${Math.min(
                    100,
                    Math.max(
                      10,
                      (selectedPrediction.currentStock /
                        (selectedPrediction.currentStock + selectedPrediction.recommendedTransfer)) *
                        100
                    )
                  )}%`,
                }}
              />
            </div>
          </div>
        </motion.div>
      </AnimatePresence>

      {/* ACTION FOOTER: GENERATE TRANSFER ORDER BUTTON */}
      <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-3 relative z-10">
        <div className="text-xs text-slate-400 font-mono flex items-center gap-1.5">
          <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>Sapino WMS Dual-Approval Maker-Checker Ready</span>
        </div>

        {isTransferred ? (
          <div className="px-4 py-2 rounded-2xl bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 text-xs font-mono font-bold flex items-center gap-2 shadow-lg shadow-emerald-500/10">
            <PackageCheck className="w-4 h-4" />
            <span>Ordre {generatedTransfers[selectedPrediction.id]} Envoyé à Sapino</span>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => handleGenerateTransfer(selectedPrediction)}
            disabled={isGenerating}
            className="w-full sm:w-auto px-5 py-2.5 rounded-2xl bg-[#4C621A] hover:bg-[#4C621A]/85 disabled:opacity-50 text-white font-bold text-xs font-mono transition-all duration-150 flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-[#4C621A]/20"
          >
            {isGenerating ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span>Génération du Bon de Transfert...</span>
              </>
            ) : (
              <>
                <Zap className="w-4 h-4 text-[#A4C639]" />
                <span>Auto-Generate Transfer Order (+{selectedPrediction.recommendedTransfer} pcs)</span>
              </>
            )}
          </button>
        )}
      </div>
    </div>
  );
}
