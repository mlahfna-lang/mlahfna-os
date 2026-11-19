"use client";

import React, { useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import {
  TrendingUp,
  TrendingDown,
  Coins,
  Wallet,
  Receipt,
  RotateCcw,
  Ship,
  Banknote,
  ShoppingBag,
  RefreshCw,
  Zap,
  Users,
  X,
  ArrowUpRight,
  ChevronRight,
  ShieldAlert,
  PhoneCall,
  PackageCheck,
  Truck,
} from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  Tooltip,
} from "recharts";
import { DASHBOARD_KPIS, type KpiStat } from "./MockData";

export interface KpiGridProps {
  isPrivacyMode?: boolean;
}

// Map each KPI id to an appropriate Lucide icon
function getKpiIcon(id: string) {
  switch (id) {
    case "daily-revenue":
      return Coins;
    case "confirmation-rate":
      return PhoneCall;
    case "delivery-success":
      return PackageCheck;
    case "shipping-costs":
      return Truck;
    case "gross-revenue":
      return Coins;
    case "net-profit":
      return Wallet;
    case "operating-expenses":
      return Receipt;
    case "return-rate":
      return RotateCcw;
    case "active-containers":
      return Ship;
    case "cod-collected":
      return Banknote;
    case "avg-order-value":
      return ShoppingBag;
    case "inventory-turnover":
      return RefreshCw;
    case "customs-velocity":
      return Zap;
    case "customer-ltv":
      return Users;
    default:
      return TrendingUp;
  }
}

// Mini Circular Goal Progress Ring
const GoalRing = ({ percent, color }: { percent: number; color: string }) => {
  const radius = 14;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (Math.min(percent, 100) / 100) * circumference;

  return (
    <div className="relative flex items-center justify-center h-9 w-9 shrink-0">
      <svg className="w-9 h-9 transform -rotate-90" viewBox="0 0 36 36">
        <circle
          cx="18"
          cy="18"
          r={radius}
          className="stroke-white/15/60"
          strokeWidth="3"
          fill="transparent"
        />
        <circle
          cx="18"
          cy="18"
          r={radius}
          stroke={color}
          strokeWidth="3"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          fill="transparent"
          className="transition-all duration-1000 ease-out"
        />
      </svg>
      <span className="absolute text-[9px] font-mono font-bold text-slate-300">
        {Math.round(percent)}%
      </span>
    </div>
  );
};

const KPI_SEMANTIC_META: Record<
  string,
  { tone: "red" | "amber" | "green"; shortAr: string; shortFr: string; shortSub: string }
> = {
  "daily-revenue": { tone: "green", shortAr: "إيرادات اليوم", shortFr: "Revenu Jour", shortSub: "7 علامات" },
  "confirmation-rate": { tone: "amber", shortAr: "تأكيد الطلبات", shortFr: "Confirmation", shortSub: "واتساب والاتصال" },
  "delivery-success": { tone: "amber", shortAr: "نسبة التسليم", shortFr: "Livraison", shortSub: "تسليم وتحصيل" },
  "shipping-costs": { tone: "red", shortAr: "تكلفة الشحن", shortFr: "Frais Livraison", shortSub: "نقل ومرتجعات" },
  "gross-revenue": { tone: "green", shortAr: "رقم المعاملات", shortFr: "CA Brut", shortSub: "مقارنة M-1" },
  "net-profit": { tone: "green", shortAr: "صافي التشغيل", shortFr: "Bénéfice Net", shortSub: "هامش 26.1%" },
  "operating-expenses": { tone: "red", shortAr: "مصاريف التشغيل", shortFr: "Charges Op.", shortSub: "إعلانات وشحن" },
  "return-rate": { tone: "red", shortAr: "نسبة المرتجعات", shortFr: "Retours", shortSub: "الهدف < 8%" },
  "active-containers": { tone: "amber", shortAr: "الحاويات النشطة", shortFr: "Conteneurs", shortSub: "طنجة المتوسط" },
  "cod-collected": { tone: "green", shortAr: "تحصيل COD", shortFr: "COD Encaissé", shortSub: "مطابقة 5141" },
  "avg-order-value": { tone: "green", shortAr: "متوسط الطلب", shortFr: "Panier Moyen", shortSub: "طلب مزدوج" },
  "inventory-turnover": { tone: "amber", shortAr: "دوران المخزون", shortFr: "Rotation Stock", shortSub: "كل 43 يوم" },
  "customs-velocity": { tone: "amber", shortAr: "سرعة الجمارك", shortFr: "Dédouanement", shortSub: "متوسط التخليص" },
  "customer-ltv": { tone: "green", shortAr: "قيمة العميل", shortFr: "LTV Client", shortSub: "ولاء وتكرار" },
};

const KPI_TONE_COLORS: Record<
  "red" | "amber" | "green",
  { hex: string; badgeCls: string; hoverCls: string }
> = {
  red: {
    hex: "#EF4444",
    badgeCls: "bg-[#EF4444]/15 text-[#EF4444] border-[#EF4444]/35",
    hoverCls: "hover:border-[#EF4444]/70 hover:shadow-[0_12px_32px_rgba(239,68,68,0.16)]",
  },
  amber: {
    hex: "#F59E0B",
    badgeCls: "bg-amber-400/15 text-amber-300 border-amber-400/35",
    hoverCls: "hover:border-amber-400/60 hover:shadow-[0_12px_32px_rgba(245,158,11,0.14)]",
  },
  green: {
    hex: "#10B981",
    badgeCls: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
    hoverCls: "hover:border-emerald-400/60 hover:shadow-[0_12px_32px_rgba(16,185,129,0.14)]",
  },
};

const emptySubscribe = () => () => {};

export const KpiGrid: React.FC<KpiGridProps> = ({ isPrivacyMode = false }) => {
  const [selectedKpi, setSelectedKpi] = useState<KpiStat | null>(null);
  const prefersReducedMotion = useReducedMotion();
  const isMounted = React.useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  return (
    <section className="w-full space-y-4">
      {/* KPI Section Sub-header */}
      <div className="flex items-center justify-between px-1">
        <div className="flex items-center gap-2">
          <div className="h-2 w-2 rounded-full bg-[#EF4444] animate-pulse" />
          <h2 className="text-sm font-bold tracking-wider text-slate-200 uppercase font-mono">
            Indicateurs Stratégiques • المؤشرات الاستراتيجية
          </h2>
        </div>
        <div className="text-[11px] font-mono text-slate-400">
          Mise à jour en temps réel: <span className="text-[#EF4444]">3s</span>
        </div>
      </div>

      {/* Responsive Grid: 1 col on mobile, 2 cols on tablet, 5 cols on large screens */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        {DASHBOARD_KPIS.map((kpi, index) => {
          const Icon = getKpiIcon(kpi.id);
          const meta = KPI_SEMANTIC_META[kpi.id] ?? {
            tone: kpi.isPositive ? ("green" as const) : ("red" as const),
            shortAr: kpi.titleAr,
            shortFr: kpi.title,
            shortSub: kpi.timeframe,
          };
          const toneStyle = KPI_TONE_COLORS[meta.tone];
          const primaryColor = toneStyle.hex;

          return (
            <motion.div
              key={kpi.id}
              initial={prefersReducedMotion ? false : { opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.04, duration: 0.3 }}
              whileHover={prefersReducedMotion ? undefined : { y: -4, scale: 1.012, transition: { duration: 0.15 } }}
              whileTap={prefersReducedMotion ? undefined : { scale: 0.985 }}
              onClick={() => setSelectedKpi(kpi)}
              className={`group relative flex flex-col justify-between overflow-hidden rounded-3xl bg-[#121418]/80 backdrop-blur-xl border border-white/15 p-4 sm:p-5 shadow-xl cursor-pointer transition-colors duration-300 ${toneStyle.hoverCls}`}
            >
              {/* Subtle top ambient glow */}
              <div
                className="absolute -top-12 -right-12 h-24 w-24 rounded-full blur-2xl opacity-20 group-hover:opacity-45 transition-opacity pointer-events-none"
                style={{ backgroundColor: primaryColor }}
              />

              {/* Occasional Light-Sweep Shimmer */}
              <div
                aria-hidden="true"
                className="kpi-shimmer-sweep pointer-events-none absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-white/[0.06] to-transparent"
                style={{ animationDelay: `${index * 0.55}s` }}
              />

              {/* CARD HEADER: ICON + TITLE + GOAL RING */}
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div
                      className="flex items-center justify-center h-10 w-10 rounded-2xl border transition-colors shadow-inner shrink-0"
                      style={{
                        backgroundColor: `${primaryColor}18`,
                        borderColor: `${primaryColor}40`,
                        color: primaryColor,
                      }}
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                    <div className="min-w-0">
                      {/* Arabic Primary Title + Live Beacon */}
                      <div className="flex items-center justify-end gap-1.5" dir="rtl">
                        <span className="relative flex h-2 w-2 shrink-0">
                          <span
                            className="kpi-beacon-ping absolute inline-flex h-full w-full rounded-full"
                            style={{ backgroundColor: primaryColor }}
                          />
                          <span
                            className="relative inline-flex rounded-full h-2 w-2"
                            style={{ backgroundColor: primaryColor }}
                          />
                        </span>
                        <p
                          title={kpi.titleAr}
                          className="text-xs font-bold text-white tracking-wide truncate"
                        >
                          {meta.shortAr}
                        </p>
                      </div>
                      {/* French Subtitle */}
                      <p
                        title={kpi.title}
                        className="text-[11px] font-medium text-slate-400 truncate"
                      >
                        {meta.shortFr}
                      </p>
                    </div>
                  </div>

                  {/* Goal Completion Progress */}
                  <GoalRing percent={kpi.goalPercent} color={primaryColor} />
                </div>

                {/* MAIN NUMERICAL VALUE WITH LIVE 3-SECOND PULSE */}
                <div className="pt-1">
                  <div className="flex items-baseline gap-1.5">
                    <motion.span
                      animate={{
                        scale: [1, 1.025, 1],
                      }}
                      transition={{
                        duration: 1.2,
                        repeat: Infinity,
                        repeatDelay: 3,
                        ease: "easeInOut",
                      }}
                      className={`text-2xl sm:text-[26px] font-black font-mono tracking-tight text-white tabular-nums ${
                        isPrivacyMode && kpi.isMonetary ? "blur-md select-none" : ""
                      }`}
                    >
                      {kpi.value}
                    </motion.span>
                    <span
                      className="text-xs font-mono font-semibold"
                      style={{ color: primaryColor }}
                    >
                      {kpi.currency}
                    </span>
                  </div>

                  {/* Trend Indicator & Timeframe */}
                  <div className="flex items-center justify-between gap-2 mt-1.5 text-[11px]">
                    <div
                      className={`flex items-center gap-1 font-mono font-semibold px-2 py-0.5 rounded-lg border ${toneStyle.badgeCls}`}
                    >
                      {kpi.isPositive ? (
                        <TrendingUp className="h-3 w-3" />
                      ) : (
                        <TrendingDown className="h-3 w-3" />
                      )}
                      <span>
                        {kpi.changePercent > 0 ? `+${kpi.changePercent}` : kpi.changePercent}%
                      </span>
                    </div>

                    <span title={kpi.timeframe} className="text-slate-400 truncate text-[10px]">
                      {meta.shortSub}
                    </span>
                  </div>
                </div>
              </div>

              {/* CARD FOOTER: RECHARTS SPARKLINE */}
              <div className="mt-3 -mx-2 -mb-2 pt-1 border-t border-white/15/40">
                <div className="h-10 w-full">
                  {isMounted ? (
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart
                        data={kpi.sparkline}
                        margin={{ top: 2, right: 2, left: 2, bottom: 0 }}
                      >
                        <defs>
                          <linearGradient id={`grad-${kpi.id}`} x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor={primaryColor} stopOpacity={0.45} />
                            <stop offset="100%" stopColor={primaryColor} stopOpacity={0.0} />
                          </linearGradient>
                        </defs>
                        <Tooltip
                          content={({ active, payload }) => {
                            if (active && payload && payload.length) {
                              const point = payload[0].payload as { period: string; value: number };
                              return (
                                <div className="rounded-lg bg-[#121418] border border-white/15 px-2 py-1 text-[10px] font-mono text-white shadow-xl">
                                  <span className="text-slate-400">{point.period}: </span>
                                  <span className="font-bold text-[#EF4444]">
                                    {isPrivacyMode && kpi.isMonetary
                                      ? "••••••"
                                      : point.value.toLocaleString()}
                                  </span>
                                </div>
                              );
                            }
                            return null;
                          }}
                        />
                        <Area
                          type="monotone"
                          dataKey="value"
                          stroke={primaryColor}
                          strokeWidth={2}
                          fillOpacity={1}
                          fill={`url(#grad-${kpi.id})`}
                          isAnimationActive={true}
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="h-full w-full bg-[#121418]/40 animate-pulse rounded-lg" />
                  )}
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* DRILL-DOWN MODAL */}
      <AnimatePresence>
        {selectedKpi && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedKpi(null)}
              className="absolute inset-0 bg-[#0A0C16]/80 backdrop-blur-md cursor-pointer"
            />

            {/* Modal Box */}
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 15 }}
              transition={{ type: "spring", damping: 25, stiffness: 350 }}
              className="relative w-full max-w-2xl overflow-hidden rounded-3xl bg-[#121418] border border-white/15 shadow-2xl z-10"
            >
              {/* Top Accent Line */}
              <div className="h-1 w-full bg-gradient-to-r from-[#DC2626] via-[#EF4444] to-[#EF4444]" />

              <div className="p-6 sm:p-7 space-y-6">
                {/* Header */}
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono font-semibold text-[#EF4444] uppercase tracking-wider px-2 py-0.5 rounded-md bg-[#EF4444]/10 border border-[#EF4444]/20">
                        {selectedKpi.category}
                      </span>
                      <h3 className="text-lg font-bold text-white">
                        {selectedKpi.title}
                      </h3>
                    </div>
                    <p className="text-sm font-bold text-slate-300 mt-1" dir="rtl">
                      {selectedKpi.titleAr}
                    </p>
                  </div>

                  <button
                    onClick={() => setSelectedKpi(null)}
                    className="flex items-center justify-center h-9 w-9 rounded-2xl bg-[#121418] border border-white/15 text-slate-400 hover:text-white hover:border-[#EF4444]/60 transition-colors cursor-pointer"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                {/* Main Highlight Row */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-2xl bg-[#121418]/90 border border-white/15">
                  <div>
                    <span className="text-[11px] font-mono text-slate-400 uppercase">
                      Valeur Actuelle (Novembre 2026)
                    </span>
                    <div className="flex items-baseline gap-2 mt-1">
                      <span
                        className={`text-3xl font-black font-mono text-white tabular-nums ${
                          isPrivacyMode && selectedKpi.isMonetary ? "blur-md select-none" : ""
                        }`}
                      >
                        {selectedKpi.value}
                      </span>
                      <span className="text-sm font-mono text-[#EF4444]">
                        {selectedKpi.currency}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-col justify-center">
                    <span className="text-[11px] font-mono text-slate-400 uppercase">
                      Taux de Réalisation Objectif
                    </span>
                    <div className="flex items-center gap-3 mt-1.5">
                      <div className="flex-1 h-3 rounded-full bg-[#121418] overflow-hidden border border-white/15">
                        <div
                          className="h-full bg-gradient-to-r from-[#DC2626] to-[#EF4444] transition-all duration-500"
                          style={{ width: `${Math.min(selectedKpi.goalPercent, 100)}%` }}
                        />
                      </div>
                      <span className="text-sm font-mono font-bold text-[#EF4444]">
                        {selectedKpi.goalPercent}%
                      </span>
                    </div>
                  </div>
                </div>

                {/* Summary & Analysis */}
                <div className="space-y-2">
                  <h4 className="text-xs font-mono font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
                    <ShieldAlert className="h-3.5 w-3.5 text-[#EF4444]" />
                    <span>Analyse Décisionnelle & Impact Opérationnel</span>
                  </h4>
                  <p className="text-xs text-slate-300 leading-relaxed bg-[#121418]/50 p-3.5 rounded-xl border border-white/15/50">
                    {selectedKpi.drilldown.summary}
                  </p>
                </div>

                {/* Sub-metrics Grid */}
                <div className="space-y-2">
                  <h4 className="text-xs font-mono font-bold text-slate-300 uppercase tracking-wider">
                    Décomposition par Segment
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {selectedKpi.drilldown.subMetrics.map((sub, i) => (
                      <div
                        key={i}
                        className="p-3 rounded-xl bg-[#121418]/80 border border-white/15 space-y-1"
                      >
                        <p className="text-[10px] text-slate-400 font-medium truncate">
                          {sub.label}
                        </p>
                        <p className="text-xs font-bold text-white font-mono" dir="rtl">
                          {sub.labelAr}
                        </p>
                        <p
                          className={`text-sm font-mono font-bold text-[#EF4444] pt-1 ${
                            isPrivacyMode && selectedKpi.isMonetary ? "blur-sm select-none" : ""
                          }`}
                        >
                          {sub.value}
                        </p>
                        <span className="inline-block text-[10px] font-mono font-medium text-emerald-400">
                          {sub.change}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Breakdown List */}
                <div className="space-y-2">
                  <h4 className="text-xs font-mono font-bold text-slate-300 uppercase tracking-wider">
                    Répartition par Pôle Géographique / Ligne
                  </h4>
                  <div className="space-y-2">
                    {selectedKpi.drilldown.breakdownChart.map((item, i) => (
                      <div
                        key={i}
                        className="flex items-center justify-between p-2.5 rounded-xl bg-[#121418]/60 border border-white/15/60 text-xs"
                      >
                        <span className="font-medium text-slate-300 flex items-center gap-2">
                          <ChevronRight className="h-3 w-3 text-[#EF4444]" />
                          {item.name}
                        </span>
                        <span
                          className={`font-mono font-bold text-white ${
                            isPrivacyMode && selectedKpi.isMonetary ? "blur-sm select-none" : ""
                          }`}
                        >
                          {item.amount.toLocaleString()} {selectedKpi.currency}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Footer Action */}
                <div className="pt-2 flex justify-end">
                  <button
                    onClick={() => setSelectedKpi(null)}
                    className="flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-gradient-to-r from-[#DC2626] to-[#EF4444] text-white text-xs font-bold shadow-lg shadow-[#DC2626]/25 hover:opacity-95 transition-opacity cursor-pointer"
                  >
                    <span>Fermer le Rapport Détaillé</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  );
};
