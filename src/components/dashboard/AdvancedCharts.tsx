"use client";

import React, { useState, useMemo } from "react";
import { motion } from "framer-motion";
import {
  TrendingUp,
  Sliders,
  PieChart as PieIcon,
  BarChart3,
  Radar as RadarIcon,
  ShieldCheck,
  Calculator,
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell,
  PieChart,
  Pie,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  AreaChart,
  Area,
} from "recharts";
import {
  CASHFLOW_WATERFALL,
  AGING_RECEIVABLES,
  ANOMALY_RADAR_DATA,
  SIX_MONTHS_FINANCIALS,
} from "./MockData";

export interface AdvancedChartsProps {
  isPrivacyMode?: boolean;
}

// 3D Tilt Card Container using Framer Motion
const TiltCard: React.FC<{
  children: React.ReactNode;
  className?: string;
}> = ({ children, className = "" }) => {
  const [rotateX, setRotateX] = useState(0);
  const [rotateY, setRotateY] = useState(0);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    // Smooth subtle tilt (+/- 4 degrees)
    const rX = ((y - centerY) / centerY) * -4.5;
    const rY = ((x - centerX) / centerX) * 4.5;
    setRotateX(rX);
    setRotateY(rY);
  };

  const handleMouseLeave = () => {
    setRotateX(0);
    setRotateY(0);
  };

  return (
    <motion.div
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      animate={{ rotateX, rotateY }}
      transition={{ type: "spring", stiffness: 350, damping: 25 }}
      style={{ perspective: 1200, transformStyle: "preserve-3d" }}
      className={`rounded-3xl bg-[#052659]/80 backdrop-blur-xl border border-[#5483B3]/25 p-5 sm:p-6 shadow-2xl transition-colors hover:border-[#5483B3]/40 ${className}`}
    >
      <div style={{ transform: "translateZ(15px)" }}>{children}</div>
    </motion.div>
  );
};

const emptySubscribe = () => () => {};

export const AdvancedCharts: React.FC<AdvancedChartsProps> = ({
  isPrivacyMode = false,
}) => {
  const isMounted = React.useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  // What-If Simulator: Ad Spend Delta (%)
  const [adSpendDeltaPct, setAdSpendDeltaPct] = useState<number>(25);

  // Dynamic calculations for the What-If Simulator
  const baseAdSpend = 919700; // MAD
  const baseRevenue = 18450200; // MAD
  const baseNetProfit = 4820500; // MAD

  const simulatorSimulation = useMemo(() => {
    const newAdSpend = baseAdSpend * (1 + adSpendDeltaPct / 100);
    const addedSpend = newAdSpend - baseAdSpend;
    // Diminishing returns: base ROAS is ~5.2, marginal ROAS on delta is ~4.4
    const generatedRevenue = baseRevenue + addedSpend * 4.4;
    // COGS ~ 42%, Logistics ~ 12%, Other ~ 10%
    const addedCogs = (generatedRevenue - baseRevenue) * 0.42;
    const addedLogistics = (generatedRevenue - baseRevenue) * 0.11;
    const projectedProfit =
      baseNetProfit +
      (generatedRevenue - baseRevenue) -
      addedCogs -
      addedLogistics -
      addedSpend;

    // 6-month projected curve with adjusted budget
    const projectedCurve = SIX_MONTHS_FINANCIALS.map((item, idx) => {
      const factor = 1 + (adSpendDeltaPct / 100) * (0.4 + (idx / 5) * 0.6);
      return {
        month: item.month.split(" ")[0],
        baselineProfit: item.netProfit,
        projectedProfit: Math.round(item.netProfit * factor),
        projectedRevenue: Math.round(item.grossRevenue * factor),
      };
    });

    return {
      newAdSpend,
      generatedRevenue,
      projectedProfit,
      profitChangePct: ((projectedProfit - baseNetProfit) / baseNetProfit) * 100,
      projectedCurve,
    };
  }, [adSpendDeltaPct, baseAdSpend, baseRevenue, baseNetProfit]);

  // Waterfall formatted data (absolute values for height, color coding for expense vs income)
  const waterfallFormattedData = useMemo(() => {
    return CASHFLOW_WATERFALL.map((item) => ({
      ...item,
      displayAmount: Math.abs(item.amountMad),
      fillColor:
        item.type === "INCOME"
          ? "#5483B3"
          : item.type === "FINAL"
          ? "#5483B3"
          : "#052659",
    }));
  }, []);

  // Total B2B Debts for Donut Chart Center
  const totalReceivables = useMemo(() => {
    return AGING_RECEIVABLES.reduce((sum, item) => sum + item.amountMad, 0);
  }, []);

  return (
    <div className="w-full space-y-6">
      {/* SECTION HEADER */}
      <div className="flex items-center justify-between px-1">
        <div className="flex items-center gap-2">
          <div className="h-2 w-2 rounded-full bg-[#052659] animate-pulse" />
          <h2 className="text-sm font-bold tracking-wider text-slate-200 uppercase font-mono">
            Analytique Financière & Modélisation Prédictive
          </h2>
        </div>
        <span className="text-[11px] font-mono text-slate-400">
          Moteur CGNC & Algorithmes IA
        </span>
      </div>

      {/* 4-CHART BENTO GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* ============================================================ */}
        {/* 1. CASH FLOW WATERFALL (COL-SPAN 7)                          */}
        {/* ============================================================ */}
        <TiltCard className="lg:col-span-7 flex flex-col justify-between">
          <div>
            <div className="flex items-start justify-between gap-3 mb-2">
              <div className="flex items-center gap-2.5">
                <div className="flex items-center justify-center h-9 w-9 rounded-2xl bg-[#021024]/70 border border-[#5483B3]/30 text-[#C1E8FF]">
                  <BarChart3 className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white flex items-center gap-2">
                    <span>Cascade des Flux de Trésorerie (Waterfall)</span>
                  </h3>
                  <p className="text-xs text-[#7DA0CA]" dir="rtl">
                    تحليل تدفق السيولة من المبيعات إلى صافي الأرباح
                  </p>
                </div>
              </div>

              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-[#10B981]/15 text-[#10B981] border border-[#10B981]/30 font-bold">
                Résultat: +4.82M MAD
              </span>
            </div>

            <p className="text-xs text-[#7DA0CA] mb-4">
              Décomposition détaillée: Ventes Brutes ➔ Achats COGS ➔ Droits Douane ➔ Fret & Dernier Km ➔ Marketing ➔ Masse Salariale.
            </p>

            {/* Waterfall BarChart */}
            <div className="h-64 sm:h-72 w-full">
              {isMounted ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={waterfallFormattedData}
                    margin={{ top: 15, right: 10, left: -10, bottom: 25 }}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="#5483B3"
                      opacity={0.2}
                      vertical={false}
                    />
                    <XAxis
                      dataKey="stage"
                      stroke="#7DA0CA"
                      fontSize={10}
                      tickLine={false}
                      angle={-18}
                      textAnchor="end"
                      height={45}
                    />
                    <YAxis
                      stroke="#7DA0CA"
                      fontSize={10}
                      tickLine={false}
                      tickFormatter={(val) =>
                        isPrivacyMode ? "•••" : `${(val / 1000000).toFixed(1)}M`
                      }
                    />
                    <Tooltip
                      content={({ active, payload }) => {
                        if (active && payload && payload.length) {
                          const data = payload[0].payload as {
                            stage: string;
                            stageAr: string;
                            amountMad: number;
                            description: string;
                          };
                          const isExp = data.amountMad < 0;
                          return (
                            <div className="rounded-2xl bg-[#021024]/95 backdrop-blur-xl border border-[#5483B3]/30 p-3 text-xs shadow-2xl space-y-1">
                              <p className="font-bold text-white">{data.stage}</p>
                              <p className="text-[11px] text-[#C1E8FF] font-bold" dir="rtl">
                                {data.stageAr}
                              </p>
                              <p
                                className={`text-sm font-mono font-black tabular-nums ${
                                  isExp ? "text-[#EF4444]" : "text-[#10B981]"
                                }`}
                              >
                                {isPrivacyMode
                                  ? "•••••• MAD"
                                  : `${data.amountMad > 0 ? "+" : ""}${data.amountMad.toLocaleString()} MAD`}
                              </p>
                              <p className="text-[10px] text-[#7DA0CA] border-t border-[#5483B3]/20 pt-1">
                                {data.description}
                              </p>
                            </div>
                          );
                        }
                        return null;
                      }}
                    />
                    <Bar dataKey="displayAmount" radius={[8, 8, 2, 2]}>
                      {waterfallFormattedData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.fillColor} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full w-full bg-[#021024]/50 animate-pulse rounded-2xl" />
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between text-[11px] text-[#7DA0CA] pt-3 border-t border-[#5483B3]/20 font-mono">
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-[#5483B3]" /> Ventes Brutes
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-[#052659]" /> Charges d&apos;Exploitation
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-[#10B981]" /> Résultat Net d&apos;Exploitation
            </span>
          </div>
        </TiltCard>

        {/* ============================================================ */}
        {/* 2. AGING RECEIVABLES (DONUT PIECHART - COL-SPAN 5)           */}
        {/* ============================================================ */}
        <TiltCard className="lg:col-span-5 flex flex-col justify-between">
          <div>
            <div className="flex items-start justify-between gap-3 mb-2">
              <div className="flex items-center gap-2.5">
                <div className="flex items-center justify-center h-9 w-9 rounded-2xl bg-[#5483B3]/15 border border-[#5483B3]/30 text-[#5483B3]">
                  <PieIcon className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">
                    Créances Clients & Recouvrement
                  </h3>
                  <p className="text-xs text-slate-400" dir="rtl">
                    مستحقات الزبائن وديون التجارة بالجملة (CGNC 3421)
                  </p>
                </div>
              </div>

              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-[#5483B3]/15 text-[#5483B3] border border-[#5483B3]/30 font-semibold">
                Encours 8.66M
              </span>
            </div>

            <p className="text-xs text-slate-300 mb-2">
              Surveillance rigoureuse des délais de paiement wholesale.
            </p>

            {/* Donut Chart with Center Total */}
            <div className="relative h-60 sm:h-64 w-full flex items-center justify-center">
              {/* Center Donut Label */}
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none z-10">
                <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider">
                  Total Créances
                </span>
                <span
                  className={`text-lg sm:text-xl font-black font-mono text-white tracking-tight ${
                    isPrivacyMode ? "blur-md select-none" : ""
                  }`}
                >
                  {(totalReceivables / 1000000).toFixed(2)}M
                </span>
                <span className="text-[10px] font-mono font-semibold text-[#5483B3]">
                  MAD
                </span>
              </div>

              {isMounted ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Tooltip
                      content={({ active, payload }) => {
                        if (active && payload && payload.length) {
                          const data = payload[0].payload as {
                            bucket: string;
                            bucketAr: string;
                            amountMad: number;
                            percentage: number;
                            count: number;
                          };
                          return (
                            <div className="rounded-2xl bg-[#021024]/95 backdrop-blur-xl border border-[#5483B3]/30 p-3 text-xs shadow-2xl space-y-1">
                              <p className="font-bold text-white">{data.bucket}</p>
                              <p className="text-[11px] text-[#C1E8FF]" dir="rtl">
                                {data.bucketAr}
                              </p>
                              <p className="text-sm font-mono font-black text-[#C1E8FF] tabular-nums">
                                {isPrivacyMode
                                  ? "•••••• MAD"
                                  : `${data.amountMad.toLocaleString()} MAD`}
                              </p>
                              <p className="text-[10px] text-[#7DA0CA] font-mono tabular-nums">
                                {data.percentage}% • {data.count} Factures
                              </p>
                            </div>
                          );
                        }
                        return null;
                      }}
                    />
                    <Pie
                      data={AGING_RECEIVABLES}
                      dataKey="amountMad"
                      nameKey="bucket"
                      cx="50%"
                      cy="50%"
                      innerRadius={65}
                      outerRadius={92}
                      paddingAngle={3}
                      stroke="#021024"
                      strokeWidth={2}
                    >
                      {AGING_RECEIVABLES.map((entry, index) => (
                        <Cell key={`slice-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full w-full bg-[#021024]/50 animate-pulse rounded-2xl" />
              )}
            </div>
          </div>

          {/* Slices Legend Breakdown */}
          <div className="grid grid-cols-2 gap-2 text-[11px] font-mono pt-2 border-t border-[#5483B3]/20">
            {AGING_RECEIVABLES.map((slice, i) => (
              <div key={i} className="flex items-center gap-2">
                <span
                  className="h-2.5 w-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: slice.color }}
                />
                <span className="text-[#C1E8FF] truncate">{slice.bucket.split(" ")[0]} {slice.bucket.split(" ")[1]}</span>
                <span className="text-[#7DA0CA] ml-auto font-bold tabular-nums">{slice.percentage}%</span>
              </div>
            ))}
          </div>
        </TiltCard>

        {/* ============================================================ */}
        {/* 3. ANOMALY RADAR CHART (COL-SPAN 5)                          */}
        {/* ============================================================ */}
        <TiltCard className="lg:col-span-5 flex flex-col justify-between">
          <div>
            <div className="flex items-start justify-between gap-3 mb-2">
              <div className="flex items-center gap-2.5">
                <div className="flex items-center justify-center h-9 w-9 rounded-2xl bg-[#021024]/70 border border-[#5483B3]/30 text-[#C1E8FF]">
                  <RadarIcon className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white flex items-center gap-2">
                    <span>Radar de Détection des Anomalies</span>
                  </h3>
                  <p className="text-xs text-[#7DA0CA]" dir="rtl">
                    رادار مراقبة المخاطر الأمنية والشبهات المالية واللوجستية
                  </p>
                </div>
              </div>

              <span className="flex items-center gap-1 text-[10px] font-mono px-2 py-0.5 rounded-full bg-[#021024]/80 text-[#C1E8FF] border border-[#5483B3]/30 font-bold">
                <ShieldCheck className="h-3 w-3 text-[#10B981]" />
                SÉCURISÉ
              </span>
            </div>

            <p className="text-xs text-[#7DA0CA] mb-2">
              Comparaison en temps réel: Score Actuel vs Seuil d&apos;Alerte Critique (Red Team).
            </p>

            {/* Recharts RadarChart */}
            <div className="h-64 sm:h-72 w-full flex items-center justify-center">
              {isMounted ? (
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    data={ANOMALY_RADAR_DATA}
                  >
                    <PolarGrid stroke="#5483B3" opacity={0.25} />
                    <PolarAngleAxis
                      dataKey="dimension"
                      tick={{ fill: "#7DA0CA", fontSize: 10 }}
                    />
                    <PolarRadiusAxis
                      angle={30}
                      domain={[0, 100]}
                      stroke="#5483B3"
                      tick={{ fill: "#7DA0CA", fontSize: 9 }}
                    />
                    <Radar
                      name="Score Actuel"
                      dataKey="currentScore"
                      stroke="#5483B3"
                      fill="#5483B3"
                      fillOpacity={0.4}
                    />
                    <Radar
                      name="Seuil Alerte"
                      dataKey="threshold"
                      stroke="#EF4444"
                      fill="#EF4444"
                      fillOpacity={0.15}
                    />
                    <Tooltip
                      content={({ active, payload }) => {
                        if (active && payload && payload.length) {
                          const data = payload[0].payload as {
                            dimension: string;
                            dimensionAr: string;
                            currentScore: number;
                            threshold: number;
                          };
                          return (
                            <div className="rounded-2xl bg-[#021024]/95 backdrop-blur-xl border border-[#5483B3]/30 p-3 text-xs shadow-2xl space-y-1">
                              <p className="font-bold text-white">{data.dimension}</p>
                              <p className="text-[11px] text-[#C1E8FF]" dir="rtl">
                                {data.dimensionAr}
                              </p>
                              <p className="text-[#7DA0CA] font-mono">
                                Score: <strong className="text-[#C1E8FF] tabular-nums">{data.currentScore}/100</strong>
                              </p>
                              <p className="text-[#7DA0CA] font-mono">
                                Seuil Max: <strong className="text-[#EF4444] tabular-nums">{data.threshold}/100</strong>
                              </p>
                            </div>
                          );
                        }
                        return null;
                      }}
                    />
                  </RadarChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full w-full bg-[#021024]/50 animate-pulse rounded-2xl" />
              )}
            </div>
          </div>

          <div className="flex items-center justify-between text-[11px] text-[#7DA0CA] pt-3 border-t border-[#5483B3]/20 font-mono">
            <span className="flex items-center gap-1.5 text-[#5483B3]">
              <span className="h-2 w-2 rounded-full bg-[#5483B3]" /> Score en cours
            </span>
            <span className="flex items-center gap-1.5 text-[#EF4444]">
              <span className="h-2 w-2 rounded-full bg-[#EF4444]" /> Seuil Critique
            </span>
            <span className="text-[#7DA0CA]">Status: 0 Brèches</span>
          </div>
        </TiltCard>

        {/* ============================================================ */}
        {/* 4. WHAT-IF AD SPEND SIMULATOR (COL-SPAN 7)                   */}
        {/* ============================================================ */}
        <TiltCard className="lg:col-span-7 flex flex-col justify-between">
          <div>
            <div className="flex items-start justify-between gap-3 mb-2">
              <div className="flex items-center gap-2.5">
                <div className="flex items-center justify-center h-9 w-9 rounded-2xl bg-[#5483B3]/15 border border-[#5483B3]/30 text-[#5483B3]">
                  <Sliders className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white flex items-center gap-2">
                    <span>Simulateur &apos;What-If&apos; • Budget Publicitaire</span>
                  </h3>
                  <p className="text-xs text-slate-400" dir="rtl">
                    محاكي نمو الأرباح الصافية بدلالة زيادة الميزانية الإعلانية
                  </p>
                </div>
              </div>

              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-[#5483B3]/15 text-[#5483B3] border border-[#5483B3]/30 font-semibold">
                Algorithme Prédictif
              </span>
            </div>

            {/* Slider Control Bar */}
            <div className="my-4 p-4 rounded-2xl bg-[#021024]/80 border border-[#5483B3]/25 space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-xs font-mono font-bold text-[#C1E8FF] flex items-center gap-2">
                  <Calculator className="h-3.5 w-3.5 text-[#5483B3]" />
                  <span>Variation Budget Ads (Meta, TikTok, Google):</span>
                </label>
                <span className="text-sm font-mono font-bold text-[#C1E8FF] px-2.5 py-0.5 rounded-lg bg-[#5483B3]/20 border border-[#5483B3]/40 tabular-nums">
                  {adSpendDeltaPct > 0 ? `+${adSpendDeltaPct}` : adSpendDeltaPct}%
                </span>
              </div>

              {/* Range Slider */}
              <input
                type="range"
                min={-30}
                max={100}
                step={5}
                value={adSpendDeltaPct}
                onChange={(e) => setAdSpendDeltaPct(Number(e.target.value))}
                className="w-full h-2 rounded-lg bg-[#052659] accent-[#5483B3] cursor-pointer"
              />

              {/* Calculated Outputs Summary */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1 text-xs">
                <div className="p-2.5 rounded-xl bg-[#052659]/60 border border-[#5483B3]/20">
                  <span className="text-[10px] text-[#7DA0CA] font-mono block">Nouveau Budget Ads:</span>
                  <strong
                    className={`font-mono text-white text-sm tabular-nums font-bold ${
                      isPrivacyMode ? "blur-sm select-none" : ""
                    }`}
                  >
                    {Math.round(simulatorSimulation.newAdSpend).toLocaleString()} MAD
                  </strong>
                </div>

                <div className="p-2.5 rounded-xl bg-[#052659]/60 border border-[#5483B3]/20">
                  <span className="text-[10px] text-[#7DA0CA] font-mono block">CA Projeté Estimé:</span>
                  <strong
                    className={`font-mono text-[#C1E8FF] text-sm tabular-nums font-bold ${
                      isPrivacyMode ? "blur-sm select-none" : ""
                    }`}
                  >
                    {Math.round(simulatorSimulation.generatedRevenue).toLocaleString()} MAD
                  </strong>
                </div>

                <div className="p-2.5 rounded-xl bg-[#052659]/60 border border-[#5483B3]/20">
                  <span className="text-[10px] text-[#7DA0CA] font-mono block">Bénéfice Net Projeté:</span>
                  <strong
                    className={`font-mono text-[#10B981] text-sm tabular-nums font-bold ${
                      isPrivacyMode ? "blur-sm select-none" : ""
                    }`}
                  >
                    {Math.round(simulatorSimulation.projectedProfit).toLocaleString()} MAD
                  </strong>
                </div>
              </div>
            </div>

            {/* Dynamic Line/Area Chart */}
            <div className="h-56 sm:h-64 w-full">
              {isMounted ? (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart
                    data={simulatorSimulation.projectedCurve}
                    margin={{ top: 10, right: 10, left: -10, bottom: 0 }}
                  >
                    <defs>
                      <linearGradient id="projectedGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#5483B3" stopOpacity={0.4} />
                        <stop offset="100%" stopColor="#5483B3" stopOpacity={0.0} />
                      </linearGradient>
                      <linearGradient id="baselineGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#021024" stopOpacity={0.3} />
                        <stop offset="100%" stopColor="#021024" stopOpacity={0.0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#5483B3" opacity={0.2} vertical={false} />
                    <XAxis dataKey="month" stroke="#7DA0CA" fontSize={10} tickLine={false} />
                    <YAxis
                      stroke="#7DA0CA"
                      fontSize={10}
                      tickLine={false}
                      tickFormatter={(val) =>
                        isPrivacyMode ? "•••" : `${(val / 1000000).toFixed(1)}M`
                      }
                    />
                    <Tooltip
                      content={({ active, payload }) => {
                        if (active && payload && payload.length) {
                          const data = payload[0].payload as {
                            month: string;
                            baselineProfit: number;
                            projectedProfit: number;
                            projectedRevenue: number;
                          };
                          return (
                            <div className="rounded-2xl bg-[#021024]/95 backdrop-blur-xl border border-[#5483B3]/30 p-3 text-xs shadow-2xl space-y-1">
                              <p className="font-bold text-white">{data.month}</p>
                              <p className="text-[#7DA0CA] font-mono">
                                Profit Actuel:{" "}
                                <strong className="text-white tabular-nums">
                                  {isPrivacyMode ? "•••" : `${data.baselineProfit.toLocaleString()} MAD`}
                                </strong>
                              </p>
                              <p className="text-[#10B981] font-mono font-bold">
                                Profit Projeté:{" "}
                                <strong className="tabular-nums">
                                  {isPrivacyMode ? "•••" : `${data.projectedProfit.toLocaleString()} MAD`}
                                </strong>
                              </p>
                            </div>
                          );
                        }
                        return null;
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="baselineProfit"
                      name="Bénéfice Actuel"
                      stroke="#7DA0CA"
                      strokeWidth={1.5}
                      fillOpacity={1}
                      fill="url(#baselineGrad)"
                    />
                    <Area
                      type="monotone"
                      dataKey="projectedProfit"
                      name="Bénéfice Projeté"
                      stroke="#5483B3"
                      strokeWidth={2.5}
                      fillOpacity={1}
                      fill="url(#projectedGrad)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full w-full bg-[#021024]/50 animate-pulse rounded-2xl" />
              )}
            </div>
          </div>

          <div className="flex items-center justify-between text-[11px] text-[#7DA0CA] pt-3 border-t border-[#5483B3]/20 font-mono">
            <span className="flex items-center gap-1.5 text-[#10B981] font-bold">
              <TrendingUp className="h-3 w-3" />
              Gain projeté: +{simulatorSimulation.profitChangePct.toFixed(1)}% de marge
            </span>
            <span className="text-[#7DA0CA] font-mono">ROAS Marginal: 4.4x</span>
          </div>
        </TiltCard>
      </div>
    </div>
  );
};
