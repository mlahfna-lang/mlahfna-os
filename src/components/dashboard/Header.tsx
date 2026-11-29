"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import {
  Calendar,
  Building2,
  MapPin,
  Eye,
  EyeOff,
  Mic,
  ShieldCheck,
  ChevronDown,
} from "lucide-react";

export interface DashboardHeaderProps {
  privacyMode?: boolean;
  onTogglePrivacy?: () => void;
  selectedDate?: string;
  onDateChange?: (date: string) => void;
  selectedBrand?: string;
  onBrandChange?: (brand: string) => void;
  selectedBranch?: string;
  onBranchChange?: (branch: string) => void;
  onVoiceTrigger?: () => void;
  isVoiceActive?: boolean;
}

const DATE_OPTIONS = [
  { id: "THIS_MONTH", label: "Ce Mois (Novembre 2026)", labelAr: "هذا الشهر (نونبر)" },
  { id: "LAST_MONTH", label: "Mois Dernier (Octobre)", labelAr: "الشهر الماضي (أكتوبر)" },
  { id: "Q4_2026", label: "Quatrième Trimestre (Q4)", labelAr: "الربع الرابع (Q4)" },
  { id: "YTD_2026", label: "Année Fiscale 2026", labelAr: "السنة المالية 2026" },
];

const BRAND_OPTIONS = [
  { id: "ALL", label: "Toutes les Marques (Groupe)", labelAr: "جميع العلامات (المجموعة)" },
  { id: "TEXTILE_CORE", label: "Mlahfna Textile & Tissage", labelAr: "ملاحفنا للنسيج والصناعة" },
  { id: "SAHARA_LUXURY", label: "Sahara Royal Elegance", labelAr: "صحراء رويال للملاحف" },
  { id: "ATLAS_LOGISTICS", label: "Atlas Maritime Logistics", labelAr: "أطلس للشحن واللوجستيك" },
  { id: "SOUSS_DISTRIB", label: "Souss Retail Network", labelAr: "شبكة توزيع سوس" },
];

const BRANCH_OPTIONS = [
  { id: "ALL", label: "Tous les Hubs Nationaux", labelAr: "كافة الفروع والموانئ" },
  { id: "CASA_NOUACEUR", label: "Siège Central & Hub Casa", labelAr: "المقر المركزي واللوجستي الدار البيضاء" },
  { id: "TANGER_MED", label: "Zone Franche Port Tanger-Med", labelAr: "المنطقة الحرة ميناء طنجة المتوسط" },
  { id: "LAAYOUNE_SOUTH", label: "Comptoir Sud Laâyoune", labelAr: "مركز التوزيع العيون الصحراء" },
  { id: "AGADIR_SOUSS", label: "Comptoir Régional Agadir", labelAr: "فرع أكادير سوس" },
  { id: "MARRAKECH_HUB", label: "Hub Marrakech Al Haouz", labelAr: "مركز مراكش الحوز" },
];

export const DashboardHeader: React.FC<DashboardHeaderProps> = ({
  privacyMode: externalPrivacyMode,
  onTogglePrivacy: externalTogglePrivacy,
  selectedDate: externalDate,
  onDateChange,
  selectedBrand: externalBrand,
  onBrandChange,
  selectedBranch: externalBranch,
  onBranchChange,
  onVoiceTrigger,
  isVoiceActive = false,
}) => {
  // Internal fallback states if used standalone
  const [internalPrivacy, setInternalPrivacy] = useState(false);
  const [internalDate, setInternalDate] = useState("THIS_MONTH");
  const [internalBrand, setInternalBrand] = useState("ALL");
  const [internalBranch, setInternalBranch] = useState("ALL");
  const [voiceRecording, setVoiceRecording] = useState(false);

  // Active state selectors
  const isPrivate = externalPrivacyMode ?? internalPrivacy;
  const activeDate = externalDate ?? internalDate;
  const activeBrand = externalBrand ?? internalBrand;
  const activeBranch = externalBranch ?? internalBranch;

  const handleTogglePrivacy = () => {
    if (externalTogglePrivacy) {
      externalTogglePrivacy();
    } else {
      setInternalPrivacy((prev) => !prev);
    }
  };

  const handleDateSelect = (id: string) => {
    if (onDateChange) onDateChange(id);
    else setInternalDate(id);
  };

  const handleBrandSelect = (id: string) => {
    if (onBrandChange) onBrandChange(id);
    else setInternalBrand(id);
  };

  const handleBranchSelect = (id: string) => {
    if (onBranchChange) onBranchChange(id);
    else setInternalBranch(id);
  };

  const handleVoiceToggle = () => {
    if (onVoiceTrigger) {
      onVoiceTrigger();
    } else {
      setVoiceRecording((prev) => !prev);
    }
  };

  const listening = isVoiceActive || voiceRecording;

  return (
    <header className="relative w-full rounded-3xl bg-brand-surface backdrop-blur-xl border border-brand-muted/30 p-4 lg:p-5 shadow-2xl transition-all duration-300">
      {/* Sci-Fi Top Accent Line */}
      <div className="absolute top-0 inset-x-8 h-[2px] bg-gradient-to-r from-transparent via-brand-primary to-transparent opacity-80" />

      <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4">
        {/* BRAND TITLE & LIVE BADGE */}
        <div className="flex items-center gap-3.5">
          <div className="relative flex items-center justify-center h-12 w-12 rounded-2xl bg-gradient-to-br from-[#052659] to-[#021024] border border-[#5483B3]/40 shadow-lg shadow-[#021024]/40">
            <span className="font-mono text-xl font-black text-[#C1E8FF] tracking-wider">
              M
            </span>
            {/* Live radar rotating ring */}
            <span className="absolute -inset-1 rounded-2xl border border-[#5483B3]/25 animate-pulse pointer-events-none" />
          </div>

          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg lg:text-xl font-bold tracking-tight text-white flex items-center gap-2">
                <span className="text-[#C1E8FF]">MLAHFNA OS</span>
                <span className="text-xs px-2 py-0.5 rounded-full bg-[#052659] text-[#C1E8FF] border border-[#5483B3]/40 font-mono font-medium uppercase tracking-wider">
                  Command Center
                </span>
              </h1>
              {/* Pulse status indicator */}
              <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-[#10B981]/15 border border-[#10B981]/30">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#10B981] opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-[#10B981]" />
                </span>
                <span className="text-[10px] font-mono font-bold text-[#10B981] uppercase tracking-wider">
                  LIVE
                </span>
              </div>
            </div>
            <p className="text-xs text-[#7DA0CA] font-medium">
              Système Opérationnel Central • Import, E-Commerce & Logistique
            </p>
          </div>
        </div>

        {/* GLOBAL FILTERS: DATE, BRAND, BRANCH */}
        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          {/* Date Selector */}
          <div className="relative flex items-center rounded-2xl bg-[#021024]/70 border border-[#5483B3]/25 hover:border-[#5483B3]/60 transition-colors px-3 py-2 text-xs text-slate-200">
            <Calendar className="h-3.5 w-3.5 text-[#7DA0CA] mr-2 shrink-0" />
            <select
              value={activeDate}
              onChange={(e) => handleDateSelect(e.target.value)}
              className="bg-transparent text-xs text-slate-200 focus:outline-none cursor-pointer pr-3 appearance-none font-medium"
            >
              {DATE_OPTIONS.map((opt) => (
                <option key={opt.id} value={opt.id} className="bg-[#021024] text-[#C1E8FF]">
                  {opt.label}
                </option>
              ))}
            </select>
            <ChevronDown className="h-3 w-3 text-[#7DA0CA] pointer-events-none -ml-1" />
          </div>

          {/* Brand Filter */}
          <div className="relative flex items-center rounded-2xl bg-[#021024]/70 border border-[#5483B3]/25 hover:border-[#5483B3]/60 transition-colors px-3 py-2 text-xs text-slate-200">
            <Building2 className="h-3.5 w-3.5 text-[#7DA0CA] mr-2 shrink-0" />
            <select
              value={activeBrand}
              onChange={(e) => handleBrandSelect(e.target.value)}
              className="bg-transparent text-xs text-slate-200 focus:outline-none cursor-pointer pr-3 appearance-none font-medium"
            >
              {BRAND_OPTIONS.map((opt) => (
                <option key={opt.id} value={opt.id} className="bg-[#021024] text-[#C1E8FF]">
                  {opt.label}
                </option>
              ))}
            </select>
            <ChevronDown className="h-3 w-3 text-[#7DA0CA] pointer-events-none -ml-1" />
          </div>

          {/* Branch / Hub Filter */}
          <div className="relative flex items-center rounded-2xl bg-[#021024]/70 border border-[#5483B3]/25 hover:border-[#5483B3]/60 transition-colors px-3 py-2 text-xs text-slate-200">
            <MapPin className="h-3.5 w-3.5 text-[#7DA0CA] mr-2 shrink-0" />
            <select
              value={activeBranch}
              onChange={(e) => handleBranchSelect(e.target.value)}
              className="bg-transparent text-xs text-slate-200 focus:outline-none cursor-pointer pr-3 appearance-none font-medium"
            >
              {BRANCH_OPTIONS.map((opt) => (
                <option key={opt.id} value={opt.id} className="bg-[#021024] text-[#C1E8FF]">
                  {opt.label}
                </option>
              ))}
            </select>
            <ChevronDown className="h-3 w-3 text-[#7DA0CA] pointer-events-none -ml-1" />
          </div>
        </div>

        {/* RIGHT CONTROLS: PRIVACY TOGGLE + VOICE AI MIC + USER PROFILE */}
        <div className="flex items-center justify-end gap-3 pt-2 lg:pt-0 border-t lg:border-t-0 border-[#5483B3]/25">
          {/* Privacy Toggle Button */}
          <motion.button
            whileTap={{ scale: 0.95 }}
            onClick={handleTogglePrivacy}
            title={isPrivate ? "Désactiver le Mode Confidentialité" : "Activer le Mode Confidentialité (Flou des montants)"}
            className={`relative flex items-center gap-2 px-3 py-2 rounded-2xl border text-xs font-semibold transition-all duration-200 cursor-pointer ${
              isPrivate
                ? "bg-[#5483B3]/25 border-[#5483B3] text-[#C1E8FF] shadow-lg shadow-[#021024]/40"
                : "bg-[#021024]/70 border-[#5483B3]/25 text-[#7DA0CA] hover:text-white hover:border-[#5483B3]/60"
            }`}
          >
            {isPrivate ? (
              <>
                <EyeOff className="h-4 w-4 text-[#C1E8FF] animate-pulse" />
                <span className="hidden sm:inline font-mono">CONFIDENTIEL</span>
              </>
            ) : (
              <>
                <Eye className="h-4 w-4 text-[#7DA0CA]" />
                <span className="hidden sm:inline font-mono">PUBLIC</span>
              </>
            )}
            <span
              className={`h-2 w-2 rounded-full ${
                isPrivate ? "bg-[#C1E8FF] animate-ping" : "bg-[#5483B3]"
              }`}
            />
          </motion.button>

          {/* Voice AI Mic Trigger */}
          <motion.button
            whileTap={{ scale: 0.92 }}
            onClick={handleVoiceToggle}
            title="Assistant Vocal IA Mlahfna Copilot"
            className={`relative flex items-center justify-center h-10 w-10 rounded-2xl border transition-all duration-200 cursor-pointer ${
              listening
                ? "bg-gradient-to-br from-[#052659] to-[#5483B3] border-[#5483B3] text-white shadow-lg shadow-[#5483B3]/30"
                : "bg-[#021024]/70 border-[#5483B3]/25 text-[#7DA0CA] hover:text-white hover:border-[#5483B3]/60"
            }`}
          >
            {listening ? (
              <>
                <Mic className="h-4 w-4 animate-bounce text-white" />
                <span className="absolute -inset-1 rounded-2xl border-2 border-[#5483B3] animate-ping pointer-events-none" />
              </>
            ) : (
              <Mic className="h-4 w-4 text-[#7DA0CA] group-hover:text-white" />
            )}
          </motion.button>

          {/* User Profile Glassmorphism Badge */}
          <div className="flex items-center gap-3 pl-2 sm:pl-3 border-l border-[#5483B3]/25">
            <div className="relative">
              <div className="flex items-center justify-center h-10 w-10 rounded-2xl bg-gradient-to-br from-[#052659] to-[#021024] border border-[#5483B3]/40 text-[#C1E8FF] font-mono font-bold text-xs shadow-md">
                MH
              </div>
              <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full bg-[#10B981] ring-2 ring-[#021024]" />
            </div>

            <div className="hidden md:block text-left">
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-bold text-white tracking-tight">
                  Moulay Hicham Alaoui
                </span>
                <ShieldCheck className="h-3 w-3 text-[#5483B3]" />
              </div>
              <p className="text-[10px] font-mono text-[#7DA0CA]">
                CEO & Managing Partner
              </p>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};

export const Header = DashboardHeader;
