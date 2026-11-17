"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ShoppingBag,
  Clock,
  Radio,
  Truck,
  ArrowUpRight,
  ShieldCheck,
  TrendingUp,
  PackageCheck,
  PhoneCall,
  Coins,
} from "lucide-react";
import dynamic from "next/dynamic";
import { Header } from "@/components/dashboard/Header";
import { KpiGrid } from "@/components/dashboard/KpiGrid";
import { OrdersTable } from "@/components/dashboard/OrdersTable";
import { OrderDrawer } from "@/components/dashboard/OrderDrawer";
import { PredictiveStock } from "@/components/dashboard/PredictiveStock";
import { MoroccanLogisticsMap } from "@/components/dashboard/MoroccanLogisticsMap";
import { WmsBarcodeScannerPanel } from "@/components/dashboard/WmsBarcodeScannerPanel";
import { MultiBrandPnlPanel } from "@/components/dashboard/MultiBrandPnlPanel";
import { MlahfnaFinancialDashboard } from "@/components/dashboard/MlahfnaFinancialDashboard";
import { OrderPipelineControlBar } from "@/components/dashboard/OrderPipelineControlBar";
import { IntegrationsHealthPulsePanel } from "@/components/dashboard/IntegrationsHealthPulsePanel";
import { OzonExpressWorkspace } from "@/components/logistics/OzonExpressWorkspace";
import { BrandAiRouterHub } from "@/components/ai/BrandAiRouterHub";
import { AnimatedNumber } from "@/components/ui/MotionPrimitives";
import type { Order } from "@/types/orders";

const AdvancedCharts = dynamic(
  () => import("@/components/dashboard/AdvancedCharts").then((mod) => mod.AdvancedCharts),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-[380px] rounded-2xl bg-[#121418]/80 backdrop-blur-xl border border-white/15 flex items-center justify-center animate-pulse">
        <div className="flex flex-col items-center gap-2 text-slate-400">
          <div className="w-8 h-8 rounded-full border-2 border-[#EF4444] border-t-transparent animate-spin" />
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
    customerCity: "Casablanca",
    customerCityAr: "الدار البيضاء",
    itemsSummary: "Pack Sahara Royal — 3 Mlahfas Soie",
    totalMad: "2,850 MAD",
    timeAgo: "Il y a 3 min",
    status: "EN_LIVRAISON",
    carrier: "Mlahfna Dedicated Fleet",
  },
  {
    id: "ord-2",
    orderNumber: "CMD-2026-9840",
    customerName: "Comptoir Textile du Sud (Gros)",
    customerCity: "Laâyoune",
    customerCityAr: "العيون",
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
    customerCity: "Kénitra",
    customerCityAr: "القنيطرة",
    itemsSummary: "Jacquard Sweater Signature + Mlahfa",
    totalMad: "1,420 MAD",
    timeAgo: "Il y a 14 min",
    status: "LIVRÉ",
    carrier: "Ozon Express",
  },
  {
    id: "ord-4",
    orderNumber: "CMD-2026-9838",
    customerName: "Boutique Sahara Élégance",
    customerCity: "Marrakech",
    customerCityAr: "مراكش",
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
    customerCity: "Casablanca",
    customerCityAr: "الدار البيضاء",
    itemsSummary: "Tissus Traditionnels Indigo (50m)",
    totalMad: "18,900 MAD",
    timeAgo: "Il y a 31 min",
    status: "EXPÉDIÉ",
    carrier: "Flotte Spéciale Sud",
  },
];

const CORE_DASHBOARD_SUMMARY = [
  {
    id: "daily-revenue",
    label: "Revenu du Jour",
    sublabel: "Chiffre d'affaires consolidé (7 marques)",
    value: 148250,
    suffix: " MAD",
    trend: "+18.4%",
    icon: Coins,
    highlight: true,
  },
  {
    id: "confirmation-rate",
    label: "Taux de Confirmation",
    sublabel: "Centre d'appel & WhatsApp AI",
    value: 78.4,
    suffix: "%",
    decimals: 1,
    trend: "+3.2%",
    icon: PhoneCall,
    highlight: false,
  },
  {
    id: "delivery-success",
    label: "Taux de Livraison",
    sublabel: "Colis livrés & encaissés",
    value: 84.9,
    suffix: "%",
    decimals: 1,
    trend: "+1.9%",
    icon: PackageCheck,
    highlight: false,
  },
  {
    id: "shipping-costs",
    label: "Coûts de Livraison",
    sublabel: "Frais transporteurs & retours",
    value: 12450,
    suffix: " MAD",
    trend: "-4.1%",
    icon: Truck,
    highlight: false,
  },
];

const LiveActivityFeed: React.FC<{ isPrivacyMode?: boolean }> = ({
  isPrivacyMode = false,
}) => {
  return (
    <div className="relative h-full flex flex-col justify-between overflow-hidden rounded-2xl bg-[#121418]/80 backdrop-blur-xl border border-white/15 p-5 sm:p-6 shadow-2xl transition-all duration-300 hover:border-[#EF4444]/40 hover:shadow-[0_0_25px_rgba(239,68,68,0.12)]">
      <div className="absolute top-0 right-0 w-48 h-48 bg-[#EF4444]/10 rounded-full blur-3xl pointer-events-none" />

      <div>
        <div className="flex items-start justify-between gap-3 mb-4 pb-3 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center h-10 w-10 rounded-xl bg-[#EF4444]/15 border border-[#EF4444]/30 text-[#EF4444]">
              <ShoppingBag className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-white tracking-tight">
                  Commandes en Direct
                </h3>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-[#EF4444] text-white font-semibold uppercase">
                  LIVE
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5" dir="rtl">
                شريط الطلبيات الحية • التجارة الإلكترونية والجملة
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#EF4444]/15 border border-[#EF4444]/30">
            <Radio className="h-3 w-3 text-[#EF4444] animate-pulse" />
            <span className="text-[10px] font-mono font-bold text-[#EF4444] uppercase tracking-wider">
              STREAM
            </span>
          </div>
        </div>

        <div className="space-y-2.5">
          {MOCK_LIVE_ORDERS.map((ord, idx) => (
            <motion.div
              key={ord.id}
              whileHover={{ x: 3 }}
              className={`group p-3 sm:p-3.5 rounded-xl border border-white/10 hover:border-[#EF4444]/50 transition-all duration-200 space-y-1.5 ${
                idx % 2 === 0 ? "bg-[#121418]/80" : "bg-white/[0.02]"
              }`}
            >
              <div className="flex items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2">
                  <span className="font-mono font-bold text-[#EF4444]">
                    {ord.orderNumber}
                  </span>
                  <span className="text-slate-600">•</span>
                  <span className="text-white font-medium truncate max-w-[140px] sm:max-w-[180px]">
                    {ord.customerName}
                  </span>
                </div>

                <span className="text-[10px] font-mono text-slate-400 shrink-0 flex items-center gap-1">
                  <Clock className="h-3 w-3 text-slate-400" />
                  {ord.timeAgo}
                </span>
              </div>

              <div className="flex items-center justify-between text-xs">
                <span className="text-[11px] text-slate-400 line-clamp-1">
                  {ord.itemsSummary}
                </span>
                <span className="text-[11px] font-semibold text-slate-300 shrink-0">
                  {ord.customerCity}
                </span>
              </div>

              <div className="flex items-center justify-between text-[11px] font-mono pt-1.5 border-t border-white/10">
                <span className="text-slate-400 text-[10px] flex items-center gap-1">
                  <Truck className="h-3 w-3 text-slate-400" />
                  {ord.carrier}
                </span>

                <div className="flex items-center gap-2.5">
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white/10 text-slate-200 border border-white/15">
                    {ord.status}
                  </span>

                  <span
                    dir="ltr"
                    className={`font-bold text-white tabular-nums ${
                      isPrivacyMode ? "blur-sm select-none" : ""
                    }`}
                  >
                    {ord.totalMad}
                  </span>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      <div className="pt-4 mt-3 border-t border-white/10 flex items-center justify-between text-xs text-slate-400 font-mono">
        <span className="flex items-center gap-1.5 text-slate-300">
          <ShieldCheck className="h-3.5 w-3.5 text-[#EF4444]" />
          COD 100% Rapproché
        </span>
        <Link
          href="/orders"
          className="flex items-center gap-1 text-[#EF4444] text-[11px] font-bold hover:underline"
        >
          <span>Toutes les Commandes (OMS)</span>
          <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>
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
    <div className="min-h-screen w-full bg-[#121418] text-white p-4 sm:p-6 lg:p-8 space-y-6 sm:space-y-7 relative overflow-x-hidden selection:bg-[#EF4444] selection:text-white">
      <div className="fixed top-0 left-1/4 w-[520px] h-[520px] bg-[#EF4444]/10 rounded-full blur-[160px] pointer-events-none -z-10" />
      <div className="fixed bottom-1/4 right-1/4 w-[520px] h-[520px] bg-[#EF4444]/5 rounded-full blur-[180px] pointer-events-none -z-10" />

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

      {/* MODULE 1: UNIFIED SEARCH, DYNAMIC PIPELINE FUNNEL & QUICK ACTION BAR */}
      <section className="w-full">
        <OrderPipelineControlBar />
      </section>

      {/* CORE EXECUTIVE 4-KPI SUMMARY CARDS */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {CORE_DASHBOARD_SUMMARY.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div
              key={kpi.id}
              className="group relative overflow-hidden rounded-2xl bg-[#121418]/80 backdrop-blur-xl border border-white/15 p-5 shadow-2xl transition-all duration-300 hover:border-[#EF4444]/50 hover:shadow-[0_0_28px_rgba(239,68,68,0.16)]"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    {kpi.label}
                  </p>
                  <p
                    dir="ltr"
                    className={`mt-2 text-2xl sm:text-3xl font-bold text-white tabular-nums tracking-tight ${
                      isPrivacyMode ? "blur-sm select-none" : ""
                    }`}
                  >
                    <AnimatedNumber
                      value={kpi.value}
                      decimals={kpi.decimals ?? 0}
                      suffix={kpi.suffix}
                    />
                  </p>
                </div>
                <div
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border ${
                    kpi.highlight
                      ? "bg-[#EF4444] border-[#EF4444] text-white shadow-lg shadow-[#EF4444]/30"
                      : "bg-white/5 border-white/15 text-[#EF4444] group-hover:bg-[#EF4444] group-hover:text-white transition-colors"
                  }`}
                >
                  <Icon className="h-5 w-5" />
                </div>
              </div>
              <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between text-xs">
                <span className="text-slate-400">{kpi.sublabel}</span>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#EF4444]/15 text-[#EF4444] font-mono font-bold border border-[#EF4444]/30">
                  <TrendingUp className="h-3 w-3" />
                  {kpi.trend}
                </span>
              </div>
            </div>
          );
        })}
      </section>

      {/* EXTENDED KPI TELEMETRY */}
      <section className="w-full">
        <KpiGrid isPrivacyMode={isPrivacyMode} />
      </section>

      {/* 2-COLUMN BENTO GRID: LOGISTICS MATRIX & LIVE ORDERS */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
        <div className="w-full">
          <MoroccanLogisticsMap />
        </div>
        <div className="w-full">
          <LiveActivityFeed isPrivacyMode={isPrivacyMode} />
        </div>
      </section>

      {/* COD ORDERS TABLE & MANAGEMENT PANEL */}
      <section className="w-full">
        <OrdersTable
          onSelectOrder={(ord) => setSelectedOrder(ord)}
          selectedOrderId={selectedOrder?.id}
        />
      </section>

      {/* MODULE B: BARCODE & SKU INVENTORY WMS INTEGRATION */}
      <section className="w-full">
        <WmsBarcodeScannerPanel />
      </section>

      {/* MODULE C: MULTI-BRAND P&L & TEAM PERFORMANCE */}
      <section className="w-full">
        <MultiBrandPnlPanel />
      </section>

      {/* 10 FINANCIAL & LOGISTICS DRILL-DOWN CARDS */}
      <section className="w-full">
        <MlahfnaFinancialDashboard />
      </section>

      {/* MODULE 4: LIVE API & WEBHOOKS HEALTH PULSE + MAKER-CHECKER */}
      <section className="w-full">
        <IntegrationsHealthPulsePanel />
      </section>

      {/* OZON EXPRESS API & 4-STEP BL WORKSPACE */}
      <section className="w-full">
        <OzonExpressWorkspace />
      </section>

      {/* OMNICHANNEL BRAND AI AGENT ROUTER */}
      <section className="w-full">
        <BrandAiRouterHub />
      </section>

      {/* PREDICTIVE INVENTORY ENGINE */}
      <section className="w-full">
        <PredictiveStock />
      </section>

      {/* ADVANCED PREDICTIVE CHARTS */}
      <section className="w-full">
        <AdvancedCharts isPrivacyMode={isPrivacyMode} />
      </section>

      {/* 360 ORDER DRAWER */}
      <OrderDrawer
        order={selectedOrder}
        isOpen={Boolean(selectedOrder)}
        onClose={() => setSelectedOrder(null)}
      />

      <AICopilot isPrivacyMode={isPrivacyMode} />
    </div>
  );
}
