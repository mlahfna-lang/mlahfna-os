"use client";

import React, { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";

interface DetailedReport {
  title: string;
  value: string;
  achievementRate: string;
  analysis: string;
  segments: { name: string; value: string; percentage: string }[];
  geography: { city: string; amount: string }[];
}

type SemanticTone = "red" | "amber" | "green";

const TONE_PALETTE: Record<
  SemanticTone,
  {
    hex: string;
    badgeCls: string;
    borderHoverCls: string;
    subCls: string;
  }
> = {
  red: {
    hex: "#EF4444",
    badgeCls: "bg-[#EF4444]/15 text-[#EF4444] border-[#EF4444]/30",
    borderHoverCls:
      "border-[#EF4444]/40 hover:border-[#EF4444] hover:shadow-[0_12px_32px_rgba(239,68,68,0.18)]",
    subCls: "text-[#EF4444]",
  },
  amber: {
    hex: "#F59E0B",
    badgeCls: "bg-amber-400/15 text-amber-300 border-amber-400/35",
    borderHoverCls:
      "border-white/15 hover:border-amber-400/60 hover:shadow-[0_12px_32px_rgba(245,158,11,0.14)]",
    subCls: "text-amber-300/90",
  },
  green: {
    hex: "#10B981",
    badgeCls: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
    borderHoverCls:
      "border-white/15 hover:border-emerald-400/60 hover:shadow-[0_12px_32px_rgba(16,185,129,0.14)]",
    subCls: "text-[#94A3B8]",
  },
};

const METRIC_META: Record<
  string,
  { tone: SemanticTone; shortTitle: string; shortSub: string }
> = {
  stock_val: { tone: "green", shortTitle: "قيمة المخزون", shortSub: "رصيد المستودع المتاح" },
  en_transit: { tone: "amber", shortTitle: "بضائع بالطريق", shortSub: "قيد التوصيل حالياً" },
  returns_pending: { tone: "red", shortTitle: "مرتجعات عالقة", shortSub: "يتطلب تدخل واسترجاع" },
  stock_reintegrated: { tone: "amber", shortTitle: "مخزون مسترجع", shortSub: "أعيد إدماجه للبيع" },
  net_treasury: { tone: "green", shortTitle: "صافي الخزينة", shortSub: "سيولة البنك والصندوق" },
  inventory_turnover: { tone: "amber", shortTitle: "دوران المخزون", shortSub: "معدل الحركة الشهري" },
  team_commissions: { tone: "red", shortTitle: "عمولات الفريق", shortSub: "مستحقات ومكافآت" },
  suppliers_debt: { tone: "red", shortTitle: "ديون الموردين", shortSub: "مستحقات المصانع" },
  roas_live: { tone: "green", shortTitle: "عائد الإعلانات", shortSub: "مضاعف ROAS المباشر" },
  net_profit_final: { tone: "green", shortTitle: "الربح الصافي", shortSub: "صافي أرباح المجموعة" },
};

export const MlahfnaFinancialDashboard: React.FC = () => {
  const [selectedReport, setSelectedReport] = useState<DetailedReport | null>(null);
  const prefersReducedMotion = useReducedMotion();

  const newMetrics: {
    id: string;
    title: string;
    value: string;
    subtitle: string;
    report: DetailedReport;
  }[] = [
    {
      id: "stock_val",
      title: "قيمة المخزون الحالي",
      value: "1,245,000 MAD",
      subtitle: "تكلفة البضائع المتاحة في المستودع",
      report: {
        title: "قيمة المخزون الحالي (Valeur du Stock Actuel)",
        value: "1,245,000 MAD",
        achievementRate: "95.4%",
        analysis:
          "رأس المال المجمد حالياً في المستودع يمثل سلعاً جاهزة للبيع الفوري (ملاحف، سويترات، ومقامات). يوصى بمراقبة معدل دوران المخزون لتفادي الركود في الألوان بطيئة الحركة.",
        segments: [
          { name: "ملاحف (المهدجر والتركي)", value: "650,000 MAD", percentage: "52.2%" },
          { name: "أزياء شتوية وسويترات", value: "415,000 MAD", percentage: "33.3%" },
          { name: "ملابس أخرى ومستلزمات", value: "180,000 MAD", percentage: "14.5%" },
        ],
        geography: [
          { city: "مستودع العيون الرئيسي", amount: "850,000 MAD" },
          { city: "مستودع الدار البيضاء", amount: "395,000 MAD" },
        ],
      },
    },
    {
      id: "en_transit",
      title: "الطلبيات في الطريق (En Attente)",
      value: "284,500 MAD",
      subtitle: "مبالغ معلقة لدى شركات الشحن",
      report: {
        title: "الطلبيات في الطريق (Montant En Transit / En Attente)",
        value: "284,500 MAD",
        achievementRate: "88.1%",
        analysis:
          "إجمالي المبالغ الإجمالية للطلبيات المؤكدة التي خرجت مع شركات الشحن (مثل OzonExpress) ولم يتم تحصيل كاش التسليم الخاص بها نهائياً بعد.",
        segments: [
          { name: "شركة OzonExpress", value: "190,000 MAD", percentage: "66.8%" },
          { name: "شركات شحن أخرى (Digylog / Cathedis)", value: "94,500 MAD", percentage: "33.2%" },
        ],
        geography: [
          { city: "الجهة الشمالية والشرقية", amount: "120,500 MAD" },
          { city: "منطقة وسط المغرب والساحل", amount: "164,000 MAD" },
        ],
      },
    },
    {
      id: "returns_pending",
      title: "المرتجعات المعلقة (Retours)",
      value: "48,200 MAD",
      subtitle: "قيمة الطلبيات المرفوضة في الطريق",
      report: {
        title: "فلوس الريتور المعلق (Montant des Retours en Attente)",
        value: "48,200 MAD",
        achievementRate: "92.0%",
        analysis:
          "طلبيات سجلت حالة رفض أو لم يتسلمها الزبائن في الوقت المحدد وهي في طريقها للرجوع للمستودع. تتطلب متابعة حثيثة من فريق التتبع لتقليل نسبة التلف.",
        segments: [
          { name: "رفض استلام مباشر", value: "35,000 MAD", percentage: "72.6%" },
          { name: "عناوين خاطئة / عدم الرد", value: "13,200 MAD", percentage: "27.4%" },
        ],
        geography: [
          { city: "مدن الجنوب", amount: "12,000 MAD" },
          { city: "مدن الوسط والشمال", amount: "36,200 MAD" },
        ],
      },
    },
    {
      id: "stock_reintegrated",
      title: "سيولة الريتور العائد للمخزون",
      value: "39,100 MAD",
      subtitle: "تمت معاينتها ودخلت للمخزون تلقائياً",
      report: {
        title: "السيولة المُستعادة من المرتجعات (Stock Réintégré)",
        value: "39,100 MAD",
        achievementRate: "98.5%",
        analysis:
          "قيمة البضائع التي عادت من الريتور، تمت معاينتها فحصاً وسكانيها، وأُعيدت إضافتها فوراً إلى قيمة المخزون النشط المتاح للبيع لتفادي ضياع رأس المال.",
        segments: [
          { name: "بضائع سليمة 100% أعيد عرضها", value: "34,000 MAD", percentage: "86.9%" },
          { name: "بضائع تتطلب تنظيف وتغليف", value: "5,100 MAD", percentage: "13.1%" },
        ],
        geography: [
          { city: "مستودع العيون", amount: "25,000 MAD" },
          { city: "مستودع الدار البيضاء", amount: "14,100 MAD" },
        ],
      },
    },
    {
      id: "net_treasury",
      title: "صافي السيولة المتوقعة",
      value: "890,400 MAD",
      subtitle: "الخزينة الحالية + المتوقع تحصيلها",
      report: {
        title: "صافي السيولة النقدية المتوقعة (Trésorerie Nette)",
        value: "890,400 MAD",
        achievementRate: "91.2%",
        analysis:
          "حساب يجمع بين السيولة النقدية الفعلية في الحسابات البنكية (CIH Bank) والكاش المنتظر دخوله من الطلبيات في طريق التسليم مطروحاً منه المصاريف العاجلة.",
        segments: [
          { name: "حساب CIH Bank الشركة", value: "620,000 MAD", percentage: "69.6%" },
          { name: "سيولة نقدية في الصندوق", value: "270,400 MAD", percentage: "30.4%" },
        ],
        geography: [
          { city: "الرئيسي (العيون)", amount: "550,000 MAD" },
          { city: "الفروع الأخرى", amount: "340,400 MAD" },
        ],
      },
    },
    {
      id: "inventory_turnover",
      title: "معدل تدوير المخزون المالي",
      value: "6.4 مرات",
      subtitle: "سرعة تحول المخزون إلى كاش شهرياً",
      report: {
        title: "معدل تدوير المخزون المالي (Rotation Financière)",
        value: "6.4 مرات / شهرياً",
        achievementRate: "94.0%",
        analysis:
          "مؤشر قياسي يوضح سرعة بيع البضائع واستبدالها برأس مال نقدي جديد. كلما ارتفع المعدل كلما زادت كفاءة التشغيل ورأس المال العامل.",
        segments: [
          { name: "القطاع السريع (ملاحف وهوت ديل)", value: "8.2 مرة", percentage: "-" },
          { name: "القطاع البطيء (أزياء شتوية)", value: "4.6 مرة", percentage: "-" },
        ],
        geography: [{ city: "أداء عام على مستوى المغرب", amount: "6.4 مؤشر متوسط" }],
      },
    },
    {
      id: "team_commissions",
      title: "عمولات ورواتب الفريق المستحقة",
      value: "42,600 MAD",
      subtitle: "مستحقات التأكيد والتتبع والدليفري",
      report: {
        title: "إجمالي عمولات فريق العمل (Commissions & Salaires)",
        value: "42,600 MAD",
        achievementRate: "100%",
        analysis:
          "مجموع العمولات المستحقة لفرق التأكيد، خدمة العملاء، ومسؤولي التتبع بناءً على عدد الطلبيات المسلمة فعلياً بنجاح.",
        segments: [
          { name: "فريق التأكيد والمبيعات", value: "24,000 MAD", percentage: "56.3%" },
          { name: "فريق التتبع واللوجستيك", value: "18,600 MAD", percentage: "43.7%" },
        ],
        geography: [{ city: "خلية العمل المركزية", amount: "42,600 MAD" }],
      },
    },
    {
      id: "suppliers_debt",
      title: "ديون الموردين المعلقة",
      value: "315,000 MAD",
      subtitle: "مستحقات الموردين والترايتات الجارية",
      report: {
        title: "ديون الموردين والمشتريات (Dettes Fournisseurs)",
        value: "315,000 MAD",
        achievementRate: "85.0%",
        analysis:
          "المبالغ المالية الإجمالية الواجب أداؤها للموردين (مثل أيت فقير علي أيوب وغيرهم) عن البضائع والدفعات المستلمة والمؤجلة عبر الكمبيالات أو التحويلات البنكية.",
        segments: [
          { name: "المورد الرئيسي (أيت فقير علي أيوب)", value: "210,000 MAD", percentage: "66.7%" },
          { name: "موردو التغليف والمستلزمات", value: "105,000 MAD", percentage: "33.3%" },
        ],
        geography: [{ city: "التزامات محلية ووطنية", amount: "315,000 MAD" }],
      },
    },
    {
      id: "roas_live",
      title: "عائد الإعلانات المباشر (ROAS)",
      value: "3.8x",
      subtitle: "مردودية المصاريف الإعلانية الحية",
      report: {
        title: "تكلفة الإعلانات الحية مقابل العائد (ROAS En Direct)",
        value: "3.8x العائد",
        achievementRate: "103.2%",
        analysis:
          "لكل 1 درهم يُصرف على إعلانات فيسبوك وتيك توك، يتم تحقيق 3.8 درهم مبيعات مؤكدة. أداء ممتاز يتجاوز الهدف المحدد.",
        segments: [
          { name: "إعلانات فيسبوك (Meta Ads)", value: "4.1x", percentage: "-" },
          { name: "إعلانات تيك توك (TikTok Ads)", value: "3.4x", percentage: "-" },
        ],
        geography: [{ city: "استهداف وطني (المغرب)", amount: "3.8x متوسط" }],
      },
    },
    {
      id: "net_profit_final",
      title: "صافي الربح الحقيقي الصافي",
      value: "215,800 MAD",
      subtitle: "بعد خصم التكلفة والشحن والإعلانات",
      report: {
        title: "صافي الربح الحقيقي بعد كل المصاريف (Net Profit Global)",
        value: "215,800 MAD",
        achievementRate: "96.8%",
        analysis:
          "الربح الصافي النهائي المتبقي للشركة بعد خصم سعر التكلفة للسلع، تكاليف الشحن والريتور، مصاريف الإعلانات، والرواتب والتشغيل الكامل.",
        segments: [
          { name: "أرباح التجارة الإلكترونية (COD)", value: "110,000 MAD", percentage: "51.0%" },
          { name: "أرباح تجارة الجملة والشركات (B2B)", value: "105,800 MAD", percentage: "49.0%" },
        ],
        geography: [{ city: "العوائد الإجمالية للمجموعة", amount: "215,800 MAD" }],
      },
    },
  ];

  const handlePrintPDF = () => {
    window.print();
  };

  return (
    <section className="w-full space-y-4 text-white">
      <div className="flex flex-wrap justify-between items-center gap-3 px-1">
        <div className="flex items-center gap-2">
          <div className="h-2 w-2 rounded-full bg-[#EF4444] animate-pulse" />
          <h2 className="text-sm font-bold tracking-wider text-slate-200 uppercase font-mono">
            MLAHFNA Holding OS •{" "}
            <span className="text-[#EF4444]">الشرائح المالية واللوجستية المتقدمة</span>
          </h2>
        </div>
        <button
          type="button"
          onClick={handlePrintPDF}
          className="print:hidden bg-[#EF4444] hover:bg-[#DC2626] text-white px-4 py-2 rounded-xl text-xs font-bold transition-all shadow-lg shadow-[#EF4444]/20 cursor-pointer"
        >
          طباعة تقرير الداشبورد PDF
        </button>
      </div>

      {/* 10 Financial & Logistics Telemetry Cards (Unified KPI Card Style + 3-State Semantic Colors) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        {newMetrics.map((metric, index) => {
          const meta = METRIC_META[metric.id] ?? {
            tone: "green" as SemanticTone,
            shortTitle: metric.title,
            shortSub: metric.subtitle,
          };
          const palette = TONE_PALETTE[meta.tone];
          const accent = palette.hex;
          const wavePath =
            index % 3 === 0
              ? "M 0 22 Q 22 8, 44 16 T 88 10 T 132 15 T 160 6"
              : index % 3 === 1
              ? "M 0 18 Q 24 24, 48 12 T 96 16 T 136 8 T 160 11"
              : "M 0 24 Q 26 14, 52 18 T 104 9 T 140 13 T 160 5";
          const endY = index % 3 === 0 ? 6 : index % 3 === 1 ? 11 : 5;

          return (
            <motion.div
              key={metric.id}
              initial={prefersReducedMotion ? false : { opacity: 0, y: 16, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ delay: index * 0.045, duration: 0.34, ease: [0.16, 1, 0.3, 1] }}
              whileHover={prefersReducedMotion ? undefined : { y: -4, scale: 1.012 }}
              whileTap={prefersReducedMotion ? undefined : { scale: 0.985 }}
              onClick={() => setSelectedReport(metric.report)}
              className={`group relative flex flex-col justify-between overflow-hidden rounded-3xl bg-[#121418]/80 backdrop-blur-xl border p-4 sm:p-5 shadow-xl cursor-pointer transition-colors duration-300 ${palette.borderHoverCls}`}
            >
              {/* Soft Ambient Corner Glow */}
              <div
                className="pointer-events-none absolute -top-12 -end-12 h-24 w-24 rounded-full blur-2xl opacity-20 group-hover:opacity-45 transition-opacity duration-300"
                style={{ backgroundColor: accent }}
              />

              {/* Occasional Light-Sweep Shimmer */}
              <div
                aria-hidden="true"
                className="kpi-shimmer-sweep pointer-events-none absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-white/[0.06] to-transparent"
                style={{ animationDelay: `${index * 0.65}s` }}
              />

              <div className="relative z-10 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="relative flex h-2 w-2 shrink-0">
                      <span
                        className="kpi-beacon-ping absolute inline-flex h-full w-full rounded-full"
                        style={{ backgroundColor: accent }}
                      />
                      <span
                        className="relative inline-flex rounded-full h-2 w-2"
                        style={{ backgroundColor: accent }}
                      />
                    </span>
                    <span
                      title={metric.title}
                      className="text-xs font-bold text-white group-hover:text-slate-100 transition-colors truncate"
                    >
                      {meta.shortTitle}
                    </span>
                  </div>
                  <span
                    dir="ltr"
                    className={`px-2 py-0.5 rounded-lg text-[10px] font-mono font-semibold border tabular-nums shrink-0 ${palette.badgeCls}`}
                  >
                    {metric.report.achievementRate}
                  </span>
                </div>

                <div
                  dir="ltr"
                  className="text-2xl sm:text-[26px] font-black text-white tracking-tight tabular-nums font-mono"
                >
                  {metric.value}
                </div>
              </div>

              {/* Continuous Live Animated Sparkline Wave */}
              <div className="relative z-10 mt-3 pt-2 border-t border-white/10 space-y-1.5">
                <svg
                  viewBox="0 0 164 28"
                  className="w-full h-7 overflow-visible"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                >
                  <defs>
                    <linearGradient id={`fin-grad-${metric.id}`} x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={accent} stopOpacity="0.35" />
                      <stop offset="100%" stopColor={accent} stopOpacity="0.0" />
                    </linearGradient>
                  </defs>
                  <path
                    d={`${wavePath} L 160 28 L 0 28 Z`}
                    fill={`url(#fin-grad-${metric.id})`}
                  />
                  <path
                    d={wavePath}
                    fill="none"
                    stroke={accent}
                    strokeWidth="1.75"
                    strokeLinecap="round"
                    className="opacity-40"
                  />
                  <path
                    d={wavePath}
                    fill="none"
                    stroke={accent}
                    strokeWidth="2"
                    strokeLinecap="round"
                    className="kpi-wave-flow"
                  />
                  <circle cx="160" cy={endY} r="3" fill={accent} />
                  <circle
                    cx="160"
                    cy={endY}
                    r="6"
                    fill={accent}
                    className="kpi-beacon-ping opacity-60"
                    style={{ transformOrigin: `160px ${endY}px` }}
                  />
                </svg>

                <div className="flex items-center justify-between gap-2 text-[11px]">
                  <span
                    title={metric.subtitle}
                    className={`font-medium truncate ${palette.subCls}`}
                  >
                    {meta.shortSub}
                  </span>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Slide-Over Detailed Drill-Down Report Drawer */}
      {selectedReport && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/75 backdrop-blur-md">
          <div className="w-full max-w-2xl h-full bg-[#121418] border-s border-white/10 shadow-2xl overflow-y-auto text-white p-6 relative print:bg-white print:text-black print:border-none">
            <div className="flex justify-between items-center border-b border-white/10 pb-4 mb-6 print:hidden">
              <span className="px-3 py-1 bg-white/[0.04] border border-white/10 text-slate-300 text-xs font-mono font-bold rounded-full uppercase tracking-wider">
                RAPPORT DÉTAILLÉ
              </span>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={handlePrintPDF}
                  className="flex items-center gap-2 bg-[#EF4444] hover:bg-[#DC2626] text-white px-4 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer"
                >
                  طباعة التقرير PDF
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedReport(null)}
                  className="w-9 h-9 flex items-center justify-center rounded-xl bg-white/[0.04] border border-white/10 hover:border-white/30 text-slate-400 hover:text-white transition-all text-base font-bold cursor-pointer"
                >
                  ✕
                </button>
              </div>
            </div>

            <div className="mb-6">
              <h2 className="text-base font-bold text-slate-400 mb-1">
                {selectedReport.title}
              </h2>
              <div dir="ltr" className="text-3xl font-extrabold text-white font-mono tabular-nums print:text-black">
                {selectedReport.value}
              </div>
              <div className="mt-2 text-xs text-slate-300 font-medium">
                معدل تحقيق المؤشر:{" "}
                <span dir="ltr" className="font-bold font-mono tabular-nums text-emerald-400">
                  {selectedReport.achievementRate}
                </span>
              </div>
            </div>

            <div className="bg-white/[0.02] border border-white/10 rounded-xl p-4 mb-6 print:bg-gray-100 print:border-gray-300">
              <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                ANALYSE DÉCISIONNELLE &amp; IMPACT OPÉRATIONNEL
              </h4>
              <p className="text-sm text-slate-200 print:text-gray-800 leading-relaxed">
                {selectedReport.analysis}
              </p>
            </div>

            <div className="mb-6">
              <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">
                DÉCOMPOSITION PAR SEGMENT
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {selectedReport.segments.map((seg, idx) => (
                  <div
                    key={idx}
                    className="bg-white/[0.02] border border-white/10 rounded-xl p-4 print:bg-gray-50 print:border-gray-200"
                  >
                    <div className="text-xs text-slate-400 mb-1">{seg.name}</div>
                    <div dir="ltr" className="text-sm font-bold text-white font-mono tabular-nums print:text-black">
                      {seg.value}
                    </div>
                    <div dir="ltr" className="text-xs text-emerald-400 font-semibold font-mono tabular-nums mt-1">
                      {seg.percentage}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">
                RÉPARTITION GÉOGRAPHIQUE
              </h4>
              <div className="bg-white/[0.02] border border-white/10 rounded-xl overflow-hidden print:bg-white print:border-gray-200">
                {selectedReport.geography.map((geo, idx) => (
                  <div
                    key={idx}
                    className="flex justify-between items-center px-4 py-3 border-b border-white/10 last:border-none print:border-gray-200"
                  >
                    <span className="text-sm text-slate-300 print:text-gray-700">{geo.city}</span>
                    <span dir="ltr" className="text-sm font-bold text-white font-mono tabular-nums print:text-black">
                      {geo.amount}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-white/10 flex justify-between items-center text-xs text-slate-400 print:hidden">
              <span>MLAHFNA Holding OS • Enterprise Dashboard Analytics</span>
              <button
                type="button"
                onClick={() => setSelectedReport(null)}
                className="px-4 py-2 bg-white/[0.04] border border-white/10 hover:border-white/30 text-white rounded-xl transition-all cursor-pointer"
              >
                إغلاق التقرير
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
