"use client";

import React, { useState } from "react";
import {
  TrendingUp,
  Coins,
  Wallet,
  Ship,
  Banknote,
  ShoppingBag,
  RefreshCw,
  Zap,
  Users,
  PhoneCall,
  PackageCheck,
  Truck,
} from "lucide-react";
import { DASHBOARD_KPIS, type KpiStat } from "./MockData";
import { DashboardTelemetryCard } from "./DashboardTelemetryCard";
import {
  DashboardMetricReportModal,
  type UnifiedMetricReportData,
} from "./DashboardMetricReportModal";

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
  "active-containers": { tone: "amber", shortAr: "الحاويات النشطة", shortFr: "Conteneurs", shortSub: "طنجة المتوسط" },
  "cod-collected": { tone: "green", shortAr: "تحصيل COD", shortFr: "COD Encaissé", shortSub: "مطابقة 5141" },
  "avg-order-value": { tone: "green", shortAr: "متوسط الطلب", shortFr: "Panier Moyen", shortSub: "طلب مزدوج" },
  "inventory-turnover": { tone: "amber", shortAr: "دوران المخزون", shortFr: "Rotation Stock", shortSub: "كل 43 يوم" },
  "customs-velocity": { tone: "amber", shortAr: "سرعة الجمارك", shortFr: "Dédouanement", shortSub: "متوسط التخليص" },
  "customer-ltv": { tone: "green", shortAr: "قيمة العميل", shortFr: "LTV Client", shortSub: "ولاء وتكرار" },
};

const KPI_TARGET_ROUTES: Record<string, string> = {
  "daily-revenue": "/colis",
  "confirmation-rate": "/colis",
  "delivery-success": "/carriers",
  "shipping-costs": "/carriers",
  "gross-revenue": "/dashboard",
  "net-profit": "/dashboard",
  "active-containers": "/containers",
  "cod-collected": "/colis",
  "avg-order-value": "/catalog",
  "inventory-turnover": "/inventory",
  "customs-velocity": "/containers",
  "customer-ltv": "/customers",
};

const emptySubscribe = () => () => {};

export const KpiGrid: React.FC<KpiGridProps> = ({ isPrivacyMode = false }) => {
  const [selectedKpi, setSelectedKpi] = useState<KpiStat | null>(null);
  const selectedReport: UnifiedMetricReportData | null = selectedKpi
    ? {
        id: selectedKpi.id,
        category: selectedKpi.category,
        title: selectedKpi.title,
        titleAr: selectedKpi.titleAr,
        value: selectedKpi.value,
        currency: selectedKpi.currency,
        achievementRate: `${selectedKpi.goalPercent}%`,
        goalPercent: selectedKpi.goalPercent,
        tone:
          KPI_SEMANTIC_META[selectedKpi.id]?.tone ??
          (selectedKpi.isPositive ? "green" : "red"),
        analysis: selectedKpi.drilldown.summary,
        segments: selectedKpi.drilldown.subMetrics.map((sub) => ({
          name: sub.label,
          nameAr: sub.labelAr,
          value: sub.value,
          badge: sub.change,
        })),
        geography: selectedKpi.drilldown.breakdownChart.map((item) => ({
          label: item.name,
          amount: `${item.amount.toLocaleString()} ${selectedKpi.currency}`,
          numericAmount: item.amount,
        })),
        sparkline: selectedKpi.sparkline,
        isPrivacyBlurred: isPrivacyMode && selectedKpi.isMonetary,
      }
    : null;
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
          <div className="h-2 w-2 rounded-full bg-[#5483B3] animate-pulse" />
          <h2 className="text-sm font-bold tracking-wider text-[#C1E8FF] uppercase font-mono">
            Indicateurs Stratégiques • المؤشرات الاستراتيجية
          </h2>
        </div>
        <div className="text-[11px] font-mono text-[#7DA0CA]">
          Mise à jour en temps réel: <span className="text-[#C1E8FF] font-bold">3s</span>
        </div>
      </div>

      {/* Responsive Grid: 1 col on mobile, 2 cols on tablet, 4 cols on large screens (12 cards = 3 full rows) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 print:grid-cols-2 print:gap-3">
        {DASHBOARD_KPIS.map((kpi, index) => {
          const Icon = getKpiIcon(kpi.id);
          const meta = KPI_SEMANTIC_META[kpi.id] ?? {
            tone: kpi.isPositive ? ("green" as const) : ("red" as const),
            shortAr: kpi.titleAr,
            shortFr: kpi.title,
            shortSub: kpi.timeframe,
          };

          return (
            <DashboardTelemetryCard
              key={kpi.id}
              id={kpi.id}
              index={index}
              tone={meta.tone}
              icon={Icon}
              titleAr={meta.shortAr}
              fullTitleAr={kpi.titleAr}
              subtitle={meta.shortFr}
              fullSubtitle={kpi.title}
              value={kpi.value}
              currency={kpi.currency}
              badgeText={`${kpi.changePercent > 0 ? `+${kpi.changePercent}` : kpi.changePercent}%`}
              timeframeText={meta.shortSub}
              fullTimeframeText={kpi.timeframe}
              goalPercent={kpi.goalPercent}
              isPositiveTrend={kpi.isPositive}
              isPrivacyBlurred={isPrivacyMode && kpi.isMonetary}
              sparkline={kpi.sparkline}
              isMounted={isMounted}
              onClick={() => setSelectedKpi(kpi)}
              href={KPI_TARGET_ROUTES[kpi.id] ?? "/dashboard"}
            />
          );
        })}
      </div>

      <DashboardMetricReportModal
        report={selectedReport}
        onClose={() => setSelectedKpi(null)}
      />
    </section>
  );
};
