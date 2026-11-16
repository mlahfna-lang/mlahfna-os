"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import {
  Activity,
  Radio,
  Truck,
  Ship,
  Coins,
  ShieldAlert,
  Clock,
  ArrowUpRight,
  PackageCheck,
} from "lucide-react";
import { DashboardHeader } from "@/components/dashboard/Header";
import { KpiGrid } from "@/components/dashboard/KpiGrid";
import { DashboardMaps } from "@/components/dashboard/Maps";
import { AdvancedCharts } from "@/components/dashboard/AdvancedCharts";
import { AICopilot } from "@/components/dashboard/AICopilot";

interface ActivityItem {
  id: string;
  type: "LOGISTICS" | "FINANCE" | "CUSTOMS" | "SECURITY" | "COMMERCE";
  title: string;
  titleAr: string;
  timeAgo: string;
  amountMad?: string;
  statusText: string;
  isPositive: boolean;
  icon: React.ElementType;
  accentColor: string;
}

const LIVE_ACTIVITIES: ActivityItem[] = [
  {
    id: "act-1",
    type: "CUSTOMS",
    title: "Dédouanement BAD Électronique Validé",
    titleAr: "تصريح جمركي رقم DUM-904812 بميناء طنجة المتوسط",
    timeAgo: "Il y a 2 min",
    statusText: "Port Tanger-Med",
    isPositive: true,
    icon: Ship,
    accentColor: "#10B981", // Emerald
  },
  {
    id: "act-2",
    type: "LOGISTICS",
    title: "Départ Convoi Flotte Mlahfna vers Laâyoune",
    titleAr: "انطلاق أسطول ملاحفنا اللوجستي نحو العيون الصحراء",
    timeAgo: "Il y a 7 min",
    amountMad: "340,000 MAD",
    statusText: "En transit A7 Sud",
    isPositive: true,
    icon: Truck,
    accentColor: "#38BDF8", // Cyan
  },
  {
    id: "act-3",
    type: "FINANCE",
    title: "Versement COD Rapproché (Chronopost)",
    titleAr: "تحويل مالي COD مؤكد بحساب التجاري وفا بنك",
    timeAgo: "Il y a 14 min",
    amountMad: "184,500 MAD",
    statusText: "Attijariwafa 5141",
    isPositive: true,
    icon: Coins,
    accentColor: "#FFA586", // Peach
  },
  {
    id: "act-4",
    type: "COMMERCE",
    title: "Commande Wholesale Validée (Revendeur Agadir)",
    titleAr: "طلبية بيع بالجملة معتمدة لفرع أكادير",
    timeAgo: "Il y a 21 min",
    amountMad: "92,800 MAD",
    statusText: "120 Melfas Soie",
    isPositive: true,
    icon: PackageCheck,
    accentColor: "#FFA586",
  },
  {
    id: "act-5",
    type: "SECURITY",
    title: "Tentative de Scan Bloquée par le Honeypot",
    titleAr: "اعتراض محاولة اختراق إلكترونية وحظر عنوان IP",
    timeAgo: "Il y a 38 min",
    statusText: "IP 185.220.101.44 Bannie",
    isPositive: false,
    icon: ShieldAlert,
    accentColor: "#B51A2B", // Deep Red
  },
];

export default function CommandCenterDashboardPage() {
  const [isPrivacyMode, setIsPrivacyMode] = useState(false);
  const [selectedDate, setSelectedDate] = useState("THIS_MONTH");
  const [selectedBrand, setSelectedBrand] = useState("ALL");
  const [selectedBranch, setSelectedBranch] = useState("ALL");
  const [isVoiceActive, setIsVoiceActive] = useState(false);

  return (
    <div className="min-h-screen w-full bg-[#1B1E2F] text-slate-100 p-3 sm:p-5 lg:p-7 space-y-6 sm:space-y-7 relative overflow-x-hidden selection:bg-[#B51A2B] selection:text-white">
      {/* Sci-Fi Ambient Glow Spheres in the Deep Navy Background */}
      <div className="fixed top-0 left-1/4 w-[520px] h-[520px] bg-[#B51A2B]/10 rounded-full blur-[140px] pointer-events-none -z-10" />
      <div className="fixed bottom-1/4 right-1/4 w-[620px] h-[620px] bg-[#FFA586]/10 rounded-full blur-[160px] pointer-events-none -z-10" />
      <div className="fixed top-1/2 right-10 w-[420px] h-[420px] bg-[#38BDF8]/5 rounded-full blur-[130px] pointer-events-none -z-10" />

      {/* ============================================================ */}
      {/* TOP: DASHBOARD HEADER (FILTERS + PRIVACY + VOICE + PROFILE)   */}
      {/* ============================================================ */}
      <DashboardHeader
        privacyMode={isPrivacyMode}
        onTogglePrivacy={() => setIsPrivacyMode((prev) => !prev)}
        selectedDate={selectedDate}
        onDateChange={setSelectedDate}
        selectedBrand={selectedBrand}
        onBrandChange={setSelectedBrand}
        selectedBranch={selectedBranch}
        onBranchChange={setSelectedBranch}
        onVoiceTrigger={() => setIsVoiceActive((prev) => !prev)}
        isVoiceActive={isVoiceActive}
      />

      {/* ============================================================ */}
      {/* MAIN BENTO BOX GRID LAYOUT (3 COLUMNS ON LARGE SCREENS)      */}
      {/* ============================================================ */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* ROW 1: 10 STRATEGIC KPI CARDS (SPANS FULL WIDTH: COL-SPAN 3) */}
        <div className="lg:col-span-3">
          <KpiGrid isPrivacyMode={isPrivacyMode} />
        </div>

        {/* ROW 2 - LEFT: INTERACTIVE MAPS (SPANS 2 COLUMNS) */}
        <div className="lg:col-span-2">
          <DashboardMaps isPrivacyMode={isPrivacyMode} />
        </div>

        {/* ROW 2 - RIGHT: LIVE ACTIVITY FEED (SPANS 1 COLUMN) */}
        <div className="lg:col-span-1 flex flex-col">
          <div className="relative flex-1 overflow-hidden rounded-3xl bg-[#242F49]/80 backdrop-blur-xl border border-[#384358] p-5 sm:p-6 shadow-2xl flex flex-col justify-between">
            {/* Ambient subtle glow */}
            <div className="absolute top-0 right-0 w-44 h-44 bg-[#FFA586]/10 rounded-full blur-3xl pointer-events-none" />

            <div>
              {/* Header */}
              <div className="flex items-start justify-between gap-3 mb-4 border-b border-[#384358]/60 pb-3">
                <div className="flex items-center gap-2.5">
                  <div className="flex items-center justify-center h-9 w-9 rounded-2xl bg-[#FFA586]/15 border border-[#FFA586]/30 text-[#FFA586]">
                    <Activity className="h-4 w-4" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-white flex items-center gap-2">
                      <span>Flux d&apos;Activité en Direct</span>
                    </h3>
                    <p className="text-xs text-slate-400" dir="rtl">
                      شريط العمليات اللوجستية والمالية الحية
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30">
                  <Radio className="h-3 w-3 text-emerald-400 animate-pulse" />
                  <span className="text-[10px] font-mono font-bold text-emerald-400 uppercase">
                    STREAM
                  </span>
                </div>
              </div>

              {/* Event Stream List */}
              <div className="space-y-3">
                {LIVE_ACTIVITIES.map((act) => {
                  const Icon = act.icon;
                  return (
                    <motion.div
                      key={act.id}
                      whileHover={{ x: 3 }}
                      className="group p-3 rounded-2xl bg-[#1B1E2F]/80 border border-[#384358]/70 hover:border-[#FFA586]/50 transition-all duration-200 space-y-1.5"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <div
                            className="flex items-center justify-center h-7 w-7 rounded-xl border shrink-0"
                            style={{
                              backgroundColor: `${act.accentColor}18`,
                              borderColor: `${act.accentColor}35`,
                              color: act.accentColor,
                            }}
                          >
                            <Icon className="h-3.5 w-3.5" />
                          </div>
                          <span className="text-xs font-bold text-white group-hover:text-[#FFA586] transition-colors line-clamp-1">
                            {act.title}
                          </span>
                        </div>

                        <span className="text-[10px] font-mono text-slate-400 shrink-0 flex items-center gap-1">
                          <Clock className="h-2.5 w-2.5" />
                          {act.timeAgo}
                        </span>
                      </div>

                      <p className="text-[11px] font-medium text-slate-300 pr-1" dir="rtl">
                        {act.titleAr}
                      </p>

                      <div className="flex items-center justify-between text-[10px] font-mono pt-1 border-t border-[#384358]/40">
                        <span className="text-slate-400">{act.statusText}</span>
                        {act.amountMad && (
                          <span
                            className={`font-bold text-[#FFA586] ${
                              isPrivacyMode ? "blur-sm select-none" : ""
                            }`}
                          >
                            {act.amountMad}
                          </span>
                        )}
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </div>

            {/* Footer Summary */}
            <div className="pt-4 mt-3 border-t border-[#384358]/60 flex items-center justify-between text-xs text-slate-400 font-mono">
              <span className="text-[11px]">Audit Zero-Trust: Conforme</span>
              <span className="flex items-center gap-1 text-[#FFA586] text-[11px] font-bold hover:underline cursor-pointer">
                <span>Journal Complet</span>
                <ArrowUpRight className="h-3 w-3" />
              </span>
            </div>
          </div>
        </div>

        {/* ROW 3: ADVANCED PREDICTIVE & FINANCIAL CHARTS (SPANS FULL WIDTH: COL-SPAN 3) */}
        <div className="lg:col-span-3">
          <AdvancedCharts isPrivacyMode={isPrivacyMode} />
        </div>
      </div>

      {/* ============================================================ */}
      {/* FLOATING ACTION: AI COPILOT (BOTTOM RIGHT)                   */}
      {/* ============================================================ */}
      <AICopilot isPrivacyMode={isPrivacyMode} />
    </div>
  );
}
