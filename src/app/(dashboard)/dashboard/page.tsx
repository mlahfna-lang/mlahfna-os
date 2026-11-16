"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import {
  ShoppingBag,
  Clock,
  Radio,
  Truck,
  ArrowUpRight,
  ShieldCheck,
} from "lucide-react";
import dynamic from "next/dynamic";
import { Header } from "@/components/dashboard/Header";
import { KpiGrid } from "@/components/dashboard/KpiGrid";
import { OrdersTable } from "@/components/dashboard/OrdersTable";
import { OrderDrawer } from "@/components/dashboard/OrderDrawer";
import { PredictiveStock } from "@/components/dashboard/PredictiveStock";
import type { Order } from "@/types/orders";

const Maps = dynamic(
  () => import("@/components/dashboard/Maps").then((mod) => mod.Maps),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-[320px] rounded-3xl bg-[#242F49]/60 border border-[#384358] flex items-center justify-center animate-pulse">
        <div className="flex flex-col items-center gap-2 text-slate-400">
          <div className="w-8 h-8 rounded-full border-2 border-[#FFA586] border-t-transparent animate-spin" />
          <span className="text-xs font-mono text-slate-400">Chargement carte satellite...</span>
        </div>
      </div>
    ),
  }
);

const AdvancedCharts = dynamic(
  () => import("@/components/dashboard/AdvancedCharts").then((mod) => mod.AdvancedCharts),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-[380px] rounded-3xl bg-[#242F49]/60 border border-[#384358] flex items-center justify-center animate-pulse">
        <div className="flex flex-col items-center gap-2 text-slate-400">
          <div className="w-8 h-8 rounded-full border-2 border-[#B51A2B] border-t-transparent animate-spin" />
          <span className="text-xs font-mono text-slate-400">Chargement graphiques prédictifs...</span>
        </div>
      </div>
    ),
  }
);

const AICopilot = dynamic(
  () => import("@/components/dashboard/AICopilot").then((mod) => mod.AICopilot),
  {
    ssr: false,
  }
);

// Mock Live Orders data for the LiveActivityFeed placeholder
interface LiveOrder {
  id: string;
  orderNumber: string;
  customerName: string;
  customerCity: string;
  customerCityAr: string;
  itemsSummary: string;
  totalMad: string;
  timeAgo: string;
  status: "EXPÉDIÉ" | "EN_LIVRAISON" | "LIVRÉ" | "EN_PRÉPARATION";
  carrier: string;
}

const MOCK_LIVE_ORDERS: LiveOrder[] = [
  {
    id: "ord-1",
    orderNumber: "CMD-2026-9841",
    customerName: "Lalla Fatima Zahra El Fassi",
    customerCity: "Casablanca (Anfa)",
    customerCityAr: "الدار البيضاء (أنفا)",
    itemsSummary: "Pack Sahara Royal — 3 Melfas Soie",
    totalMad: "2,850 MAD",
    timeAgo: "Il y a 3 min",
    status: "EN_LIVRAISON",
    carrier: "Mlahfna Dedicated Fleet",
  },
  {
    id: "ord-2",
    orderNumber: "CMD-2026-9840",
    customerName: "Comptoir Textile du Sud (Gros)",
    customerCity: "Laâyoune (Zone Industrielle)",
    customerCityAr: "العيون (المنطقة الصناعية)",
    itemsSummary: "Lot 80 Pièces Coton Supima Tadla",
    totalMad: "64,200 MAD",
    timeAgo: "Il y a 8 min",
    status: "EXPÉDIÉ",
    carrier: "Atlas Freight Express",
  },
  {
    id: "ord-3",
    orderNumber: "CMD-2026-9839",
    customerName: "Sidi Mohamed Benali",
    customerCity: "Tanger (Malabata)",
    customerCityAr: "طنجة (مالاباطا)",
    itemsSummary: "Coffret Cadeau Satin Mlahfna & Musc",
    totalMad: "1,420 MAD",
    timeAgo: "Il y a 14 min",
    status: "LIVRÉ",
    carrier: "Chronopost Maroc",
  },
  {
    id: "ord-4",
    orderNumber: "CMD-2026-9838",
    customerName: "Boutique Sahara Élégance",
    customerCity: "Agadir (Centre Ville)",
    customerCityAr: "أكادير (وسط المدينة)",
    itemsSummary: "Réassort Voiles Bleus Guédra (35 pcs)",
    totalMad: "24,500 MAD",
    timeAgo: "Il y a 22 min",
    status: "EN_PRÉPARATION",
    carrier: "Amana Express Barid",
  },
  {
    id: "ord-5",
    orderNumber: "CMD-2026-9837",
    customerName: "Coopérative Artisanale Oued Ed-Dahab",
    customerCity: "Dakhla (Port Atlantique)",
    customerCityAr: "الداخلة (الميناء)",
    itemsSummary: "Tissus Traditionnels Indigo (50m)",
    totalMad: "18,900 MAD",
    timeAgo: "Il y a 31 min",
    status: "EXPÉDIÉ",
    carrier: "Flotte Spéciale Sud",
  },
];

// Placeholder component: Live Orders Activity Feed
const LiveActivityFeed: React.FC<{ isPrivacyMode?: boolean }> = ({
  isPrivacyMode = false,
}) => {
  return (
    <div className="relative h-full flex flex-col justify-between overflow-hidden rounded-3xl bg-[#242F49]/80 backdrop-blur-xl border border-[#384358] p-5 sm:p-6 shadow-2xl transition-colors hover:border-[#FFA586]/40">
      {/* Top ambient glow */}
      <div className="absolute top-0 right-0 w-48 h-48 bg-[#FFA586]/10 rounded-full blur-3xl pointer-events-none" />

      <div>
        {/* Card Header */}
        <div className="flex items-start justify-between gap-3 mb-4 pb-3 border-b border-[#384358]/60">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center h-10 w-10 rounded-2xl bg-[#FFA586]/15 border border-[#FFA586]/30 text-[#FFA586] shadow-inner">
              <ShoppingBag className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-white tracking-tight">
                  Live Orders
                </h3>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-[#FFA586]/15 text-[#FFA586] border border-[#FFA586]/30 font-semibold uppercase">
                  Temps Réel
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5" dir="rtl">
                شريط الطلبيات الحية • التجارة الإلكترونية والجملة
              </p>
            </div>
          </div>

          {/* Pulse Status */}
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30">
            <Radio className="h-3 w-3 text-emerald-400 animate-pulse" />
            <span className="text-[10px] font-mono font-bold text-emerald-400 uppercase tracking-wider">
              STREAM
            </span>
          </div>
        </div>

        {/* Live Orders Stream List */}
        <div className="space-y-3">
          {MOCK_LIVE_ORDERS.map((ord) => {
            const isDelivered = ord.status === "LIVRÉ";
            const isInTransit = ord.status === "EN_LIVRAISON" || ord.status === "EXPÉDIÉ";

            return (
              <motion.div
                key={ord.id}
                whileHover={{ x: 3 }}
                className="group p-3 sm:p-3.5 rounded-2xl bg-[#1B1E2F]/80 border border-[#384358]/70 hover:border-[#FFA586]/50 transition-all duration-200 space-y-1.5"
              >
                {/* Order Top Bar */}
                <div className="flex items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-white group-hover:text-[#FFA586] transition-colors">
                      {ord.orderNumber}
                    </span>
                    <span className="text-slate-500">•</span>
                    <span className="text-slate-300 font-medium truncate max-w-[130px] sm:max-w-[160px]">
                      {ord.customerName}
                    </span>
                  </div>

                  <span className="text-[10px] font-mono text-slate-400 shrink-0 flex items-center gap-1">
                    <Clock className="h-3 w-3 text-slate-400" />
                    {ord.timeAgo}
                  </span>
                </div>

                {/* Items & Destination */}
                <div className="flex items-center justify-between text-xs text-slate-300">
                  <span className="text-[11px] text-slate-400 line-clamp-1">
                    {ord.itemsSummary}
                  </span>
                  <span className="text-[11px] font-bold text-[#FFA586] shrink-0 font-mono" dir="rtl">
                    {ord.customerCityAr}
                  </span>
                </div>

                {/* Order Bottom Bar: Carrier + Status + MAD Amount */}
                <div className="flex items-center justify-between text-[11px] font-mono pt-1.5 border-t border-[#384358]/40">
                  <span className="text-slate-400 text-[10px] flex items-center gap-1">
                    <Truck className="h-3 w-3 text-slate-400" />
                    {ord.carrier}
                  </span>

                  <div className="flex items-center gap-2">
                    <span
                      className={`text-[9px] font-bold px-2 py-0.5 rounded-md border ${
                        isDelivered
                          ? "bg-emerald-500/15 text-emerald-400 border-emerald-500/30"
                          : isInTransit
                          ? "bg-[#38BDF8]/15 text-[#38BDF8] border-[#38BDF8]/30"
                          : "bg-[#FFA586]/15 text-[#FFA586] border-[#FFA586]/30"
                      }`}
                    >
                      {ord.status}
                    </span>

                    <span
                      className={`font-black text-[#FFA586] ${
                        isPrivacyMode ? "blur-sm select-none" : ""
                      }`}
                    >
                      {ord.totalMad}
                    </span>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Card Footer */}
      <div className="pt-4 mt-3 border-t border-[#384358]/60 flex items-center justify-between text-xs text-slate-400 font-mono">
        <span className="flex items-center gap-1 text-emerald-400">
          <ShieldCheck className="h-3.5 w-3.5" />
          COD 100% Rapproché
        </span>
        <button
          type="button"
          className="flex items-center gap-1 text-[#FFA586] text-[11px] font-bold hover:underline cursor-pointer"
        >
          <span>Toutes les Commandes (OMS)</span>
          <ArrowUpRight className="h-3 w-3" />
        </button>
      </div>
    </div>
  );
};

export default function CommandCenterDashboardPage() {
  const [isPrivacyMode, setIsPrivacyMode] = useState(false);
  const [selectedDate, setSelectedDate] = useState("THIS_MONTH");
  const [selectedBrand, setSelectedBrand] = useState("ALL");
  const [selectedBranch, setSelectedBranch] = useState("ALL");
  const [isVoiceActive, setIsVoiceActive] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  return (
    <div className="min-h-screen w-full bg-[#1B1E2F] text-slate-100 p-4 sm:p-6 lg:p-8 space-y-6 sm:space-y-7 relative overflow-x-hidden selection:bg-[#B51A2B] selection:text-white">
      {/* Sci-Fi Ambient Glow Spheres in the Deep Navy Background */}
      <div className="fixed top-0 left-1/4 w-[520px] h-[520px] bg-[#B51A2B]/10 rounded-full blur-[140px] pointer-events-none -z-10" />
      <div className="fixed bottom-1/4 right-1/4 w-[620px] h-[620px] bg-[#FFA586]/10 rounded-full blur-[160px] pointer-events-none -z-10" />
      <div className="fixed top-1/2 right-10 w-[420px] h-[420px] bg-[#38BDF8]/5 rounded-full blur-[130px] pointer-events-none -z-10" />

      {/* ============================================================ */}
      {/* TOP: HEADER (FULL WIDTH)                                     */}
      {/* ============================================================ */}
      <Header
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
      {/* SECTION 1: KPI GRID (FULL WIDTH)                             */}
      {/* ============================================================ */}
      <section className="w-full">
        <KpiGrid isPrivacyMode={isPrivacyMode} />
      </section>

      {/* ============================================================ */}
      {/* SECTION 2: 2-COLUMN BENTO GRID ON DESKTOP                    */}
      {/* LEFT: MAPS | RIGHT: LIVE ORDERS ACTIVITY FEED               */}
      {/* ============================================================ */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
        {/* Left Column: Maps Component */}
        <div className="w-full">
          <Maps isPrivacyMode={isPrivacyMode} />
        </div>

        {/* Right Column: LiveActivityFeed Component */}
        <div className="w-full">
          <LiveActivityFeed isPrivacyMode={isPrivacyMode} />
        </div>
      </section>

      {/* ============================================================ */}
      {/* SECTION 3: SMART ORDERS MANAGEMENT & COD FULFILLMENT         */}
      {/* ============================================================ */}
      <section className="w-full">
        <OrdersTable
          onSelectOrder={(ord) => setSelectedOrder(ord)}
          selectedOrderId={selectedOrder?.id}
        />
      </section>

      {/* ============================================================ */}
      {/* SECTION 4: PREDICTIVE INVENTORY AI ENGINE                    */}
      {/* ============================================================ */}
      <section className="w-full">
        <PredictiveStock />
      </section>

      {/* ============================================================ */}
      {/* SECTION 5: ADVANCED PREDICTIVE CHARTS (FULL WIDTH)           */}
      {/* ============================================================ */}
      <section className="w-full">
        <AdvancedCharts isPrivacyMode={isPrivacyMode} />
      </section>

      {/* ============================================================ */}
      {/* SIDE DRAWER: ORDER 360 DETAILS                               */}
      {/* ============================================================ */}
      <OrderDrawer
        order={selectedOrder}
        isOpen={Boolean(selectedOrder)}
        onClose={() => setSelectedOrder(null)}
      />

      {/* ============================================================ */}
      {/* FLOATING ACTION: AI COPILOT (FIXED BOTTOM-6 RIGHT-6)          */}
      {/* ============================================================ */}
      <AICopilot isPrivacyMode={isPrivacyMode} />
    </div>
  );
}
