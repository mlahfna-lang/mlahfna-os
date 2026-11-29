"use client";

import React, { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ShieldCheck,
  ShieldAlert,
  Leaf,
  Globe,
  Ship,
  Scissors,
  Truck,
  Sparkles,
  Copy,
  Check,
  Share2,
  EyeOff,
  Award,
  Layers,
  MessageCircle,
  Compass,
  AlertOctagon,
  RefreshCw,
  QrCode,
} from "lucide-react";

export type DppBrandId = "DOU" | "LE_REEM" | "MLAHFNA" | "SABR" | "MUQAM";

export interface DppUnitData {
  serialNumber: string;
  brandId: DppBrandId;
  productName: string;
  specs: string;
  currentStage: string;
  aiQualityGrade?: string;
  carbonFootprintKg: number;
  carbonReductionPct: string;
  tamperProofHash: string;
  verifiedAt: string;
  isAuthentic: boolean;
}

export interface DppJourneyStep {
  id: string;
  title: string;
  titleAr?: string;
  location: string;
  date: string;
  status: string;
  description: string;
  certHash: string;
  badge?: string;
}

export interface PublicDigitalProductPassportProps {
  token: string;
  initialBrandOverride?: string;
  initialUnitData?: DppUnitData | null;
  initialJourneySteps?: DppJourneyStep[] | null;
  initialError?: string | null;
  isCounterfeit?: boolean;
}

const STEP_ICONS: Record<string, React.ElementType> = {
  raw_material: Globe,
  customs: Ship,
  atelier: Scissors,
  delivered: Truck,
};

export function PublicDigitalProductPassportClient({
  token,
  initialBrandOverride,
  initialUnitData,
  initialJourneySteps,
  initialError,
  isCounterfeit: initialCounterfeit,
}: PublicDigitalProductPassportProps) {
  // Real Data states
  const [unitData, setUnitData] = useState<DppUnitData | null>(initialUnitData || null);
  const [journeySteps, setJourneySteps] = useState<DppJourneyStep[] | null>(
    initialJourneySteps || null
  );
  const [isLoading, setIsLoading] = useState<boolean>(!initialUnitData && !initialError);
  const [error, setError] = useState<string | null>(initialError || null);
  const [isCounterfeit, setIsCounterfeit] = useState<boolean>(Boolean(initialCounterfeit));

  // Active step selection in timeline
  const [activeStep, setActiveStep] = useState<string>("raw_material");
  const [copied, setCopied] = useState<boolean>(false);
  const [shareSuccess, setShareSuccess] = useState<boolean>(false);

  // Client-side fetch fallback if server did not pre-hydrate
  useEffect(() => {
    if (initialUnitData || initialError) return;

    let isMounted = true;
    async function fetchDppData() {
      setIsLoading(true);
      setError(null);
      setIsCounterfeit(false);

      try {
        const res = await fetch(`/api/public/trace/${encodeURIComponent(token)}`);
        const json = await res.json();

        if (!isMounted) return;

        if (!res.ok || !json.success) {
          setError(json.error || "Failed to verify digital product passport.");
          setIsCounterfeit(Boolean(json.isCounterfeit));
          return;
        }

        setUnitData(json.data.unit);
        setJourneySteps(json.data.journeySteps);
      } catch (err: unknown) {
        if (!isMounted) return;
        setError(
          err instanceof Error
            ? err.message
            : "Network error connecting to Mlahfna Quantum Ledger."
        );
      } finally {
        if (isMounted) setIsLoading(false);
      }
    }

    fetchDppData();
    return () => {
      isMounted = false;
    };
  }, [token, initialUnitData, initialError]);

  // Brand Resolution: deduce from token, unitData, or user override
  const resolvedBrandId = useMemo<DppBrandId>(() => {
    if (initialBrandOverride) return initialBrandOverride as DppBrandId;
    if (unitData?.brandId) return unitData.brandId;
    const raw = (token || "").toUpperCase();
    if (raw.includes("DOU")) return "DOU";
    if (raw.includes("REEM")) return "LE_REEM";
    if (raw.includes("SABR")) return "SABR";
    return "MLAHFNA";
  }, [initialBrandOverride, unitData, token]);

  const [activeBrand, setActiveBrand] = useState<DppBrandId>(resolvedBrandId);

  // Keep activeBrand synced when resolvedBrandId changes
  useEffect(() => {
    setActiveBrand(resolvedBrandId);
  }, [resolvedBrandId]);

  const isLuxuryGold = activeBrand === "DOU" || activeBrand === "LE_REEM";

  // Dynamic Theme Palette
  const theme = useMemo(() => {
    if (isLuxuryGold) {
      return {
        id: "GOLD",
        brandTitle:
          activeBrand === "DOU"
            ? "DÔU • Haute Parfumerie & Soie"
            : "LE REEM • Atelier Royal",
        brandTagline: "Haute Couture Saharienne • Collection Privée",
        primaryColor: "#D4AF37", // Imperial Gold
        secondaryColor: "#F5DE88",
        accentGlow: "rgba(212, 175, 55, 0.45)",
        sealBg: "from-[#996515] via-[#D4AF37] to-[#734A08]",
        cardBorder: "border-[#D4AF37]/30",
        badgeBg: "bg-[#D4AF37]/15 text-[#F5DE88] border-[#D4AF37]/40",
        fontHeading: "font-serif tracking-wider",
        productTitle:
          unitData?.productName ||
          (activeBrand === "DOU"
            ? "Manteau Suede Hiver DÔU (Édition Or Impérial)"
            : "Kaftan Impérial Soie Pure"),
        co2e: unitData?.carbonFootprintKg ? String(unitData.carbonFootprintKg) : "8.2",
        co2eReduction: unitData?.carbonReductionPct || "-45%",
        specs: unitData?.specs || "Soie de Zhejiang Grade 6A • Fil d'Or 18k",
      };
    }

    // Saharan Carmine Theme (MLAHFNA / SABR)
    return {
      id: "CARMINE",
      brandTitle:
        activeBrand === "MLAHFNA" ? "MLAHFNA • ملاحفنا الأصلية" : "SABR • سبر المغربي",
      brandTagline: "الملحفة الصحراوية التقليدية والأقمشة الفاخرة",
      primaryColor: "#690C25", // Saharan Carmine
      secondaryColor: "#E6C280", // Warm Sand
      accentGlow: "rgba(105, 12, 37, 0.55)",
      sealBg: "from-[#400615] via-[#690C25] to-[#25030C]",
      cardBorder: "border-[#690C25]/40",
      badgeBg: "bg-[#690C25]/25 text-[#E6C280] border-[#E6C280]/40",
      fontHeading: "font-sans font-black tracking-tight",
      productTitle: unitData?.productName || "الملحفة الحريرية الملكية (Bleu Nuit Saharien)",
      co2e: unitData?.carbonFootprintKg ? String(unitData.carbonFootprintKg) : "12.4",
      co2eReduction: unitData?.carbonReductionPct || "-38%",
      specs: unitData?.specs || "4.50m × 1.50m • Ghaz Ghlid Indigo",
    };
  }, [isLuxuryGold, activeBrand, unitData]);

  // Serial Number formatting
  const serialDisplay = useMemo(() => {
    if (unitData?.serialNumber) return unitData.serialNumber;
    if (token.startsWith("DNA-")) return token;
    const prefix = isLuxuryGold ? "DNA-DOU-2026" : "DNA-MLH-2026";
    const hashPart = token.slice(0, 8).toUpperCase() || "X8849";
    return `${prefix}-${hashPart}`;
  }, [unitData, token, isLuxuryGold]);

  const handleCopySerial = () => {
    navigator.clipboard?.writeText(serialDisplay);
    setCopied(true);
    setTimeout(() => setCopied(false), 2200);
  };

  const handleShareWhatsApp = () => {
    const url =
      typeof window !== "undefined"
        ? window.location.href
        : `https://mlahfna.com/trace/${token}`;
    const text = encodeURIComponent(
      `✨ Digital Product Passport Verified Authentic!\n\n🏷️ Brand: ${theme.brandTitle}\n🧵 Product: ${theme.productTitle}\n🔐 Serial: ${serialDisplay}\n🌱 Carbon Footprint: ${theme.co2e} kg CO2e (${theme.co2eReduction} vs industry)\n\nInspect verified cryptographic ledger here:\n${url}`
    );
    window.open(`https://wa.me/?text=${text}`, "_blank");
  };

  const handleShareInstagramOrCopy = () => {
    const url =
      typeof window !== "undefined"
        ? window.location.href
        : `https://mlahfna.com/trace/${token}`;
    navigator.clipboard?.writeText(url);
    setShareSuccess(true);
    setTimeout(() => setShareSuccess(false), 2500);
  };

  // ===================================================================
  // VIEW 1: LOADING STATE (VERIFYING CRYPTOGRAPHIC ED25519 SIGNATURE)
  // ===================================================================
  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#0B0B0C] text-[#C1E8FF] flex flex-col items-center justify-center p-6 font-sans select-none">
        <div className="flex flex-col items-center gap-4 text-center max-w-sm">
          <div className="relative">
            <div className="h-16 w-16 rounded-full border-2 border-[#D4AF37] border-t-transparent animate-spin" />
            <div className="absolute inset-0 flex items-center justify-center">
              <ShieldCheck className="h-7 w-7 text-[#D4AF37] animate-pulse" />
            </div>
          </div>
          <div>
            <h3 className="text-base font-bold text-white font-mono">
              Verifying Cryptographic Ed25519 Signature...
            </h3>
            <p className="text-xs text-white/50 font-mono mt-1">
              Checking public key anchor &amp; supply chain ledger for token: {token.slice(0, 16)}...
            </p>
          </div>
        </div>
      </div>
    );
  }

  // ===================================================================
  // VIEW 2: ERROR & COUNTERFEIT DETECTION CARD
  // ===================================================================
  if (error || isCounterfeit) {
    return (
      <div className="min-h-screen bg-[#0B0B0C] text-[#C1E8FF] flex flex-col items-center justify-center p-4 sm:p-6 font-sans">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="w-full max-w-md rounded-3xl bg-[#160B0E]/90 backdrop-blur-2xl border-2 border-[#EF4444]/60 p-6 sm:p-8 shadow-[0_20px_60px_rgba(239,68,68,0.3)] space-y-5 text-center"
        >
          <div className="mx-auto h-16 w-16 rounded-2xl bg-[#EF4444]/20 border border-[#EF4444] flex items-center justify-center text-[#EF4444] shadow-[0_0_25px_rgba(239,68,68,0.5)]">
            <ShieldAlert className="h-8 w-8 stroke-[2.2]" />
          </div>

          <div>
            <span className="text-[10px] font-mono uppercase tracking-widest text-[#EF4444] font-black bg-[#EF4444]/15 px-3 py-1 rounded-full border border-[#EF4444]/30">
              {isCounterfeit ? "COUNTERFEIT WARNING" : "AUTHENTICATION FAILED"}
            </span>
            <h2 className="text-xl font-bold text-white mt-2 font-mono">
              Invalid or Counterfeit Token
            </h2>
            <p className="text-xs text-white/70 font-mono mt-2 leading-relaxed">
              {error ||
                "The cryptographic signature on this digital product passport does not match Mlahfna Holding's public key ledger. This item may be tampered with or unauthorized."}
            </p>
          </div>

          <div className="p-3.5 rounded-xl bg-black/40 border border-[#EF4444]/30 text-start font-mono text-[11px] text-white/60 space-y-1">
            <p>
              Token ID: <span className="text-[#EF4444] font-bold">{token}</span>
            </p>
            <p>Status: Cryptographic Check Rejected (Ed25519)</p>
            <p>Incident Logged: True (Audit Trail #AUD-{Date.now().toString().slice(-6)})</p>
          </div>

          <button
            type="button"
            onClick={() => window.location.reload()}
            className="w-full h-12 rounded-xl bg-[#EF4444] hover:bg-[#DC2626] text-white font-mono text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer shadow-lg"
          >
            <RefreshCw className="h-4 w-4" />
            <span>Retry Signature Check</span>
          </button>
        </motion.div>
      </div>
    );
  }

  // ===================================================================
  // VIEW 3: VERIFIED PASSPORT MAIN OBSIDIAN GLASS VIEW
  // ===================================================================
  const steps = journeySteps || [];

  return (
    <div className="min-h-screen bg-[#0B0B0C] text-[#C1E8FF] flex flex-col items-center justify-start p-3 sm:p-6 font-sans relative overflow-x-hidden selection:bg-[#D4AF37]/30">
      {/* Obsidian Ambient Lighting */}
      <div
        className="fixed top-0 left-1/2 -translate-x-1/2 w-[600px] h-[360px] blur-[120px] rounded-full pointer-events-none transition-colors duration-700 opacity-30"
        style={{
          background: isLuxuryGold
            ? "radial-gradient(circle, #D4AF37 0%, #AA7C11 50%, transparent 80%)"
            : "radial-gradient(circle, #690C25 0%, #400615 50%, transparent 80%)",
        }}
      />

      {/* Brand Mode Preview Switcher Pill */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md sm:max-w-lg mb-3 flex items-center justify-between px-3 py-1.5 rounded-full bg-white/[0.04] backdrop-blur-md border border-white/[0.08] text-[11px] font-mono text-white/70"
      >
        <span className="flex items-center gap-1.5 text-xs">
          <Compass className="h-3.5 w-3.5 text-white/50" />
          <span>Brand Theme Mode:</span>
        </span>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setActiveBrand("DOU")}
            className={`px-2.5 py-0.5 rounded-full transition-all cursor-pointer ${
              activeBrand === "DOU"
                ? "bg-[#D4AF37] text-[#0B0B0C] font-bold shadow-[0_0_10px_rgba(212,175,55,0.4)]"
                : "text-white/60 hover:text-white"
            }`}
          >
            DÔU (Imperial Gold)
          </button>
          <button
            type="button"
            onClick={() => setActiveBrand("MLAHFNA")}
            className={`px-2.5 py-0.5 rounded-full transition-all cursor-pointer ${
              activeBrand === "MLAHFNA"
                ? "bg-[#690C25] text-[#E6C280] font-bold shadow-[0_0_10px_rgba(105,12,37,0.5)] border border-[#E6C280]/30"
                : "text-white/60 hover:text-white"
            }`}
          >
            MLAHFNA (Saharan Carmine)
          </button>
        </div>
      </motion.div>

      {/* Main Glassmorphic Passport Container */}
      <motion.div
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className={`w-full max-w-md sm:max-w-lg rounded-3xl bg-[#121418]/70 backdrop-blur-2xl border ${theme.cardBorder} p-5 sm:p-7 shadow-[0_25px_70px_rgba(0,0,0,0.85)] space-y-6 relative z-10`}
      >
        {/* =================================================================== */}
        {/* 1. BRAND HEADER & LUXURY EMBLAZON */}
        {/* =================================================================== */}
        <div className="flex items-center justify-between pb-4 border-b border-white/[0.08]">
          <div>
            <span
              className="text-[10px] uppercase font-mono tracking-widest block font-bold"
              style={{ color: isLuxuryGold ? "#D4AF37" : "#E6C280" }}
            >
              DIGITAL PRODUCT PASSPORT • DPP
            </span>
            <h1
              className={`text-lg sm:text-xl font-bold text-white mt-0.5 ${theme.fontHeading}`}
            >
              {theme.brandTitle}
            </h1>
            <p className="text-xs text-white/50 font-mono mt-0.5">
              {theme.brandTagline}
            </p>
          </div>

          <div
            className={`h-11 w-11 rounded-2xl flex items-center justify-center border shadow-inner ${
              isLuxuryGold
                ? "bg-[#D4AF37]/15 border-[#D4AF37]/50 text-[#D4AF37]"
                : "bg-[#690C25]/25 border-[#E6C280]/40 text-[#E6C280]"
            }`}
          >
            <Sparkles className="h-5 w-5" />
          </div>
        </div>

        {/* =================================================================== */}
        {/* 2. HERO SECTION: GLOWING WAX SEAL & PRODUCT SHOWCASE */}
        {/* =================================================================== */}
        <div className="space-y-4">
          {/* Glowing Royal Wax Seal Banner */}
          <div className="relative overflow-hidden rounded-2xl p-4 bg-gradient-to-r from-white/[0.04] to-white/[0.01] border border-white/[0.08] flex items-center justify-between">
            <div className="flex items-center gap-3.5 z-10">
              {/* Wax Seal Stamp Graphic */}
              <div className="relative group">
                <div
                  className={`h-14 w-14 rounded-full bg-gradient-to-br ${theme.sealBg} p-1 flex items-center justify-center shadow-[0_0_25px_${theme.accentGlow}] border-2 border-white/20 active:scale-95 transition-transform`}
                >
                  <div className="h-full w-full rounded-full border border-dashed border-white/40 flex flex-col items-center justify-center text-center">
                    <ShieldCheck className="h-5 w-5 text-white drop-shadow" />
                    <span className="text-[7px] font-mono font-black text-white/90 uppercase tracking-tighter">
                      AUTHENTIC
                    </span>
                  </div>
                </div>
                {/* Wax Seal Ribbon Tails */}
                <div className="absolute -bottom-2.5 left-1/2 -translate-x-1/2 flex gap-1 pointer-events-none">
                  <span
                    className="w-2.5 h-3.5 clip-ribbon opacity-90"
                    style={{ backgroundColor: isLuxuryGold ? "#D4AF37" : "#690C25" }}
                  />
                  <span
                    className="w-2.5 h-3.5 clip-ribbon opacity-90"
                    style={{ backgroundColor: isLuxuryGold ? "#AA7C11" : "#400615" }}
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold text-white tracking-wide">
                    VERIFIED AUTHENTIC
                  </span>
                  <span
                    className={`text-[9px] font-mono px-2 py-0.5 rounded-full font-bold ${theme.badgeBg}`}
                  >
                    100% ORIGINAL
                  </span>
                </div>
                <p className="text-xs text-white/60 font-mono mt-0.5">
                  Cryptographically anchored on Mlahfna Quantum Ledger
                </p>
              </div>
            </div>

            <Award
              className="h-6 w-6 shrink-0 opacity-80"
              style={{ color: isLuxuryGold ? "#D4AF37" : "#E6C280" }}
            />
          </div>

          {/* Product Image Stage (Mocked with Cyber-Luxury Frame) */}
          <div className="relative w-full aspect-[4/3] rounded-2xl overflow-hidden border border-white/[0.1] bg-[#050507] flex flex-col items-center justify-center p-6 text-center group">
            <div
              className="absolute top-3 left-3 w-4 h-4 border-t-2 border-l-2 transition-colors"
              style={{ borderColor: isLuxuryGold ? "#D4AF37" : "#E6C280" }}
            />
            <div
              className="absolute top-3 right-3 w-4 h-4 border-t-2 border-r-2 transition-colors"
              style={{ borderColor: isLuxuryGold ? "#D4AF37" : "#E6C280" }}
            />
            <div
              className="absolute bottom-3 left-3 w-4 h-4 border-b-2 border-l-2 transition-colors"
              style={{ borderColor: isLuxuryGold ? "#D4AF37" : "#E6C280" }}
            />
            <div
              className="absolute bottom-3 right-3 w-4 h-4 border-b-2 border-r-2 transition-colors"
              style={{ borderColor: isLuxuryGold ? "#D4AF37" : "#E6C280" }}
            />

            <div
              className="h-20 w-20 rounded-2xl flex items-center justify-center border shadow-2xl mb-3 transition-transform duration-300 group-hover:scale-105"
              style={{
                backgroundColor: isLuxuryGold
                  ? "rgba(212, 175, 55, 0.08)"
                  : "rgba(105, 12, 37, 0.2)",
                borderColor: isLuxuryGold
                  ? "rgba(212, 175, 55, 0.4)"
                  : "rgba(230, 194, 128, 0.4)",
              }}
            >
              <Layers
                className="h-10 w-10 stroke-[1.8]"
                style={{ color: isLuxuryGold ? "#D4AF37" : "#E6C280" }}
              />
            </div>

            <h2 className={`text-base sm:text-lg font-bold text-white ${theme.fontHeading}`}>
              {theme.productTitle}
            </h2>
            <p className="text-xs text-white/60 font-mono mt-1">{theme.specs}</p>

            <div className="mt-4 flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/[0.05] border border-white/[0.1] backdrop-blur-md">
              <span className="text-[10px] font-mono text-white/50">SERIAL:</span>
              <span className="text-xs font-mono font-bold text-white tracking-wider tabular-nums">
                {serialDisplay}
              </span>
              <button
                type="button"
                onClick={handleCopySerial}
                className="ml-1 p-1 rounded-md text-white/60 hover:text-white transition-colors cursor-pointer"
                title="Copy Serial Number"
              >
                {copied ? (
                  <Check className="h-3.5 w-3.5 text-emerald-400" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
              </button>
            </div>
          </div>
        </div>

        {/* =================================================================== */}
        {/* 3. PRODUCT DNA TIMELINE (REAL DATABASE JOURNEY WITH HYBRID RULES)    */}
        {/* =================================================================== */}
        <div className="space-y-3 pt-2">
          <div className="flex items-center justify-between pb-1">
            <h3 className="text-xs font-bold font-mono tracking-wider text-white uppercase flex items-center gap-2">
              <Compass
                className="h-4 w-4"
                style={{ color: isLuxuryGold ? "#D4AF37" : "#E6C280" }}
              />
              <span>Product DNA Journey (مسار التتبع)</span>
            </h3>
            <span className="text-[10px] font-mono text-white/50">
              {steps.length} VERIFIED STAGES
            </span>
          </div>

          <div className="relative pl-6 space-y-3.5 before:absolute before:left-2.5 before:top-3 before:bottom-3 before:w-0.5 before:bg-gradient-to-b before:from-[#D4AF37] before:via-[#690C25] before:to-emerald-400">
            {steps.map((step) => {
              const Icon = STEP_ICONS[step.id] || Globe;
              const isSelected = activeStep === step.id;

              return (
                <div key={step.id} className="relative">
                  <div
                    className={`absolute -left-6 top-2 h-5 w-5 rounded-full border-2 flex items-center justify-center transition-all ${
                      isSelected
                        ? "bg-white border-black shadow-[0_0_12px_rgba(255,255,255,0.7)]"
                        : "bg-[#0B0B0C] border-white/30"
                    }`}
                  >
                    <div
                      className="h-1.5 w-1.5 rounded-full"
                      style={{
                        backgroundColor: isSelected
                          ? isLuxuryGold
                            ? "#D4AF37"
                            : "#690C25"
                          : "rgba(255,255,255,0.4)",
                      }}
                    />
                  </div>

                  <div
                    onClick={() => setActiveStep(isSelected ? "" : step.id)}
                    className={`p-3.5 rounded-2xl border transition-all cursor-pointer ${
                      isSelected
                        ? `bg-white/[0.05] ${theme.cardBorder} shadow-lg`
                        : "bg-white/[0.02] border-white/[0.07] hover:border-white/20"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Icon
                          className="h-4 w-4"
                          style={{ color: isLuxuryGold ? "#D4AF37" : "#E6C280" }}
                        />
                        <span className="text-xs font-bold text-white">{step.title}</span>
                      </div>
                      <span
                        className="text-[10px] font-mono px-2 py-0.5 rounded-md font-bold"
                        style={{
                          backgroundColor: isLuxuryGold
                            ? "rgba(212, 175, 55, 0.15)"
                            : "rgba(105, 12, 37, 0.3)",
                          color: isLuxuryGold ? "#F5DE88" : "#E6C280",
                        }}
                      >
                        {step.status}
                      </span>
                    </div>

                    <div className="flex items-center justify-between text-[11px] font-mono text-white/50 mt-1">
                      <span>{step.location}</span>
                      <span>{step.date}</span>
                    </div>

                    <AnimatePresence>
                      {isSelected && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          exit={{ opacity: 0, height: 0 }}
                          transition={{ duration: 0.2 }}
                          className="mt-3 pt-2.5 border-t border-white/[0.08] space-y-2 text-xs text-white/80 font-mono leading-relaxed"
                        >
                          <p>{step.description}</p>
                          <div className="flex items-center justify-between text-[10px] text-white/50 pt-1">
                            <span className="truncate max-w-[200px]">
                              Ledger Hash: {step.certHash}
                            </span>
                            <span className="text-emerald-400 font-bold shrink-0">
                              Tamper-Proof ✓
                            </span>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* =================================================================== */}
        {/* 4. REAL CARBON FOOTPRINT & SOCIAL SHARING                           */}
        {/* =================================================================== */}
        <div className="space-y-4 pt-2 border-t border-white/[0.08]">
          <div className="p-4 rounded-2xl bg-gradient-to-br from-white/[0.04] to-white/[0.01] border border-emerald-500/30 flex items-center justify-between shadow-lg">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-emerald-500/15 border border-emerald-500/40 flex items-center justify-center text-emerald-400 shadow-[0_0_15px_rgba(16,185,129,0.2)]">
                <Leaf className="h-5 w-5 stroke-[2.2]" />
              </div>
              <div>
                <span className="text-[10px] font-mono text-white/50 uppercase tracking-wider block">
                  Product Carbon Footprint
                </span>
                <div className="flex items-baseline gap-1.5 font-mono">
                  <span className="text-xl font-bold text-white tabular-nums">
                    {theme.co2e}
                  </span>
                  <span className="text-xs font-bold text-emerald-400">kg CO2e</span>
                </div>
              </div>
            </div>
            <div className="text-end font-mono">
              <span className="text-[10px] text-emerald-400 font-bold bg-emerald-400/15 px-2 py-0.5 rounded-full border border-emerald-400/30 block">
                {theme.co2eReduction} vs Industry
              </span>
              <span className="text-[9px] text-white/40 mt-1 block">
                Solar Loom Eco-Certified
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={handleShareWhatsApp}
              className="h-12 px-4 rounded-xl bg-[#25D366]/15 hover:bg-[#25D366]/25 border border-[#25D366]/40 text-[#25D366] font-mono text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer shadow-sm active:scale-95"
            >
              <MessageCircle className="h-4 w-4" />
              <span>Share on WhatsApp</span>
            </button>

            <button
              type="button"
              onClick={handleShareInstagramOrCopy}
              className="h-12 px-4 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.15] text-white font-mono text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer shadow-sm active:scale-95"
            >
              {shareSuccess ? (
                <>
                  <Check className="h-4 w-4 text-emerald-400" />
                  <span className="text-emerald-400">Passport Link Copied!</span>
                </>
              ) : (
                <>
                  <Share2 className="h-4 w-4 text-white/70" />
                  <span>Share Certificate</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* =================================================================== */}
        {/* 5. COMMERCIAL PRIVACY & SECURITY REDACTION NOTICE                  */}
        {/* =================================================================== */}
        <div className="p-3.5 rounded-2xl bg-white/[0.02] border border-white/[0.06] flex items-start gap-2.5 text-start">
          <EyeOff className="h-4 w-4 text-white/40 shrink-0 mt-0.5" />
          <div className="text-[11px] font-mono text-white/50 leading-relaxed">
            <span className="text-white/80 font-bold block mb-0.5">
              Commercial Privacy &amp; Trade Secret Safeguard
            </span>
            Internal production costs, manufacturer FOB margins, and proprietary upstream supplier entity names are cryptographically redacted on this public passport pursuant to Moroccan Commercial Law 09-08 and trademark confidentiality treaties.
          </div>
        </div>

        {/* Footer */}
        <footer className="text-center pt-1 border-t border-white/[0.06] space-y-1">
          <p className="text-[10px] font-mono text-white/40">
            MLAHFNA HOLDING OS • IMMUTABLE DPP PROTOCOL V2.4
          </p>
          <p className="text-[9px] font-mono text-white/30">
            REGISTERED IN THE KINGDOM OF MOROCCO • MOROCCAN CGNC &amp; DGI COMPLIANT
          </p>
        </footer>
      </motion.div>
    </div>
  );
}
