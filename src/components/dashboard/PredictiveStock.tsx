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
          bg: "bg-[#EF4444]/15",
          text: "text-[#EF4444]",
          border: "border-[#EF4444]/30",
          dot: "bg-[#EF4444] animate-pulse",
          label: "Rupture Imminente (Critique)",
        };
      case "HIGH":
        return {
          bg: "bg-[#F59E0B]/15",
          text: "text-[#F59E0B]",
          border: "border-[#F59E0B]/30",
          dot: "bg-[#F59E0B]",
          label: "Stock Faible (Élevé)",
        };
      case "OPTIMAL":
      default:
        return {
          bg: "bg-[#10B981]/15",
          text: "text-[#10B981]",
          border: "border-[#10B981]/30",
          dot: "bg-[#10B981]",
          label: "Réappro B2B Anticipé",
        };
    }
  };

  const currentUrgency = getUrgencyBadge(selectedPrediction.urgencyLevel);
  const isTransferred = Boolean(generatedTransfers[selectedPrediction.id]);

  return (
    <div
      className={`bg-[#052659]/80 backdrop-blur-xl border border-[#5483B3]/25 rounded-3xl p-5 sm:p-6 shadow-2xl relative overflow-hidden flex flex-col justify-between gap-5 ${className}`}
    >
      {/* Decorative ambient subtle AI glows */}
      <div className="absolute top-0 right-0 w-72 h-72 bg-[#5483B3]/10 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-72 h-72 bg-[#021024]/30 rounded-full blur-[100px] pointer-events-none" />

      {/* TOP HEADER: TITLE & LIVE AI BADGE */}
      <div className="flex items-start justify-between gap-3 pb-3 border-b border-[#5483B3]/20 relative z-10">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-2xl bg-[#021024]/70 border border-[#5483B3]/30 text-[#C1E8FF]">
              <Sparkles className="w-4 h-4" />
            </span>
            <h3 className="text-base sm:text-lg font-black text-white tracking-tight flex items-center gap-2">
              Predictive Inventory AI
              <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-[#021024]/80 text-[#C1E8FF] border border-[#5483B3]/30 font-mono font-bold">
                Prophet v3.2 Live
              </span>
            </h3>
          </div>
          <p className="text-xs text-[#7DA0CA] font-medium">
            Real-time branch velocity analysis &amp; automated Sapino replenishment suggestions
          </p>
        </div>

        {/* Selected Prediction Urgency Pill */}
        <span
          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold font-mono border ${currentUrgency.bg} ${currentUrgency.text} ${currentUrgency.border} shrink-0`}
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
                  ? "bg-[#021024] border-[#5483B3] shadow-lg shadow-[#5483B3]/20"
                  : "bg-[#021024]/60 border-[#5483B3]/20 hover:bg-[#021024]/85 text-[#7DA0CA]"
              }`}
            >
              <div className="flex items-center justify-between">
                <span className={`text-xs font-black ${isSelected ? "text-white" : "text-[#7DA0CA]"}`}>
                  {p.city}
                </span>
                {hasTransfer ? (
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#10B981]" />
                ) : (
                  <span
                    className={`text-[10px] font-mono font-bold px-1.5 py-0.2 rounded tabular-nums ${
                      p.urgencyLevel === "CRITICAL"
                        ? "text-[#EF4444] bg-[#EF4444]/10"
                        : "text-[#5483B3] bg-[#5483B3]/10"
                    }`}
                  >
                    +{p.recommendedTransfer}
                  </span>
                )}
              </div>
              <div className="text-[10px] text-[#7DA0CA] truncate mt-0.5">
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
          className="p-4 sm:p-5 rounded-2xl bg-[#021024]/80 border border-[#5483B3]/25 space-y-4 relative z-10 shadow-xl"
        >
          {/* Main Recommendation Text Callout */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs text-[#7DA0CA] font-mono">
              <span className="flex items-center gap-1.5 text-[#C1E8FF] font-bold">
                <Building2 className="w-3.5 h-3.5 text-[#5483B3]" />
                {selectedPrediction.branch}
              </span>
              <span>Manager: {selectedPrediction.branchManager}</span>
            </div>

            <p className="text-sm sm:text-base font-semibold text-white leading-snug">
              &ldquo;{selectedPrediction.reasoning}&rdquo;
            </p>
          </div>

          {/* Metrics Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-2 border-t border-[#5483B3]/20">
            {/* Current Stock */}
            <div className="p-2.5 rounded-xl bg-[#052659]/60 border border-[#5483B3]/20 text-xs">
              <div className="text-[#7DA0CA] text-[10px] font-mono uppercase font-bold">Stock Actuel</div>
              <div className="font-mono text-base font-black text-[#EF4444] tabular-nums mt-0.5">
                {selectedPrediction.currentStock}{" "}
                <span className="text-[10px] text-[#7DA0CA] font-normal">unités</span>
              </div>
            </div>

            {/* Sales Velocity */}
            <div className="p-2.5 rounded-xl bg-[#052659]/60 border border-[#5483B3]/20 text-xs">
              <div className="text-[#7DA0CA] text-[10px] font-mono uppercase font-bold">Vélocité Vente</div>
              <div className="font-mono text-base font-black text-[#C1E8FF] tabular-nums mt-0.5">
                {selectedPrediction.salesVelocityPerDay}{" "}
                <span className="text-[10px] text-[#7DA0CA] font-normal">pcs / jour</span>
              </div>
            </div>

            {/* Days to stockout */}
            <div className="p-2.5 rounded-xl bg-[#052659]/60 border border-[#5483B3]/20 text-xs">
              <div className="text-[#7DA0CA] text-[10px] font-mono uppercase font-bold">Rupture dans</div>
              <div className="font-mono text-base font-black text-[#F59E0B] tabular-nums mt-0.5 flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-[#F59E0B]" />
                <span>{selectedPrediction.daysUntilStockout} jours</span>
              </div>
            </div>

            {/* Revenue to protect */}
            <div className="p-2.5 rounded-xl bg-[#10B981]/10 border border-[#10B981]/30 text-xs">
              <div className="text-[#10B981] text-[10px] font-mono uppercase font-bold">C.A. à Sécuriser</div>
              <div className="font-mono text-base font-black text-[#10B981] tabular-nums mt-0.5">
                +{selectedPrediction.estimatedRevenueImpactMad.toLocaleString()} MAD
              </div>
            </div>
          </div>

          {/* Days-to-stockout Progress Bar */}
          <div className="space-y-1">
            <div className="flex items-center justify-between text-[11px] font-mono text-[#7DA0CA]">
              <span>Niveau de sécurité du stock</span>
              <span className="text-[#EF4444] font-bold">
                {Math.round((selectedPrediction.currentStock / (selectedPrediction.currentStock + selectedPrediction.recommendedTransfer)) * 100)}% Restant
              </span>
            </div>
            <div className="w-full h-2 rounded-full bg-[#021024] overflow-hidden border border-[#5483B3]/20">
              <div
                className="h-full bg-gradient-to-r from-[#EF4444] via-[#F59E0B] to-[#10B981] rounded-full transition-all duration-500"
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
        <div className="text-xs text-[#7DA0CA] font-mono flex items-center gap-1.5">
          <ShieldCheck className="w-4 h-4 text-[#10B981] shrink-0" />
          <span>Sapino WMS Dual-Approval Maker-Checker Ready</span>
        </div>

        {isTransferred ? (
          <div className="px-4 py-2 rounded-2xl bg-[#10B981]/15 border border-[#10B981]/40 text-[#10B981] text-xs font-mono font-bold flex items-center gap-2 shadow-lg shadow-[#10B981]/10">
            <PackageCheck className="w-4 h-4" />
            <span>Ordre {generatedTransfers[selectedPrediction.id]} Envoyé à Sapino</span>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => handleGenerateTransfer(selectedPrediction)}
            disabled={isGenerating}
            className="w-full sm:w-auto px-5 py-2.5 rounded-2xl bg-brand-primary hover:bg-brand-muted disabled:opacity-50 text-brand-canvas font-black text-xs font-mono transition-all duration-150 flex items-center justify-center gap-2 cursor-pointer shadow-lg"
          >
            {isGenerating ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin text-[#021024]" />
                <span>Génération du Bon de Transfert...</span>
              </>
            ) : (
              <>
                <Zap className="w-4 h-4 text-[#021024]" />
                <span>Auto-Generate Transfer Order (+{selectedPrediction.recommendedTransfer} pcs)</span>
              </>
            )}
          </button>
        )}
      </div>
    </div>
  );
}
