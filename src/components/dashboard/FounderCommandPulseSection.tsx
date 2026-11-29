"use client";

import React, { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import {
  Landmark,
  Coins,
  Truck,
  Zap,
  Ship,
  AlertTriangle,
  TrendingUp,
  ArrowUpLeft,
  CheckCircle2,
  Package,
} from "lucide-react";
import { INITIAL_COLIS_PARCELS } from "@/features/colis/colis-engine";
import type { ColisParcelRecord } from "@/features/colis/types";
import {
  computeContainerRoiScorecards,
  computeFounderCommandPulse,
  computeSmartReorderRadar,
  computeTrueBankProfitLedger,
} from "@/features/finance/bank-profit-engine";
import { DashboardTelemetryCard } from "@/components/dashboard/DashboardTelemetryCard";
import {
  DashboardMetricReportModal,
  type UnifiedMetricReportData,
} from "@/components/dashboard/DashboardMetricReportModal";

const COLIS_STORAGE_KEY = "mlahfna_colis_hub_v1";
const emptySubscribe = () => () => {};

export function FounderCommandPulseSection({
  isPrivacyMode = false,
}: {
  isPrivacyMode?: boolean;
}) {
  const isMounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  const [parcels, setParcels] = useState<ColisParcelRecord[]>(INITIAL_COLIS_PARCELS);
  const [activeBottomTab, setActiveBottomTab] = useState<
    "BANK_PROFIT" | "CONTAINER_ROI" | "REORDER_RADAR"
  >("BANK_PROFIT");
  const [selectedReport, setSelectedReport] =
    useState<UnifiedMetricReportData | null>(null);

  // Sync live with COLIS localStorage state (SSR-safe)
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(COLIS_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as ColisParcelRecord[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          setParcels(parsed);
        }
      }
    } catch {
      // Keep default parcels
    }
  }, []);

  const pulse = useMemo(() => computeFounderCommandPulse(parcels), [parcels]);
  const ledger = useMemo(() => computeTrueBankProfitLedger(parcels), [parcels]);
  const containers = useMemo(
    () => computeContainerRoiScorecards(parcels),
    [parcels]
  );
  const reorderRadar = useMemo(
    () => computeSmartReorderRadar(parcels),
    [parcels]
  );

  const pulseCards = [
    {
      id: "founder-verified-bank-cash",
      tone: "green" as const,
      icon: Landmark,
      titleAr: "السيولة البنكية المؤكدة",
      subtitle: "Verified Bank Cash (CIH PDF)",
      value: pulse.verifiedBankCashMad.toLocaleString("en-US"),
      currency: "MAD",
      badgeText: `${pulse.verifiedBankOrdersCount} Viré`,
      timeframeText: "مؤكد بـ Virement PDF",
      goalPercent: 94,
      sparkline: [
        { period: "W1", value: 980 },
        { period: "W2", value: 1120 },
        { period: "W3", value: 1210 },
        { period: "Now", value: Math.max(100, pulse.verifiedBankCashMad) },
      ],
      analysis: `إجمالي المبالغ المحققة فعلياً في الحساب البنكي (CIH BANK) عبر إثباتات Virement PDF المعتمدة. صافي الربح البنكي الحقيقي: ${ledger.realizedBankNetProfitMad.toLocaleString("en-US")} MAD.`,
    },
    {
      id: "founder-pending-cod-float",
      tone: "amber" as const,
      icon: Coins,
      titleAr: "COD بانتظار التحويل",
      subtitle: "Pending COD Float (Livré)",
      value: pulse.pendingCodFloatMad.toLocaleString("en-US"),
      currency: "MAD",
      badgeText: `${pulse.pendingCodOrdersCount} Livré`,
      timeframeText: "مقسّم حسب شركة التوصيل",
      goalPercent: 72,
      sparkline: [
        { period: "W1", value: 840 },
        { period: "W2", value: 960 },
        { period: "W3", value: 1090 },
        { period: "Now", value: Math.max(100, pulse.pendingCodFloatMad) },
      ],
      analysis: `طلبيات مُسلّمة (Livré) خرجت من "في الغايب" وتنتظر مطابقة التحويل البنكي PDF من Ozon Express و Cathedis و Aramex.`,
    },
    {
      id: "founder-custody-fi-al-ghayeb",
      tone: "red" as const,
      icon: Truck,
      titleAr: "قيمة العهدة في الغايب",
      subtitle: "Custody Value (في الغايب)",
      value: pulse.custodyValueFiAlGhayebMad.toLocaleString("en-US"),
      currency: "MAD",
      badgeText: `${pulse.custodyOrdersCount} طرد`,
      timeframeText: "شحن + مرتجع قيد العودة",
      goalPercent: 64,
      sparkline: [
        { period: "W1", value: 7200 },
        { period: "W2", value: 6900 },
        { period: "W3", value: 6600 },
        { period: "Now", value: Math.max(100, pulse.custodyValueFiAlGhayebMad) },
      ],
      analysis: `القيمة الإجمالية للطرود الموجودة حالياً في عهدة شركات التوصيل (En Transit / Reporté / Retour en Route) مع فصل تام عن الطلبيات المسلّمة.`,
    },
    {
      id: "founder-automation-pulse",
      tone: "green" as const,
      icon: Zap,
      titleAr: "نبض الأتمتة والتنبيهات",
      subtitle: "Automation Pulse (Today)",
      value: String(pulse.automationPulse.totalSentToday),
      currency: "إشعار",
      badgeText: `🚨🚨 ${pulse.automationPulse.urgentCourierAlerts}`,
      timeframeText: `QR: ${pulse.automationPulse.sameChannelQrAlerts} • Livré: ${pulse.automationPulse.instantLivreMessages}`,
      goalPercent: 98,
      sparkline: [
        { period: "09h", value: 2 },
        { period: "12h", value: 4 },
        { period: "15h", value: 6 },
        { period: "Now", value: Math.max(1, pulse.automationPulse.totalSentToday) },
      ],
      analysis: `عداد حي لإشعارات QR على نفس قناة الزبون، وتنبيهات 🚨🚨 للموزعين، ورسائل الدارجة الفورية عند Livré (مع احترام ساعات الإرسال 08:30–21:00).`,
    },
  ];

  const criticalReorders = reorderRadar.filter(
    (r) => r.alertLevel === "CRITICAL_REORDER"
  ).length;

  return (
    <section className="w-full space-y-5">
      {/* Section Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-1">
        <div className="flex items-center gap-2.5">
          <span className="h-2.5 w-2.5 rounded-full bg-[#5483B3] animate-pulse" />
          <h2 className="text-sm font-extrabold tracking-wide text-[#C1E8FF]">
            برج المراقبة التنفيذي • Founder&apos;s Command Pulse &amp; True Bank Profit
          </h2>
        </div>
        <div className="flex items-center gap-2 text-xs">
          <Link
            href="/colis"
            className="inline-flex items-center gap-1 rounded-xl bg-[#052659]/80 border border-[#5483B3]/30 hover:border-[#5483B3]/70 px-3 py-1.5 font-bold text-[#C1E8FF] transition-colors"
          >
            <span>COLIS (القلب النابض)</span>
            <ArrowUpLeft className="h-3.5 w-3.5" />
          </Link>
          <Link
            href="/carriers"
            className="inline-flex items-center gap-1 rounded-xl bg-[#052659]/80 border border-[#5483B3]/30 hover:border-[#5483B3]/70 px-3 py-1.5 font-bold text-[#7DA0CA] hover:text-[#C1E8FF] transition-colors"
          >
            <span>شركة التوصيل</span>
            <ArrowUpLeft className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      {/* 4 Founder Command Pulse KPI Cards (Click -> Drill-Down Modal ONLY, Never PDF Blob) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {pulseCards.map((card, idx) => (
          <DashboardTelemetryCard
            key={card.id}
            id={card.id}
            index={idx}
            tone={card.tone}
            icon={card.icon}
            titleAr={card.titleAr}
            subtitle={card.subtitle}
            value={card.value}
            currency={card.currency}
            badgeText={card.badgeText}
            timeframeText={card.timeframeText}
            goalPercent={card.goalPercent}
            isPositiveTrend={card.tone !== "red"}
            isPrivacyBlurred={isPrivacyMode && card.currency === "MAD"}
            sparkline={card.sparkline}
            isMounted={isMounted}
            onClick={() =>
              setSelectedReport({
                id: card.id,
                category: "FOUNDER COMMAND PULSE",
                title: card.subtitle,
                titleAr: card.titleAr,
                value: card.value,
                currency: card.currency,
                achievementRate: `${card.goalPercent}%`,
                goalPercent: card.goalPercent,
                tone: card.tone,
                analysis: card.analysis,
                segments: pulse.pendingFloatByCarrier.map((c) => ({
                  name: `${c.carrierName} Pending Float`,
                  nameAr: `عالق لدى ${c.carrierName}`,
                  value: `${c.pendingFloatMad.toLocaleString("en-US")} MAD`,
                  badge: `${c.pendingOrdersCount} Livré`,
                })),
                geography: ledger.perBrand.map((b) => ({
                  label: `${b.brand} (${b.ordersCount} طلبيات)`,
                  amount: `${(b.realizedBankNetProfitMad + b.projectedNetProfitMad).toLocaleString("en-US")} MAD`,
                  numericAmount: b.realizedBankNetProfitMad + b.projectedNetProfitMad,
                })),
                sparkline: card.sparkline,
                isPrivacyBlurred: isPrivacyMode && card.currency === "MAD",
              })
            }
          />
        ))}
      </div>

      {/* Carrier Pending Float Strip */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {pulse.pendingFloatByCarrier.map((item) => (
          <div
            key={item.carrierSlug}
            className="rounded-2xl bg-[#052659]/80 border border-[#5483B3]/25 px-4 py-3 flex items-center justify-between text-xs"
          >
            <div>
              <span className="font-bold text-[#C1E8FF]">{item.carrierName}</span>
              <span className="block text-[11px] text-[#7DA0CA]">
                Pending COD Float ({item.pendingOrdersCount} Livré)
              </span>
            </div>
            <span
              dir="ltr"
              className={`font-mono font-black text-white tabular-nums ${
                isPrivacyMode ? "blur-sm select-none" : ""
              }`}
            >
              {item.pendingFloatMad.toLocaleString("en-US")} MAD
            </span>
          </div>
        ))}
      </div>

      {/* Phase 3 Intelligence Switcher: True Bank Profit | Container ROI | Smart Reorder Radar */}
      <div className="rounded-2xl bg-[#052659]/80 border border-[#5483B3]/25 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#5483B3]/20 pb-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveBottomTab("BANK_PROFIT")}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition-all cursor-pointer ${
                activeBottomTab === "BANK_PROFIT"
                  ? "bg-[#5483B3] text-white shadow-md shadow-[#5483B3]/25"
                  : "bg-[#021024]/70 border border-[#5483B3]/25 text-[#7DA0CA] hover:text-white hover:bg-[#5483B3]/20"
              }`}
            >
              <TrendingUp className="h-3.5 w-3.5" />
              <span>الربح البنكي الصافي الحقيقي</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveBottomTab("CONTAINER_ROI")}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition-all cursor-pointer ${
                activeBottomTab === "CONTAINER_ROI"
                  ? "bg-[#5483B3] text-white shadow-md shadow-[#5483B3]/25"
                  : "bg-[#021024]/70 border border-[#5483B3]/25 text-[#7DA0CA] hover:text-white hover:bg-[#5483B3]/20"
              }`}
            >
              <Ship className="h-3.5 w-3.5" />
              <span>تقييم الكونتينر (Container ROI)</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveBottomTab("REORDER_RADAR")}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition-all cursor-pointer ${
                activeBottomTab === "REORDER_RADAR"
                  ? "bg-[#5483B3] text-white shadow-md shadow-[#5483B3]/25"
                  : "bg-[#021024]/70 border border-[#5483B3]/25 text-[#7DA0CA] hover:text-white hover:bg-[#5483B3]/20"
              }`}
            >
              <AlertTriangle className="h-3.5 w-3.5" />
              <span>
                رادار إعادة التزويد ({criticalReorders > 0 ? `${criticalReorders} عاجل` : "مستقر"})
              </span>
            </button>
          </div>
          <span className="text-[11px] font-mono text-[#7DA0CA]">
            Realized Bank Cash vs. Projected Profit
          </span>
        </div>

        {/* VIEW 1: TRUE BANK-VERIFIED NET PROFIT ENGINE */}
        {activeBottomTab === "BANK_PROFIT" && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="rounded-xl bg-[#10B981]/15 border border-[#10B981]/40 p-4 space-y-1">
                <div className="flex items-center justify-between text-xs text-[#10B981] font-bold">
                  <span>الربح البنكي الصافي المحقق (Realized Bank Cash Profit)</span>
                  <CheckCircle2 className="h-4 w-4" />
                </div>
                <p
                  dir="ltr"
                  className={`text-2xl font-black font-mono text-[#10B981] tabular-nums ${
                    isPrivacyMode ? "blur-sm select-none" : ""
                  }`}
                >
                  {ledger.realizedBankNetProfitMad.toLocaleString("en-US")} MAD
                </p>
                <p className="text-[11px] text-slate-300">
                  مبني حصرياً على التحويلات المؤكدة بـ Virement PDF (CIH BANK) بعد خصم التكلفة، الإعلانات، الشحن، العمولات والتغليف.
                </p>
              </div>

              <div className="rounded-xl bg-[#F59E0B]/15 border border-[#F59E0B]/40 p-4 space-y-1">
                <div className="flex items-center justify-between text-xs text-[#F59E0B] font-bold">
                  <span>الربح المتوقع (Projected — Livré بانتظار Virement)</span>
                  <Coins className="h-4 w-4" />
                </div>
                <p
                  dir="ltr"
                  className={`text-2xl font-black font-mono text-white tabular-nums ${
                    isPrivacyMode ? "blur-sm select-none" : ""
                  }`}
                >
                  {ledger.projectedNetProfitMad.toLocaleString("en-US")} MAD
                </p>
                <p className="text-[11px] text-slate-300">
                  يتحول تلقائياً إلى ربح بنكي محقق فور اعتماد ملف Virement PDF في COLIS / المحاسبة.
                </p>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs text-start border-collapse">
                <thead>
                  <tr className="border-b border-[#5483B3]/20 text-[#7DA0CA] font-mono">
                    <th className="py-2 px-3 text-start">العلامة التجارية</th>
                    <th className="py-2 px-3 text-end">الطلبيات</th>
                    <th className="py-2 px-3 text-end">الربح البنكي المحقق</th>
                    <th className="py-2 px-3 text-end">الربح المتوقع (Livré)</th>
                    <th className="py-2 px-3 text-end">الإعلانات (Ads)</th>
                    <th className="py-2 px-3 text-end">عمولات القطع</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#5483B3]/20 font-mono tabular-nums">
                  {ledger.perBrand.map((row) => (
                    <tr key={row.brand} className="hover:bg-[#5483B3]/10 transition-colors">
                      <td className="py-2.5 px-3 font-bold text-[#C1E8FF]">{row.brand}</td>
                      <td className="py-2.5 px-3 text-end text-slate-300">{row.ordersCount}</td>
                      <td dir="ltr" className="py-2.5 px-3 text-end font-bold text-[#10B981]">
                        {row.realizedBankNetProfitMad.toLocaleString("en-US")} MAD
                      </td>
                      <td dir="ltr" className="py-2.5 px-3 text-end text-amber-300">
                        {row.projectedNetProfitMad.toLocaleString("en-US")} MAD
                      </td>
                      <td dir="ltr" className="py-2.5 px-3 text-end text-slate-400">
                        -{row.totalAdSpendMad.toLocaleString("en-US")} MAD
                      </td>
                      <td dir="ltr" className="py-2.5 px-3 text-end text-slate-300">
                        -{row.totalCommissionsMad.toLocaleString("en-US")} MAD
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* VIEW 2: CONTAINER & MANUFACTURING BATCH ROI SCORECARD */}
        {activeBottomTab === "CONTAINER_ROI" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {containers.map((c) => (
              <div
                key={c.containerId}
                className="rounded-xl bg-[#021024]/70 border border-[#5483B3]/25 p-4 space-y-3 text-xs"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p dir="ltr" className="font-mono font-black text-white">
                      {c.containerId}
                    </p>
                    <p className="text-[10px] text-[#7DA0CA] font-mono">
                      {c.brands.join(" • ")}
                    </p>
                  </div>
                  <span
                    dir="ltr"
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-mono font-black ${
                      c.paybackStatus === "PROFITABLE"
                        ? "bg-[#10B981]/15 text-[#10B981]"
                        : c.paybackStatus === "RECOVERING"
                        ? "bg-[#F59E0B]/15 text-[#F59E0B]"
                        : "bg-[#5483B3]/15 text-[#C1E8FF]"
                    }`}
                  >
                    ROI {c.roiPercent > 0 ? `+${c.roiPercent}%` : `${c.roiPercent}%`}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 font-mono tabular-nums text-[11px]">
                  <div className="rounded-lg bg-[#052659]/60 border border-[#5483B3]/20 p-2">
                    <span className="block text-[#7DA0CA] text-[10px]">تكلفة الدفعة</span>
                    <span className="font-bold text-white">
                      {c.totalBatchCostMad.toLocaleString("en-US")} MAD
                    </span>
                  </div>
                  <div className="rounded-lg bg-[#052659]/60 border border-[#5483B3]/20 p-2">
                    <span className="block text-[#7DA0CA] text-[10px]">كاش بنكي محقق</span>
                    <span className="font-bold text-[#10B981]">
                      {c.netBankCashGeneratedMad.toLocaleString("en-US")} MAD
                    </span>
                  </div>
                  <div className="rounded-lg bg-[#052659]/60 border border-[#5483B3]/20 p-2">
                    <span className="block text-[#7DA0CA] text-[10px]">المخزون المتبقي</span>
                    <span className="font-bold text-[#C1E8FF]">
                      {c.remainingWarehouseStock} pcs
                    </span>
                  </div>
                  <div className="rounded-lg bg-[#052659]/60 border border-[#5483B3]/20 p-2">
                    <span className="block text-[#7DA0CA] text-[10px]">مرتجعات عالقة</span>
                    <span className="font-bold text-[#EF4444]">
                      {c.unitsReturnedBlocked} blocked / {c.unitsReturnedRestocked} restocked
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* VIEW 3: SMART REORDER RADAR */}
        {activeBottomTab === "REORDER_RADAR" && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {reorderRadar.map((item) => (
              <div
                key={item.sku}
                className={`rounded-xl border p-3.5 space-y-2 text-xs ${
                  item.alertLevel === "CRITICAL_REORDER"
                    ? "bg-[#EF4444]/15 border-[#EF4444]/40"
                    : item.alertLevel === "WATCH_SOON"
                    ? "bg-[#F59E0B]/15 border-[#F59E0B]/35"
                    : "bg-[#021024]/70 border-[#5483B3]/25"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="font-mono font-bold text-[#7DA0CA]">
                      {item.sku} • {item.brand}
                    </span>
                    <p className="font-bold text-white mt-0.5">
                      {item.nameAr} ({item.dimensions})
                    </p>
                  </div>
                  <span
                    dir="ltr"
                    className={`rounded-full px-2 py-0.5 text-[10px] font-mono font-black shrink-0 ${
                      item.alertLevel === "CRITICAL_REORDER"
                        ? "bg-[#EF4444] text-white"
                        : item.alertLevel === "WATCH_SOON"
                        ? "bg-[#F59E0B] text-black"
                        : "bg-[#10B981]/20 text-[#10B981]"
                    }`}
                  >
                    {item.estimatedDaysToStockout}d
                  </span>
                </div>

                <div className="flex items-center justify-between text-[11px] font-mono text-slate-300 tabular-nums">
                  <span className="inline-flex items-center gap-1">
                    <Package className="h-3 w-3 text-[#7DA0CA]" />
                    Stock: {item.remainingStock} pcs
                  </span>
                  <span>السرعة: {item.weeklyDeliveryVelocity} pcs/sem</span>
                </div>
                <p className="text-[11px] text-slate-200">{item.recommendationAr}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Centered Drill-Down Modal (NEVER opens a blob: PDF on card click) */}
      <DashboardMetricReportModal
        report={selectedReport}
        onClose={() => setSelectedReport(null)}
      />
    </section>
  );
}
