"use client";

import React, { useState } from "react";
import { DashboardHeader } from "@/components/dashboard/Header";
import { KpiGrid } from "@/components/dashboard/KpiGrid";
import { DashboardMaps } from "@/components/dashboard/Maps";
import { AdvancedCharts } from "@/components/dashboard/AdvancedCharts";
import { AICopilot } from "@/components/dashboard/AICopilot";

export default function CommandCenterDashboardPage() {
  const [isPrivacyMode, setIsPrivacyMode] = useState(false);
  const [selectedDate, setSelectedDate] = useState("THIS_MONTH");
  const [selectedBrand, setSelectedBrand] = useState("ALL");
  const [selectedBranch, setSelectedBranch] = useState("ALL");
  const [isVoiceActive, setIsVoiceActive] = useState(false);

  const handleTogglePrivacy = () => {
    setIsPrivacyMode((prev) => !prev);
  };

  const handleVoiceTrigger = () => {
    setIsVoiceActive((prev) => !prev);
  };

  return (
    <div className="min-h-screen w-full bg-[#1B1E2F] text-slate-100 p-3 sm:p-5 lg:p-7 space-y-6 sm:space-y-7 relative overflow-x-hidden selection:bg-[#B51A2B] selection:text-white">
      {/* Sci-Fi Ambient Glow Spheres in the Deep Navy Background */}
      <div className="fixed top-0 left-1/4 w-[500px] h-[500px] bg-[#B51A2B]/10 rounded-full blur-[140px] pointer-events-none -z-10" />
      <div className="fixed bottom-1/4 right-1/4 w-[600px] h-[600px] bg-[#FFA586]/10 rounded-full blur-[160px] pointer-events-none -z-10" />
      <div className="fixed top-1/2 right-10 w-[400px] h-[400px] bg-[#38BDF8]/5 rounded-full blur-[130px] pointer-events-none -z-10" />

      {/* 1. EXECUTIVE HEADER (FILTERS + PRIVACY TOGGLE + VOICE + PROFILE) */}
      <DashboardHeader
        privacyMode={isPrivacyMode}
        onTogglePrivacy={handleTogglePrivacy}
        selectedDate={selectedDate}
        onDateChange={setSelectedDate}
        selectedBrand={selectedBrand}
        onBrandChange={setSelectedBrand}
        selectedBranch={selectedBranch}
        onBranchChange={setSelectedBranch}
        onVoiceTrigger={handleVoiceTrigger}
        isVoiceActive={isVoiceActive}
      />

      {/* 2. 10 STRATEGIC KPI CARDS (LIVE 3S PULSE + SPARKLINE + GOAL RING + MODAL) */}
      <KpiGrid isPrivacyMode={isPrivacyMode} />

      {/* 3. INTERACTIVE MAPS (MOROCCO HUBS + CHINA-TANGER MARITIME ROUTE) */}
      <DashboardMaps isPrivacyMode={isPrivacyMode} />

      {/* 4. ADVANCED FINANCIAL & PREDICTIVE CHARTS (WATERFALL + RECEIVABLES + RADAR + WHAT-IF) */}
      <AdvancedCharts isPrivacyMode={isPrivacyMode} />

      {/* 5. FLOATING AI COPILOT (GLOWING RED BUTTON + GLASSMORPHISM CHAT) */}
      <AICopilot isPrivacyMode={isPrivacyMode} />
    </div>
  );
}
