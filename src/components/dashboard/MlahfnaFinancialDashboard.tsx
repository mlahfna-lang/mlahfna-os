"use client";

import React, { useState } from "react";
import {
  Package,
  Truck,
  RotateCcw,
  RefreshCw,
  Wallet,
  Activity,
  Users,
  Receipt,
  TrendingUp,
  Coins,
} from "lucide-react";
import {
  DashboardTelemetryCard,
  type TelemetrySemanticTone,
  type TelemetrySparkPoint,
} from "./DashboardTelemetryCard";
import {
  DashboardMetricReportModal,
  type UnifiedMetricReportData,
} from "./DashboardMetricReportModal";
import { DASHBOARD_KPIS } from "./MockData";
import { exportDashboardSummaryPdf } from "@/lib/dashboard/dashboard-pdf-export";

interface DetailedReport {
  title: string;
  value: string;
  achievementRate: string;
  analysis: string;
  segments: { name: string; value: string; percentage: string }[];
  geography: { city: string; amount: string }[];
}

const emptySubscribe = () => () => {};

function splitMetricValueAndCurrency(raw: string): {
  num: string;
  currency: string;
} {
  const parts = raw.trim().split(/\s+/);
  if (parts.length >= 2) {
    return { num: parts[0], currency: parts.slice(1).join(" ") };
  }
  return { num: raw, currency: "" };
}

function getFinIcon(id: string) {
  switch (id) {
    case "stock_val":
      return Package;
    case "en_transit":
      return Truck;
    case "returns_pending":
      return RotateCcw;
    case "stock_reintegrated":
      return RefreshCw;
    case "net_treasury":
      return Wallet;
    case "inventory_turnover":
      return Activity;
    case "team_commissions":
      return Users;
    case "suppliers_debt":
      return Receipt;
    case "roas_live":
      return TrendingUp;
    case "net_profit_final":
    default:
      return Coins;
  }
}

const METRIC_META: Record<
  string,
  {
    tone: TelemetrySemanticTone;
    shortTitle: string;
    shortFr: string;
    shortSub: string;
    goalPercent: number;
    sparkline: TelemetrySparkPoint[];
  }
> = {
  stock_val: {
    tone: "green",
    shortTitle: "قيمة المخزون",
    shortFr: "Valeur Stock",
    shortSub: "رصيد المستودع",
    goalPercent: 95.4,
    sparkline: [
      { period: "J-5", value: 1120000 },
      { period: "J-4", value: 1155000 },
      { period: "J-3", value: 1190000 },
      { period: "J-2", value: 1210000 },
      { period: "J-1", value: 1230000 },
      { period: "Auj", value: 1245000 },
    ],
  },
  en_transit: {
    tone: "amber",
    shortTitle: "بضائع بالطريق",
    shortFr: "En Transit",
    shortSub: "قيد التوصيل",
    goalPercent: 86.0,
    sparkline: [
      { period: "J-5", value: 198000 },
      { period: "J-4", value: 215000 },
      { period: "J-3", value: 229000 },
      { period: "J-2", value: 241000 },
      { period: "J-1", value: 238000 },
      { period: "Auj", value: 246500 },
    ],
  },
  returns_pending: {
    tone: "red",
    shortTitle: "مرتجعات عالقة",
    shortFr: "Retours Bloqués",
    shortSub: "يتطلب تدخل",
    goalPercent: 28.0,
    sparkline: [
      { period: "J-5", value: 44000 },
      { period: "J-4", value: 41000 },
      { period: "J-3", value: 39500 },
      { period: "J-2", value: 37200 },
      { period: "J-1", value: 36100 },
      { period: "Auj", value: 34800 },
    ],
  },
  stock_reintegrated: {
    tone: "amber",
    shortTitle: "مخزون مسترجع",
    shortFr: "Stock Réintégré",
    shortSub: "أعيد للبيع",
    goalPercent: 79.0,
    sparkline: [
      { period: "J-5", value: 64000 },
      { period: "J-4", value: 68500 },
      { period: "J-3", value: 71000 },
      { period: "J-2", value: 74200 },
      { period: "J-1", value: 76900 },
      { period: "Auj", value: 79400 },
    ],
  },
  net_treasury: {
    tone: "green",
    shortTitle: "صافي الخزينة",
    shortFr: "Trésorerie Nette",
    shortSub: "البنك والصندوق",
    goalPercent: 93.0,
    sparkline: [
      { period: "J-5", value: 412000 },
      { period: "J-4", value: 428000 },
      { period: "J-3", value: 445000 },
      { period: "J-2", value: 461000 },
      { period: "J-1", value: 472000 },
      { period: "Auj", value: 486200 },
    ],
  },
  inventory_turnover: {
    tone: "amber",
    shortTitle: "دوران المخزون",
    shortFr: "Rotation Stock",
    shortSub: "كل 18 يوم",
    goalPercent: 82.0,
    sparkline: [
      { period: "J-5", value: 3.1 },
      { period: "J-4", value: 3.3 },
      { period: "J-3", value: 3.4 },
      { period: "J-2", value: 3.6 },
      { period: "J-1", value: 3.7 },
      { period: "Auj", value: 3.8 },
    ],
  },
  team_commissions: {
    tone: "red",
    shortTitle: "عمولات الفريق",
    shortFr: "Commissions",
    shortSub: "مستحقات الصرف",
    goalPercent: 64.0,
    sparkline: [
      { period: "J-5", value: 21500 },
      { period: "J-4", value: 22900 },
      { period: "J-3", value: 24100 },
      { period: "J-2", value: 25600 },
      { period: "J-1", value: 26800 },
      { period: "Auj", value: 28400 },
    ],
  },
  suppliers_debt: {
    tone: "red",
    shortTitle: "ديون الموردين",
    shortFr: "Dettes Fourn.",
    shortSub: "مستحقات المصانع",
    goalPercent: 45.0,
    sparkline: [
      { period: "J-5", value: 195000 },
      { period: "J-4", value: 188000 },
      { period: "J-3", value: 182000 },
      { period: "J-2", value: 176000 },
      { period: "J-1", value: 169000 },
      { period: "Auj", value: 164000 },
    ],
  },
  roas_live: {
    tone: "green",
    shortTitle: "عائد الإعلانات",
    shortFr: "ROAS Live",
    shortSub: "مضاعف الإعلان",
    goalPercent: 91.0,
    sparkline: [
      { period: "J-5", value: 3.9 },
      { period: "J-4", value: 4.1 },
      { period: "J-3", value: 4.3 },
      { period: "J-2", value: 4.5 },
      { period: "J-1", value: 4.7 },
      { period: "Auj", value: 4.8 },
    ],
  },
  net_profit_final: {
    tone: "green",
    shortTitle: "الربح الصافي",
    shortFr: "Bénéfice Net",
    shortSub: "صافي المجموعة",
    goalPercent: 96.0,
    sparkline: [
      { period: "J-5", value: 174000 },
      { period: "J-4", value: 182000 },
      { period: "J-3", value: 191000 },
      { period: "J-2", value: 199500 },
      { period: "J-1", value: 208400 },
      { period: "Auj", value: 215800 },
    ],
  },
};

export const MlahfnaFinancialDashboard: React.FC = () => {
  const [selectedReport, setSelectedReport] =
    useState<UnifiedMetricReportData | null>(null);
  const [isExportingPdf, setIsExportingPdf] = useState(false);
  const isMounted = React.useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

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

  const handlePrintPDF = async () => {
    if (isExportingPdf) return;
    setIsExportingPdf(true);
    try {
      const combined = [
        ...newMetrics.map((m) => ({
          id: m.id,
          label: METRIC_META[m.id]?.shortFr ?? m.subtitle,
          value: m.value,
          achievement: m.report.achievementRate,
          tone: METRIC_META[m.id]?.tone ?? ("green" as const),
        })),
        ...DASHBOARD_KPIS.map((k) => ({
          id: k.id,
          label: k.title,
          value: `${k.value} ${k.currency}`,
          achievement: `${k.goalPercent}%`,
          tone: k.isPositive ? ("green" as const) : ("red" as const),
        })),
      ];
      await exportDashboardSummaryPdf(combined);
    } finally {
      setIsExportingPdf(false);
    }
  };

  return (
    <section className="w-full space-y-4 text-white">
      <div className="flex justify-end px-1 print:hidden">
        <button
          type="button"
          disabled={isExportingPdf}
          onClick={(e) => {
            e.stopPropagation();
            void handlePrintPDF();
          }}
          className="bg-[#5483B3] hover:bg-[#052659] disabled:opacity-60 text-white px-4 py-2 rounded-xl text-xs font-bold transition-all shadow-lg shadow-[#5483B3]/20 cursor-pointer"
        >
          {isExportingPdf
            ? "جاري إنشاء التقرير PDF..."
            : "طباعة تقرير الداشبورد PDF"}
        </button>
      </div>

      {/* 10 Financial & Logistics Telemetry Cards (Identical Shared DashboardTelemetryCard) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 print:grid-cols-2 print:gap-3">
        {newMetrics.map((metric, index) => {
          const meta = METRIC_META[metric.id];
          const Icon = getFinIcon(metric.id);
          const { num, currency } = splitMetricValueAndCurrency(metric.value);

          return (
            <DashboardTelemetryCard
              key={metric.id}
              id={metric.id}
              index={index}
              tone={meta?.tone ?? "green"}
              icon={Icon}
              titleAr={meta?.shortTitle ?? metric.title}
              fullTitleAr={metric.title}
              subtitle={meta?.shortFr ?? "Analytics"}
              fullSubtitle={metric.subtitle}
              value={num}
              currency={currency}
              badgeText={metric.report.achievementRate}
              timeframeText={meta?.shortSub ?? metric.subtitle}
              fullTimeframeText={metric.subtitle}
              goalPercent={meta?.goalPercent ?? 90}
              isPositiveTrend={meta?.tone !== "red"}
              sparkline={meta?.sparkline ?? []}
              isMounted={isMounted}
              onClick={() =>
                setSelectedReport({
                  id: metric.id,
                  category: "FINANCE & LOGISTICS",
                  title: metric.subtitle,
                  titleAr: metric.title,
                  value: num,
                  currency,
                  achievementRate: metric.report.achievementRate,
                  goalPercent: meta?.goalPercent ?? 90,
                  tone: meta?.tone ?? "green",
                  analysis: metric.report.analysis,
                  segments: metric.report.segments.map((s) => ({
                    name: s.name,
                    nameAr: s.name,
                    value: s.value,
                    badge: s.percentage,
                  })),
                  geography: metric.report.geography.map((g) => ({
                    label: g.city,
                    amount: g.amount,
                    numericAmount: Number(g.amount.replace(/[^0-9.]/g, "")) || 0,
                  })),
                  sparkline: meta?.sparkline,
                })
              }
            />
          );
        })}
      </div>

      <DashboardMetricReportModal
        report={selectedReport}
        onClose={() => setSelectedReport(null)}
      />
    </section>
  );
};
