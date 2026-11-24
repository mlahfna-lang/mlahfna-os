"use client";

import React, { useMemo, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import {
  Truck,
  LayoutDashboard,
  Package,
  Webhook,
  FileText,
  Printer,
  ArrowRight,
  RefreshCw,
  CheckCircle2,
  AlertTriangle,
  Copy,
  Check,
  Coins,
  Lock,
  RotateCw,
  QrCode,
  Send,
  ShieldCheck,
  PhoneCall,
  MapPin,
  Layers,
} from "lucide-react";
import { useCarrierStore } from "@/features/carriers/useCarrierStore";
import { computeDiscrepancyRadar } from "@/features/carriers/carrier-sync-engine";
import {
  HOLDING_BRAND_NAMES,
  type CarrierOrderRecord,
} from "@/features/carriers/types";
import { testCarrierApiConnectionAction } from "@/features/carriers/actions";
import { DashboardTelemetryCard } from "@/components/dashboard/DashboardTelemetryCard";
import {
  DashboardMetricReportModal,
  type UnifiedMetricReportData,
} from "@/components/dashboard/DashboardMetricReportModal";
import { OrderDrawer } from "@/components/dashboard/OrderDrawer";

type WorkspaceTab = "DASHBOARD" | "ORDERS" | "API_WEBHOOK" | "BL" | "TICKET";

const emptySubscribe = () => () => {};

export function CarrierWorkspaceClient({ carrierSlug }: { carrierSlug: string }) {
  const {
    carriers,
    orders,
    dispatchBls,
    syncLogs,
    secondsToNextPoll,
    isSyncing,
    updateCarrierApiConfig,
    assignLivreurPhoneWithDualAlert,
    transitionOrderStatus,
    manualResendLivreMessage,
    runCarrierPollCycle,
    createDispatchBl,
    markTicketsPrinted,
  } = useCarrierStore();

  const isMounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  const carrier = useMemo(
    () => carriers.find((c) => c.slug === carrierSlug) ?? carriers[0],
    [carriers, carrierSlug]
  );

  const [activeTab, setActiveTab] = useState<WorkspaceTab>("DASHBOARD");
  const [brandFilter, setBrandFilter] = useState<string>("ALL");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [cityFilter, setCityFilter] = useState<string>("ALL");
  const [onlyDiscrepancies, setOnlyDiscrepancies] = useState(false);
  const [selectedOrderIds, setSelectedOrderIds] = useState<string[]>([]);
  const [activeOrderDrawerId, setActiveOrderDrawerId] = useState<string | null>(null);
  const [selectedKpiReport, setSelectedKpiReport] =
    useState<UnifiedMetricReportData | null>(null);

  // BL Duplicate Guard override state
  const [blGuardWarning, setBlGuardWarning] = useState<string | null>(null);
  const [allowDuplicateBlOverride, setAllowDuplicateBlOverride] = useState(false);
  const [blOverrideReason, setBlOverrideReason] = useState("");

  // API & Webhook Tab local state
  const [testingConn, setTestingConn] = useState(false);
  const [connFeedback, setConnFeedback] = useState<string | null>(null);
  const [copiedWebhook, setCopiedWebhook] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const carrierOrders = useMemo(
    () => orders.filter((o) => o.carrierSlug === carrier.slug),
    [orders, carrier.slug]
  );

  const carrierDiscrepancies = useMemo(
    () => computeDiscrepancyRadar(carrierOrders),
    [carrierOrders]
  );

  const discrepancyOrderIds = useMemo(
    () => new Set(carrierDiscrepancies.map((d) => d.orderId)),
    [carrierDiscrepancies]
  );

  const availableCities = useMemo(
    () => Array.from(new Set(carrierOrders.map((o) => o.city))),
    [carrierOrders]
  );

  const filteredOrders = useMemo(() => {
    return carrierOrders.filter((o) => {
      if (brandFilter !== "ALL" && o.brand !== brandFilter) return false;
      if (statusFilter !== "ALL" && o.status !== statusFilter) return false;
      if (cityFilter !== "ALL" && o.city !== cityFilter) return false;
      if (onlyDiscrepancies && !discrepancyOrderIds.has(o.id) && !o.exceptionFlag) {
        return false;
      }
      return true;
    });
  }, [carrierOrders, brandFilter, statusFilter, cityFilter, onlyDiscrepancies, discrepancyOrderIds]);

  const dispatchedOrders = useMemo(
    () => carrierOrders.filter((o) => o.dispatchedToCarrier),
    [carrierOrders]
  );

  const carrierBls = useMemo(
    () => dispatchBls.filter((b) => b.carrierSlug === carrier.slug),
    [dispatchBls, carrier.slug]
  );

  const carrierSyncLogs = useMemo(
    () =>
      syncLogs.filter(
        (l) => l.carrierSlug === carrier.slug || l.carrierSlug === "all"
      ),
    [syncLogs, carrier.slug]
  );

  const activeOrderForDrawer = useMemo(
    () => orders.find((o) => o.id === activeOrderDrawerId) ?? null,
    [orders, activeOrderDrawerId]
  );

  // Breakdown by City & Brand for Carrier Dashboard
  const cityBreakdown = useMemo(() => {
    const map = new Map<string, { count: number; delivered: number; cod: number }>();
    for (const o of carrierOrders) {
      const prev = map.get(o.city) ?? { count: 0, delivered: 0, cod: 0 };
      prev.count += 1;
      if (o.status === "Livré" || o.status === "Payé") prev.delivered += 1;
      prev.cod += o.price;
      map.set(o.city, prev);
    }
    return Array.from(map.entries()).map(([city, stats]) => ({ city, ...stats }));
  }, [carrierOrders]);

  const brandBreakdown = useMemo(() => {
    const map = new Map<string, { count: number; delivered: number; cod: number }>();
    for (const o of carrierOrders) {
      const prev = map.get(o.brand) ?? { count: 0, delivered: 0, cod: 0 };
      prev.count += 1;
      if (o.status === "Livré" || o.status === "Payé") prev.delivered += 1;
      prev.cod += o.price;
      map.set(o.brand, prev);
    }
    return Array.from(map.entries()).map(([brand, stats]) => ({ brand, ...stats }));
  }, [carrierOrders]);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 4500);
  };

  const toggleSelectOrder = (id: string) => {
    setSelectedOrderIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const toggleSelectAll = (pool: CarrierOrderRecord[]) => {
    const poolIds = pool.map((o) => o.id);
    const allSelected =
      poolIds.length > 0 && poolIds.every((id) => selectedOrderIds.includes(id));
    if (allSelected) {
      setSelectedOrderIds((prev) => prev.filter((id) => !poolIds.includes(id)));
    } else {
      setSelectedOrderIds(Array.from(new Set([...selectedOrderIds, ...poolIds])));
    }
  };

  const handleTestConnection = async () => {
    setTestingConn(true);
    setConnFeedback(null);
    const res = await testCarrierApiConnectionAction({
      carrierSlug: carrier.slug,
      baseUrl: carrier.apiConfig.baseUrl,
      customerId: carrier.apiConfig.customerId,
    });
    setTestingConn(false);
    if (res.success) {
      updateCarrierApiConfig(carrier.slug, {
        connectionStatus: res.data.status,
        lastLatencyMs: res.data.latencyMs,
        lastTestedAt: res.data.checkedAt,
      });
      setConnFeedback(
        `اتصال ناجح بـ ${carrier.name} (${res.data.latencyMs}ms) — جاهز للمزامنة كل 5 دقائق وتنبيهات 🚨🚨.`
      );
    } else {
      setConnFeedback(res.error);
    }
  };

  const handleGenerateBl = async (ids: string[]) => {
    setBlGuardWarning(null);
    const targetIds = ids.length > 0 ? ids : selectedOrderIds;
    if (targetIds.length === 0) {
      showToast("يرجى تحديد طلبية واحدة على الأقل لإنشاء BL.");
      return;
    }

    const res = await createDispatchBl(carrier.slug, targetIds, {
      allowDuplicateOverride: allowDuplicateBlOverride,
      overrideReason: blOverrideReason,
    });

    if (!res.ok) {
      setBlGuardWarning(res.error);
      setActiveTab("BL");
      return;
    }

    setAllowDuplicateBlOverride(false);
    setBlOverrideReason("");
    showToast(
      `تم إنشاء ${res.bl.blRef} بنجاح (${res.bl.orderIds.length} طلبيات • صافي COD: ${res.bl.netRemittanceMad.toLocaleString("en-US")} MAD).`
    );
    setActiveTab("BL");
  };

  const handlePrintSelectedTickets = (ids: string[]) => {
    const targetIds = ids.length > 0 ? ids : selectedOrderIds;
    if (targetIds.length === 0) {
      showToast("يرجى تحديد طلبية واحدة على الأقل لطباعة التيكيت.");
      return;
    }
    markTicketsPrinted(targetIds);
    showToast(`تم تجهيز وطباعة تيكيت الشحن لـ ${targetIds.length} طلبية.`);
    if (typeof window !== "undefined") {
      window.print();
    }
  };

  // 6 Carrier KPIs
  const dispatchedCount = dispatchedOrders.length;
  const inTransitCount = carrierOrders.filter(
    (o) => o.status === "En Cours" || o.status === "Ramassé" || o.status === "Reporté"
  ).length;
  const deliveredCount = carrierOrders.filter(
    (o) => o.status === "Livré" || o.status === "Payé"
  ).length;
  const returnedCount = carrierOrders.filter(
    (o) => o.status === "Retourné" || o.status === "Refusé"
  ).length;
  const totalCodMad = carrierOrders.reduce((acc, o) => acc + o.price, 0);
  const ready5141Mad = carrierOrders
    .filter((o) => o.codSettlementStatus === "READY_FOR_5141")
    .reduce((acc, o) => acc + o.price, 0);
  const deliveryRate =
    carrierOrders.length > 0
      ? Math.round((deliveredCount / carrierOrders.length) * 100)
      : 0;

  const carrierKpis = [
    {
      id: `${carrier.slug}-dispatched`,
      tone: "amber" as const,
      icon: Package,
      titleAr: "الطلبيات المرسلة",
      subtitle: "Colis Expédiés (BL)",
      value: String(dispatchedCount),
      currency: "colis",
      badgeText: `${carrierBls.length} BL`,
      timeframeText: `${carrier.coverageCities} مدينة`,
      goalPercent: 92,
      sparkline: [
        { period: "D-4", value: 2 },
        { period: "D-3", value: 3 },
        { period: "D-2", value: 3 },
        { period: "D-1", value: 4 },
        { period: "Now", value: Math.max(1, dispatchedCount) },
      ],
      analysis: `إجمالي الطلبيات المرسلة عبر ${carrier.name} والمؤهلة لتوليد BL وتيكيت الشحن الفردي والجماعي.`,
    },
    {
      id: `${carrier.slug}-transit`,
      tone: "amber" as const,
      icon: Truck,
      titleAr: "قيد التوصيل",
      subtitle: "En Transit / Ramassé",
      value: String(inTransitCount),
      currency: "colis",
      badgeText: `SLA ${carrier.slaHours}h`,
      timeframeText: "مزامنة كل 5 دقائق",
      goalPercent: 78,
      sparkline: [
        { period: "D-4", value: 3 },
        { period: "D-3", value: 2 },
        { period: "D-2", value: 3 },
        { period: "D-1", value: 2 },
        { period: "Now", value: Math.max(1, inTransitCount) },
      ],
      analysis: `تتم مراقبة الشحنات قيد التوصيل كل 5 دقائق مع إرسال تنبيه 🚨🚨 للموزع وإشعار رقم الموزع للزبون فور ظهور livreur_phone.`,
    },
    {
      id: `${carrier.slug}-delivered`,
      tone: "green" as const,
      icon: CheckCircle2,
      titleAr: "تم التسليم (Livré)",
      subtitle: "Commandes Livrées",
      value: String(deliveredCount),
      currency: "Livré",
      badgeText: `${deliveryRate}%`,
      timeframeText: "رسالة دارجة تلقائية",
      goalPercent: Math.max(20, deliveryRate),
      sparkline: [
        { period: "D-4", value: 1 },
        { period: "D-3", value: 2 },
        { period: "D-2", value: 2 },
        { period: "D-1", value: 3 },
        { period: "Now", value: Math.max(1, deliveredCount) },
      ],
      analysis: `كل طلبية Livré محمية بقفل delivered_notification_sent_at ومرتبطة مباشرة بتسوية COD 5141 وعمولات القطع.`,
    },
    {
      id: `${carrier.slug}-returns`,
      tone: returnedCount > 0 ? ("red" as const) : ("green" as const),
      icon: AlertTriangle,
      titleAr: "المرتجعات (Retours)",
      subtitle: "Retours & Bloqués",
      value: String(returnedCount),
      currency: "مرتجع",
      badgeText: returnedCount > 0 ? "Retours Bloqués" : "0 مرتجع",
      timeframeText: "متابعة Widad",
      goalPercent: returnedCount > 0 ? 30 : 100,
      sparkline: [
        { period: "D-4", value: 1 },
        { period: "D-3", value: 1 },
        { period: "D-2", value: 0 },
        { period: "D-1", value: 1 },
        { period: "Now", value: returnedCount },
      ],
      analysis: `الطلبيات المرتجعة تُرصد في رادار الفروقات وتبقى تحت Retours Bloqués حتى مسح QR لإعادتها إلى Stock Réintégré.`,
    },
    {
      id: `${carrier.slug}-rate`,
      tone: deliveryRate >= 50 ? ("green" as const) : ("amber" as const),
      icon: ShieldCheck,
      titleAr: "نسبة التسليم %",
      subtitle: "Taux de Livraison",
      value: `${deliveryRate}%`,
      currency: "",
      badgeText: `${deliveredCount}/${carrierOrders.length}`,
      timeframeText: `هدف 85%`,
      goalPercent: Math.max(15, deliveryRate),
      sparkline: [
        { period: "D-4", value: 74 },
        { period: "D-3", value: 79 },
        { period: "D-2", value: 82 },
        { period: "D-1", value: 85 },
        { period: "Now", value: deliveryRate || 80 },
      ],
      analysis: `مؤشر أداء التسليم عبر المدن والبراندات السبع مع تصعيد تلقائي لحالات تجاوز SLA الموزع.`,
    },
    {
      id: `${carrier.slug}-cod`,
      tone: "green" as const,
      icon: Coins,
      titleAr: "إجمالي COD (MAD)",
      subtitle: "Volume COD Transporteur",
      value: totalCodMad.toLocaleString("en-US"),
      currency: "MAD",
      badgeText: `5141: ${ready5141Mad.toLocaleString("en-US")}`,
      timeframeText: `${carrier.defaultFeeMad} MAD/colis`,
      goalPercent: 90,
      sparkline: [
        { period: "D-4", value: Math.round(totalCodMad * 0.72) },
        { period: "D-3", value: Math.round(totalCodMad * 0.8) },
        { period: "D-2", value: Math.round(totalCodMad * 0.89) },
        { period: "D-1", value: Math.round(totalCodMad * 0.95) },
        { period: "Now", value: totalCodMad },
      ],
      analysis: `إجمالي COD قيد التحصيل لدى ${carrier.name} مع فحص فوري لأي فروقات بين مبلغ الطلبية ومبلغ شركة التوصيل في رادار الفروقات.`,
    },
  ];

  const ticketPool =
    selectedOrderIds.length > 0
      ? dispatchedOrders.filter((o) => selectedOrderIds.includes(o.id))
      : dispatchedOrders;

  return (
    <div className="min-h-screen w-full bg-[#121418] text-white space-y-5">
      {/* Top Bar */}
      <div className="rounded-2xl bg-[#1A1D24] border border-[#262A34] p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 print:hidden">
        <div className="flex items-center gap-3.5">
          <Link
            href="/carriers"
            className="h-10 w-10 rounded-xl bg-[#121418] border border-[#262A34] hover:border-[#4C621A] flex items-center justify-center text-slate-300 hover:text-white transition-colors"
            title="العودة إلى شركات التوصيل"
          >
            <ArrowRight className="h-4 w-4" />
          </Link>
          <div
            className="h-12 w-12 rounded-2xl border flex items-center justify-center font-mono font-black text-base"
            style={{
              backgroundColor: `${carrier.accentColor}22`,
              borderColor: `${carrier.accentColor}55`,
              color: carrier.accentColor,
            }}
          >
            {carrier.code}
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl font-black text-white">{carrier.name}</h1>
              <span className="text-xs text-slate-400">({carrier.nameAr})</span>
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 px-2.5 py-0.5 text-[10px] font-mono font-bold text-[#10B981]">
                <CheckCircle2 className="h-3 w-3" />
                <span>{carrier.apiConfig.connectionStatus}</span>
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5 font-mono">
              Webhook: {carrier.apiConfig.webhookEndpoint} • Sync: 5m (
              {Math.floor(secondsToNextPoll / 60)}m{" "}
              {String(secondsToNextPoll % 60).padStart(2, "0")}s)
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={isSyncing}
            onClick={() => void runCarrierPollCycle(carrier.slug, undefined, "MANUAL_SYNC")}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#121418] border border-[#262A34] hover:border-[#D8EB8A]/60 px-3.5 py-2 text-xs font-bold text-slate-200 cursor-pointer disabled:opacity-60"
          >
            <RefreshCw className={`h-3.5 w-3.5 text-[#D8EB8A] ${isSyncing ? "animate-spin" : ""}`} />
            <span>مزامنة 5 دقائق الآن</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("BL")}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#4C621A] hover:bg-[#151C08] px-3.5 py-2 text-xs font-bold text-white cursor-pointer"
          >
            <FileText className="h-3.5 w-3.5" />
            <span>إنشاء BL</span>
          </button>
        </div>
      </div>

      {toast && (
        <div className="rounded-xl bg-emerald-500/15 border border-emerald-500/40 px-4 py-2.5 text-xs font-bold text-emerald-300 flex items-center justify-between print:hidden">
          <span>{toast}</span>
          <button
            type="button"
            onClick={() => setToast(null)}
            className="text-emerald-200 hover:text-white cursor-pointer"
          >
            إغلاق
          </button>
        </div>
      )}

      {/* 5-Section Workspace Tabs */}
      <div className="flex flex-wrap items-center gap-2 rounded-2xl bg-[#1A1D24] border border-[#262A34] p-2 print:hidden">
        {[
          { id: "DASHBOARD", label: "الداشبورد", icon: LayoutDashboard },
          { id: "ORDERS", label: `الطلبيات (${carrierOrders.length})`, icon: Package },
          { id: "API_WEBHOOK", label: "فورميلا الـ API والويب هوك", icon: Webhook },
          { id: "BL", label: `BL (${carrierBls.length})`, icon: FileText },
          { id: "TICKET", label: "تيكيت", icon: Printer },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id as WorkspaceTab)}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-all cursor-pointer ${
                isActive
                  ? "bg-[#4C621A] text-white shadow-md shadow-[#4C621A]/30"
                  : "text-slate-300 hover:text-white hover:bg-[#121418]"
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: الداشبورد (6 Carrier KPIs + City/Brand Breakdown + Discrepancy Radar) */}
      {activeTab === "DASHBOARD" && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {carrierKpis.map((kpi, idx) => (
              <DashboardTelemetryCard
                key={kpi.id}
                id={kpi.id}
                index={idx}
                tone={kpi.tone}
                icon={kpi.icon}
                titleAr={kpi.titleAr}
                subtitle={kpi.subtitle}
                value={kpi.value}
                currency={kpi.currency}
                badgeText={kpi.badgeText}
                timeframeText={kpi.timeframeText}
                goalPercent={kpi.goalPercent}
                isPositiveTrend={kpi.tone !== "red"}
                sparkline={kpi.sparkline}
                isMounted={isMounted}
                onClick={() =>
                  setSelectedKpiReport({
                    id: kpi.id,
                    category: `CARRIER • ${carrier.name.toUpperCase()}`,
                    title: kpi.subtitle,
                    titleAr: kpi.titleAr,
                    value: kpi.value,
                    currency: kpi.currency,
                    achievementRate: `${kpi.goalPercent}%`,
                    goalPercent: kpi.goalPercent,
                    tone: kpi.tone,
                    analysis: kpi.analysis,
                    segments: brandBreakdown.map((b) => ({
                      name: b.brand,
                      nameAr: b.brand,
                      value: `${b.cod.toLocaleString("en-US")} MAD`,
                      badge: `${b.delivered}/${b.count} Livré`,
                    })),
                    geography: cityBreakdown.map((c) => ({
                      label: `${c.city} (${c.count} طلبيات)`,
                      amount: `${c.cod.toLocaleString("en-US")} MAD`,
                      numericAmount: c.cod,
                    })),
                    sparkline: kpi.sparkline,
                  })
                }
              />
            ))}
          </div>

          {/* City & Brand Breakdown */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="rounded-2xl bg-[#1A1D24] border border-[#262A34] p-5 space-y-3">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <MapPin className="h-4 w-4 text-[#D8EB8A]" />
                <span>التوزيع حسب المدن (City Breakdown)</span>
              </h3>
              <div className="space-y-2 text-xs">
                {cityBreakdown.map((row) => (
                  <div
                    key={row.city}
                    className="rounded-xl bg-[#121418] border border-[#262A34] px-3.5 py-2.5 flex items-center justify-between"
                  >
                    <span className="font-bold text-white">{row.city}</span>
                    <div className="flex items-center gap-3 font-mono tabular-nums">
                      <span className="text-slate-400">{row.count} colis</span>
                      <span className="text-[#10B981]">{row.delivered} Livré</span>
                      <span className="font-bold text-[#D8EB8A]">
                        {row.cod.toLocaleString("en-US")} MAD
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl bg-[#1A1D24] border border-[#262A34] p-5 space-y-3">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Layers className="h-4 w-4 text-[#D8EB8A]" />
                <span>التوزيع حسب العلامة التجارية (Brand Breakdown)</span>
              </h3>
              <div className="space-y-2 text-xs">
                {brandBreakdown.map((row) => (
                  <div
                    key={row.brand}
                    className="rounded-xl bg-[#121418] border border-[#262A34] px-3.5 py-2.5 flex items-center justify-between"
                  >
                    <span className="font-mono font-bold text-[#D8EB8A]">{row.brand}</span>
                    <div className="flex items-center gap-3 font-mono tabular-nums">
                      <span className="text-slate-400">{row.count} colis</span>
                      <span className="text-[#10B981]">{row.delivered} Livré</span>
                      <span className="font-bold text-white">
                        {row.cod.toLocaleString("en-US")} MAD
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Discrepancy Radar */}
          <div className="rounded-2xl bg-[#1A1D24] border border-[#262A34] p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 text-[#EF4444]" />
                <span>رادار الفروقات (Discrepancy Radar — COD / 5141 / Retours / SLA)</span>
              </h3>
              <span className="text-xs font-mono font-bold text-[#EF4444]">
                {carrierDiscrepancies.length} تنبيهات
              </span>
            </div>
            {carrierDiscrepancies.length === 0 ? (
              <p className="text-xs text-slate-400">
                لا توجد فروقات مسجلة حالياً لشركة {carrier.name}.
              </p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                {carrierDiscrepancies.map((alert) => (
                  <button
                    key={alert.id}
                    type="button"
                    onClick={() => setActiveOrderDrawerId(alert.orderId)}
                    className="text-start rounded-xl bg-[#121418] border border-[#262A34] hover:border-[#EF4444]/60 p-3 text-xs space-y-1 cursor-pointer"
                  >
                    <div className="flex items-center gap-2">
                      <span className="rounded-full bg-[#EF4444]/15 border border-[#EF4444]/35 px-2 py-0.5 text-[10px] font-mono font-bold text-[#EF4444]">
                        {alert.type}
                      </span>
                      <span className="font-bold text-white">{alert.titleAr}</span>
                    </div>
                    <p className="text-[11px] text-slate-400">{alert.details}</p>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: الطلبيات (Carrier Orders + City/Discrepancy Filters + Dual 🚨🚨 Alert + 360° Timeline) */}
      {activeTab === "ORDERS" && (
        <div className="rounded-2xl bg-[#1A1D24] border border-[#262A34] p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <select
                value={brandFilter}
                onChange={(e) => setBrandFilter(e.target.value)}
                className="rounded-xl bg-[#121418] border border-[#262A34] px-3 py-2 text-xs text-white focus:border-[#4C621A] focus:outline-none"
              >
                <option value="ALL">جميع البراندات (7)</option>
                {HOLDING_BRAND_NAMES.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="rounded-xl bg-[#121418] border border-[#262A34] px-3 py-2 text-xs text-white focus:border-[#4C621A] focus:outline-none"
              >
                <option value="ALL">جميع الحالات</option>
                <option value="En Cours">En Cours</option>
                <option value="Ramassé">Ramassé</option>
                <option value="Livré">Livré</option>
                <option value="Reporté">Reporté</option>
                <option value="Retourné">Retourné</option>
              </select>

              <select
                value={cityFilter}
                onChange={(e) => setCityFilter(e.target.value)}
                className="rounded-xl bg-[#121418] border border-[#262A34] px-3 py-2 text-xs text-white focus:border-[#4C621A] focus:outline-none"
              >
                <option value="ALL">جميع المدن</option>
                {availableCities.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>

              <button
                type="button"
                onClick={() => setOnlyDiscrepancies((prev) => !prev)}
                className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold cursor-pointer ${
                  onlyDiscrepancies
                    ? "bg-[#EF4444]/20 border-[#EF4444] text-[#EF4444]"
                    : "bg-[#121418] border-[#262A34] text-slate-300"
                }`}
              >
                <AlertTriangle className="h-3.5 w-3.5" />
                <span>الفروقات والـ SLA فقط</span>
              </button>
            </div>

            {selectedOrderIds.length > 0 && (
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-mono text-[#D8EB8A] font-bold">
                  تم تحديد {selectedOrderIds.length} طلبية
                </span>
                <button
                  type="button"
                  onClick={() => void handleGenerateBl(selectedOrderIds)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#4C621A] hover:bg-[#151C08] px-3 py-1.5 text-xs font-bold text-white cursor-pointer"
                >
                  <FileText className="h-3.5 w-3.5" />
                  <span>إنشاء BL للمحدد</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("TICKET")}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#121418] border border-[#D8EB8A]/50 px-3 py-1.5 text-xs font-bold text-[#D8EB8A] cursor-pointer"
                >
                  <Printer className="h-3.5 w-3.5" />
                  <span>طباعة تيكيت للمحدد</span>
                </button>
              </div>
            )}
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-start border-collapse">
              <thead>
                <tr className="border-b border-[#262A34] text-slate-400 font-mono">
                  <th className="py-2.5 px-3">
                    <input
                      type="checkbox"
                      checked={
                        filteredOrders.length > 0 &&
                        filteredOrders.every((o) => selectedOrderIds.includes(o.id))
                      }
                      onChange={() => toggleSelectAll(filteredOrders)}
                      className="accent-[#4C621A] cursor-pointer"
                      aria-label="تحديد الكل"
                    />
                  </th>
                  <th className="py-2.5 px-3 text-start">الطلبية / البراند</th>
                  <th className="py-2.5 px-3 text-start">العميل / المدينة</th>
                  <th className="py-2.5 px-3 text-start">الحالة &amp; BL</th>
                  <th className="py-2.5 px-3 text-start">تنبيه الموزع 🚨🚨 &amp; Livré</th>
                  <th className="py-2.5 px-3 text-end">COD (MAD)</th>
                  <th className="py-2.5 px-3 text-end">360°</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#262A34]">
                {filteredOrders.map((ord) => {
                  const isChecked = selectedOrderIds.includes(ord.id);
                  const isLivre = ord.status === "Livré" || ord.status === "Payé";
                  const isError = ord.status === "Retourné" || ord.status === "Refusé";

                  return (
                    <tr
                      key={ord.id}
                      onClick={() => setActiveOrderDrawerId(ord.id)}
                      className="hover:bg-white/[0.03] transition-colors cursor-pointer"
                    >
                      <td className="py-3 px-3" onClick={(e) => e.stopPropagation()}>
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => toggleSelectOrder(ord.id)}
                          className="accent-[#4C621A] cursor-pointer"
                        />
                      </td>
                      <td className="py-3 px-3">
                        <div dir="ltr" className="font-mono font-bold text-white">
                          {ord.id}
                        </div>
                        <div className="flex items-center gap-1 mt-0.5">
                          <span className="rounded bg-[#151C08]/40 border border-[#4C621A]/40 px-1.5 py-0.5 text-[10px] font-mono text-[#D8EB8A]">
                            {ord.brand}
                          </span>
                          <span className="text-[10px] font-mono text-slate-400">
                            {ord.orderType}
                          </span>
                        </div>
                      </td>
                      <td className="py-3 px-3">
                        <div className="font-semibold text-white">{ord.customerName}</div>
                        <div className="text-[11px] text-slate-400 font-mono">
                          {ord.city} • {ord.phone}
                        </div>
                      </td>
                      <td className="py-3 px-3">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold border ${
                            isLivre
                              ? "bg-emerald-500/15 text-[#10B981] border-emerald-500/35"
                              : isError
                              ? "bg-[#EF4444]/15 text-[#EF4444] border-[#EF4444]/35"
                              : "bg-amber-500/15 text-amber-300 border-amber-500/35"
                          }`}
                        >
                          {ord.status}
                        </span>
                        {ord.blRef && (
                          <div dir="ltr" className="text-[10px] font-mono text-slate-400 mt-1">
                            {ord.blRef}
                          </div>
                        )}
                      </td>
                      <td className="py-3 px-3 space-y-1.5" onClick={(e) => e.stopPropagation()}>
                        {/* Dual 🚨🚨 Courier / Client Phone Alert */}
                        {ord.notifiedLivreurPhone ? (
                          <div className="flex items-center gap-1.5 text-[10px]">
                            <span className="inline-flex items-center gap-1 rounded-md bg-amber-500/15 border border-amber-500/35 px-2 py-0.5 font-mono text-amber-300">
                              <PhoneCall className="h-3 w-3" />
                              <span>🚨🚨 {ord.notifiedLivreurPhone}</span>
                            </span>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              const phone = `0669${Math.floor(100000 + Math.random() * 899999)}`;
                              const res = assignLivreurPhoneWithDualAlert(
                                ord.id,
                                phone,
                                ord.livreurName ?? "Moussa Livreur",
                                "AUTO_POLL_5MIN"
                              );
                              if (res.dualAlertSent) {
                                showToast(
                                  `🚨🚨 تم إرسال تنبيه مزدوج للطلبية ${ord.id}: رسالة مستعجلة للموزع (${phone}) + رقم الموزع للزبون.`
                                );
                              }
                            }}
                            className="inline-flex items-center gap-1 rounded-lg bg-[#121418] border border-amber-500/40 hover:border-amber-400 px-2 py-0.5 text-[10px] font-bold text-amber-300 cursor-pointer"
                          >
                            <PhoneCall className="h-3 w-3" />
                            <span>إسناد هاتف الموزع + تنبيه 🚨🚨</span>
                          </button>
                        )}

                        {/* Auto Livré Darija Message */}
                        {ord.deliveredNotificationSentAt || ord.livreLock ? (
                          <div className="flex items-center gap-1.5">
                            <span className="inline-flex items-center gap-1 rounded-md bg-emerald-500/15 border border-emerald-500/30 px-2 py-0.5 text-[10px] font-bold text-emerald-300">
                              <Lock className="h-3 w-3" />
                              <span>Livré مقفلة</span>
                            </span>
                            <button
                              type="button"
                              onClick={() => {
                                manualResendLivreMessage(ord.id);
                                showToast(`تمت إعادة إرسال رسالة التسليم للطلبية ${ord.id}.`);
                              }}
                              title="إعادة إرسال رسالة التسليم"
                              className="p-1 rounded-md bg-[#121418] border border-[#262A34] hover:border-emerald-400 text-slate-300 hover:text-emerald-300 cursor-pointer"
                            >
                              <RotateCw className="h-3 w-3" />
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              const tr = transitionOrderStatus(ord.id, "Livré", "AUTO_POLL_5MIN");
                              if (tr.autoLivreMessageSent) {
                                showToast(
                                  `تم تحديث ${ord.id} إلى Livré وإرسال رسالة الدارجة تلقائياً (قفل delivered_notification_sent_at مفعّل).`
                                );
                              }
                            }}
                            className="inline-flex items-center gap-1 rounded-lg bg-[#121418] border border-[#262A34] hover:border-[#10B981] px-2 py-0.5 text-[10px] font-bold text-slate-300 hover:text-[#10B981] cursor-pointer"
                          >
                            <Send className="h-3 w-3" />
                            <span>تحويل Livré + رسالة دارجة</span>
                          </button>
                        )}
                      </td>
                      <td dir="ltr" className="py-3 px-3 text-end font-mono font-bold text-white tabular-nums">
                        {ord.price.toLocaleString("en-US")} MAD
                      </td>
                      <td className="py-3 px-3 text-end" onClick={(e) => e.stopPropagation()}>
                        <button
                          type="button"
                          onClick={() => setActiveOrderDrawerId(ord.id)}
                          className="rounded-lg bg-[#121418] border border-[#262A34] hover:border-[#4C621A] px-2.5 py-1 text-[11px] font-bold text-slate-200 cursor-pointer"
                        >
                          360° Timeline
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: فورميلا الـ API والويب هوك */}
      {activeTab === "API_WEBHOOK" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="rounded-2xl bg-[#1A1D24] border border-[#262A34] p-5 space-y-4 text-xs">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Webhook className="h-4 w-4 text-[#D8EB8A]" />
              <span>إعدادات API والويب هوك — {carrier.name}</span>
            </h3>

            <div className="space-y-3">
              <div>
                <label className="block text-slate-400 mb-1">API Base URL</label>
                <input
                  type="url"
                  value={carrier.apiConfig.baseUrl}
                  onChange={(e) =>
                    updateCarrierApiConfig(carrier.slug, { baseUrl: e.target.value })
                  }
                  dir="ltr"
                  className="w-full rounded-xl bg-[#121418] border border-[#262A34] px-3 py-2 font-mono text-white focus:border-[#4C621A] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-400 mb-1">Customer ID</label>
                  <input
                    type="text"
                    value={carrier.apiConfig.customerId}
                    onChange={(e) =>
                      updateCarrierApiConfig(carrier.slug, { customerId: e.target.value })
                    }
                    dir="ltr"
                    className="w-full rounded-xl bg-[#121418] border border-[#262A34] px-3 py-2 font-mono text-white focus:border-[#4C621A] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">API Key / Token</label>
                  <input
                    type="text"
                    value={carrier.apiConfig.apiKeyMasked}
                    onChange={(e) =>
                      updateCarrierApiConfig(carrier.slug, { apiKeyMasked: e.target.value })
                    }
                    dir="ltr"
                    className="w-full rounded-xl bg-[#121418] border border-[#262A34] px-3 py-2 font-mono text-white focus:border-[#4C621A] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-400 mb-1">Webhook Endpoint (HMAC Verified)</label>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    readOnly
                    value={carrier.apiConfig.webhookEndpoint}
                    dir="ltr"
                    className="flex-1 rounded-xl bg-[#121418] border border-[#262A34] px-3 py-2 font-mono text-[#D8EB8A]"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      void navigator.clipboard.writeText(carrier.apiConfig.webhookEndpoint);
                      setCopiedWebhook(true);
                      window.setTimeout(() => setCopiedWebhook(false), 2000);
                    }}
                    className="rounded-xl bg-[#121418] border border-[#262A34] hover:border-[#4C621A] px-3 py-2 text-slate-200 cursor-pointer"
                  >
                    {copiedWebhook ? <Check className="h-4 w-4 text-[#10B981]" /> : <Copy className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-slate-400 mb-1">Webhook Secret</label>
                <input
                  type="text"
                  value={carrier.apiConfig.webhookSecretMasked}
                  onChange={(e) =>
                    updateCarrierApiConfig(carrier.slug, {
                      webhookSecretMasked: e.target.value,
                    })
                  }
                  dir="ltr"
                  className="w-full rounded-xl bg-[#121418] border border-[#262A34] px-3 py-2 font-mono text-white focus:border-[#4C621A] focus:outline-none"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
                <button
                  type="button"
                  disabled={testingConn}
                  onClick={() => void handleTestConnection()}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#4C621A] hover:bg-[#151C08] px-4 py-2 font-bold text-white cursor-pointer disabled:opacity-60"
                >
                  <RefreshCw className={`h-3.5 w-3.5 ${testingConn ? "animate-spin" : ""}`} />
                  <span>{testingConn ? "جاري اختبار الاتصال..." : "اختبار الاتصال الآن"}</span>
                </button>
                <span dir="ltr" className="font-mono text-[11px] text-slate-400">
                  Last Latency: {carrier.apiConfig.lastLatencyMs}ms ({carrier.apiConfig.lastTestedAt})
                </span>
              </div>

              {connFeedback && (
                <div className="rounded-xl bg-emerald-500/15 border border-emerald-500/35 px-3.5 py-2 text-emerald-300 font-semibold">
                  {connFeedback}
                </div>
              )}
            </div>
          </div>

          <div className="rounded-2xl bg-[#1A1D24] border border-[#262A34] p-5 space-y-4 text-xs">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Lock className="h-4 w-4 text-[#10B981]" />
              <span>مزامنة 5 دقائق + التنبيه المزدوج 🚨🚨 + رسالة Livré الدارجة</span>
            </h3>

            <div className="space-y-3">
              <label className="flex items-center justify-between rounded-xl bg-[#121418] border border-[#262A34] p-3 cursor-pointer">
                <div>
                  <p className="font-bold text-white">تفعيل الفحص التلقائي كل 5 دقائق</p>
                  <p className="text-[11px] text-slate-400">
                    تحديث الحالة فقط عند حدوث تغيير فعلي (صفر إشعارات مكررة)
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={carrier.apiConfig.pollingEnabled}
                  onChange={(e) =>
                    updateCarrierApiConfig(carrier.slug, {
                      pollingEnabled: e.target.checked,
                    })
                  }
                  className="accent-[#10B981] h-4 w-4"
                />
              </label>

              <label className="flex items-center justify-between rounded-xl bg-[#121418] border border-[#262A34] p-3 cursor-pointer">
                <div>
                  <p className="font-bold text-white">
                    التنبيه المزدوج 🚨🚨 عند ظهور/تغيير هاتف الموزع (livreur_phone)
                  </p>
                  <p className="text-[11px] text-slate-400">
                    رسالة عاجلة 🚨🚨 للموزع + رسالة رقم الموزع للزبون (قفل notified_livreur_phone)
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={carrier.apiConfig.autoDualLivreurAlertEnabled}
                  onChange={(e) =>
                    updateCarrierApiConfig(carrier.slug, {
                      autoDualLivreurAlertEnabled: e.target.checked,
                    })
                  }
                  className="accent-[#10B981] h-4 w-4"
                />
              </label>

              <div className="flex items-center justify-between rounded-xl bg-[#121418] border border-[#262A34] p-3">
                <div>
                  <p className="font-bold text-white">مهلة تصعيد SLA الموزع لـ Widad (ساعات)</p>
                  <p className="text-[11px] text-slate-400">
                    تصعيد تلقائي إذا لم يحدث تقدم بعد تنبيه 🚨🚨
                  </p>
                </div>
                <input
                  type="number"
                  min={1}
                  max={48}
                  value={carrier.apiConfig.courierSlaThresholdHours}
                  onChange={(e) =>
                    updateCarrierApiConfig(carrier.slug, {
                      courierSlaThresholdHours: Math.max(1, Number(e.target.value) || 4),
                    })
                  }
                  dir="ltr"
                  className="w-20 rounded-lg bg-[#1A1D24] border border-[#262A34] px-2.5 py-1.5 text-center font-mono text-white tabular-nums"
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-1">
                  قالب رسالة Livré بالدارجة المغربية (delivered_notification_sent_at)
                </label>
                <textarea
                  rows={3}
                  value={carrier.apiConfig.autoLivreTemplateAr}
                  onChange={(e) =>
                    updateCarrierApiConfig(carrier.slug, {
                      autoLivreTemplateAr: e.target.value,
                    })
                  }
                  className="w-full rounded-xl bg-[#121418] border border-[#262A34] p-3 text-white focus:border-[#4C621A] focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <p className="font-bold text-slate-300">آخر عمليات المزامنة ({carrierSyncLogs.length})</p>
                <div className="max-h-32 overflow-y-auto space-y-1.5">
                  {carrierSyncLogs.slice(0, 4).map((log) => (
                    <div
                      key={log.id}
                      className="rounded-lg bg-[#121418] border border-[#262A34] px-3 py-2 text-[11px] text-slate-300"
                    >
                      <span dir="ltr" className="font-mono text-slate-500 me-2">
                        [{log.displayTime}]
                      </span>
                      <span>{log.summaryAr}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: BL (Bon de Livraison + Duplicate-BL Guard & Audit Override + Live Progress) */}
      {activeTab === "BL" && (
        <div className="space-y-4">
          <div className="rounded-2xl bg-[#1A1D24] border border-[#262A34] p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-bold text-white">
                  توليد وثيقة التسليم (Bon de Livraison) للطلبيات المرسلة
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  يدعم BL فردي أو جماعي مع قفل منع تكرار الإرسال (Duplicate-BL Guard) وتوثيق أي تجاوز صريح
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => void handleGenerateBl(selectedOrderIds)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#4C621A] hover:bg-[#151C08] px-4 py-2 text-xs font-bold text-white cursor-pointer"
                >
                  <FileText className="h-4 w-4" />
                  <span>إنشاء BL ({selectedOrderIds.length || 0} محددة)</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("TICKET")}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#121418] border border-[#262A34] hover:border-[#D8EB8A] px-3.5 py-2 text-xs font-bold text-[#D8EB8A] cursor-pointer"
                >
                  <Printer className="h-4 w-4" />
                  <span>تيكيت نفس التحديد</span>
                </button>
              </div>
            </div>

            {/* Duplicate-BL Guard Banner & Explicit Override */}
            {blGuardWarning && (
              <div className="rounded-xl bg-[#EF4444]/15 border border-[#EF4444]/40 p-4 space-y-3 text-xs">
                <p className="font-bold text-[#EF4444]">{blGuardWarning}</p>
                <label className="flex items-center gap-2 text-slate-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={allowDuplicateBlOverride}
                    onChange={(e) => setAllowDuplicateBlOverride(e.target.checked)}
                    className="accent-[#EF4444]"
                  />
                  <span>تجاوز قفل التكرار وتوثيق السبب في سجل التدقيق (Audit Trail)</span>
                </label>
                {allowDuplicateBlOverride && (
                  <input
                    type="text"
                    value={blOverrideReason}
                    onChange={(e) => setBlOverrideReason(e.target.value)}
                    placeholder="اكتب سبب إعادة إصدار الـ BL (مثال: تعديل العنوان أو إعادة الإرسال)..."
                    className="w-full rounded-xl bg-[#121418] border border-[#262A34] px-3 py-2 text-white focus:border-[#EF4444] focus:outline-none"
                  />
                )}
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {dispatchedOrders.map((ord) => {
                const checked = selectedOrderIds.includes(ord.id);
                return (
                  <label
                    key={ord.id}
                    className={`rounded-xl border p-3.5 flex items-start justify-between gap-3 cursor-pointer transition-colors ${
                      checked
                        ? "bg-[#151C08]/25 border-[#4C621A]"
                        : "bg-[#121418] border-[#262A34] hover:border-white/20"
                    }`}
                  >
                    <div className="flex items-start gap-2.5 min-w-0">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleSelectOrder(ord.id)}
                        className="mt-1 accent-[#4C621A]"
                      />
                      <div className="min-w-0 text-xs">
                        <p dir="ltr" className="font-mono font-bold text-white">
                          {ord.id} • {ord.brand}
                        </p>
                        <p className="text-slate-300 truncate">{ord.customerName}</p>
                        <p className="text-[11px] text-slate-400">
                          {ord.city} •{" "}
                          <span className={ord.blRef ? "text-amber-300 font-mono" : "text-emerald-400"}>
                            {ord.blRef ?? "جاهز لـ BL جديد"}
                          </span>
                        </p>
                      </div>
                    </div>
                    <span dir="ltr" className="font-mono text-xs font-bold text-[#D8EB8A] tabular-nums shrink-0">
                      {ord.price.toLocaleString("en-US")} MAD
                    </span>
                  </label>
                );
              })}
            </div>
          </div>

          {/* Generated BL History with Live Delivery Progress */}
          <div className="rounded-2xl bg-[#1A1D24] border border-[#262A34] p-5 space-y-3">
            <h4 className="text-sm font-bold text-white">
              سجل وثائق الـ BL الصادرة ({carrierBls.length}) — التقدم الحي للتسليم
            </h4>
            <div className="space-y-2.5">
              {carrierBls.map((bl) => {
                const blOrders = orders.filter((o) => bl.orderIds.includes(o.id));
                const blLivre = blOrders.filter(
                  (o) => o.status === "Livré" || o.status === "Payé"
                ).length;
                const blReturned = blOrders.filter(
                  (o) => o.status === "Retourné" || o.status === "Refusé"
                ).length;
                const blTransit = Math.max(0, blOrders.length - blLivre - blReturned);

                return (
                  <div
                    key={bl.blRef}
                    className="rounded-xl bg-[#121418] border border-[#262A34] p-4 flex flex-wrap items-center justify-between gap-4 text-xs"
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span dir="ltr" className="font-mono font-black text-[#D8EB8A]">
                          {bl.blRef}
                        </span>
                        <span className="rounded-full bg-emerald-500/15 border border-emerald-500/30 px-2 py-0.5 text-[10px] font-bold text-[#10B981]">
                          Livré: {blLivre}
                        </span>
                        <span className="rounded-full bg-amber-500/15 border border-amber-500/30 px-2 py-0.5 text-[10px] font-bold text-amber-300">
                          En Transit: {blTransit}
                        </span>
                        {blReturned > 0 && (
                          <span className="rounded-full bg-[#EF4444]/15 border border-[#EF4444]/30 px-2 py-0.5 text-[10px] font-bold text-[#EF4444]">
                            Retours: {blReturned}
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-slate-400">
                        {bl.displayDate} • {bl.orderIds.length} طلبيات ({bl.totalPieces} قطع) • {bl.createdBy}
                        {bl.overrideAudit && bl.overrideAudit.length > 0
                          ? ` • Override Audit (${bl.overrideAudit[0].reason})`
                          : ""}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-4 font-mono tabular-nums">
                      <div>
                        <span className="block text-[10px] text-slate-400">إجمالي COD</span>
                        <span className="font-bold text-white">
                          {bl.totalCodMad.toLocaleString("en-US")} MAD
                        </span>
                      </div>
                      <div>
                        <span className="block text-[10px] text-slate-400">رسوم الشحن</span>
                        <span className="font-bold text-[#EF4444]">
                          -{bl.totalCarrierFeesMad.toLocaleString("en-US")} MAD
                        </span>
                      </div>
                      <div>
                        <span className="block text-[10px] text-slate-400">الصافي (5141)</span>
                        <span className="font-bold text-[#10B981]">
                          {bl.netRemittanceMad.toLocaleString("en-US")} MAD
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedOrderIds(bl.orderIds);
                          setActiveTab("TICKET");
                        }}
                        className="rounded-xl bg-[#1A1D24] border border-[#262A34] hover:border-[#D8EB8A] px-3 py-1.5 font-sans font-bold text-[#D8EB8A] cursor-pointer"
                      >
                        طباعة تيكيت الـ BL
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: تيكيت (Printable Shipping Labels — Single & Bulk with Full 6-Field Customer + SKU Specs) */}
      {activeTab === "TICKET" && (
        <div className="space-y-4">
          <div className="rounded-2xl bg-[#1A1D24] border border-[#262A34] p-5 flex flex-wrap items-center justify-between gap-3 print:hidden">
            <div>
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Printer className="h-4 w-4 text-[#D8EB8A]" />
                <span>تيكيت الشحن (100×150mm) — فردي أو جماعي بنفس منطق BL</span>
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                يتضمن الحقول الـ 6 الكاملة للزبون، شارة البراند، مواصفات القطع والـ SKU، ومبلغ COD ({ticketPool.length} تيكيت)
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => toggleSelectAll(dispatchedOrders)}
                className="rounded-xl bg-[#121418] border border-[#262A34] px-3.5 py-2 text-xs font-bold text-slate-200 cursor-pointer"
              >
                {selectedOrderIds.length === dispatchedOrders.length
                  ? "إلغاء تحديد الكل"
                  : "تحديد كل المرسلة"}
              </button>
              <button
                type="button"
                onClick={() =>
                  handlePrintSelectedTickets(ticketPool.map((o) => o.id))
                }
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#4C621A] hover:bg-[#151C08] px-4 py-2 text-xs font-bold text-white cursor-pointer"
              >
                <Printer className="h-4 w-4" />
                <span>طباعة {ticketPool.length} تيكيت الآن</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 print:grid-cols-2">
            {ticketPool.map((ord) => (
              <div
                key={ord.id}
                className="rounded-2xl bg-[#1A1D24] border border-[#262A34] p-4 space-y-2.5 break-inside-avoid print:bg-white print:text-black print:border-black"
              >
                <div className="flex items-center justify-between border-b border-[#262A34] pb-2 print:border-black">
                  <div>
                    <span className="inline-block rounded bg-[#151C08] px-2 py-0.5 text-[10px] font-mono font-black text-[#D8EB8A] print:bg-black print:text-white">
                      {ord.brand}
                    </span>
                    <p dir="ltr" className="text-[11px] font-mono text-slate-300 mt-1 print:text-black">
                      {carrier.name} ({carrier.code}) • {ord.trackingNumber ?? ord.qrCodeRef}
                    </p>
                  </div>
                  <div className="h-10 w-10 rounded-xl bg-[#121418] border border-[#262A34] flex items-center justify-center text-[#D8EB8A] print:border-black print:text-black">
                    <QrCode className="h-6 w-6" />
                  </div>
                </div>

                {/* 6-Field Customer & SKU Details */}
                <div className="space-y-1 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-slate-400 print:text-black">الطلبية / BL:</span>
                    <span dir="ltr" className="font-mono font-bold text-white print:text-black">
                      {ord.id} • {ord.blRef ?? "BL-PENDING"}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-slate-400 print:text-black">الاسم الكامل:</span>
                    <span className="font-bold text-white print:text-black">{ord.customerName}</span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-slate-400 print:text-black">الهاتف النشط:</span>
                    <span dir="ltr" className="font-mono text-white print:text-black">{ord.phone}</span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-slate-400 print:text-black">المدينة:</span>
                    <span className="font-bold text-white print:text-black">{ord.city}</span>
                  </div>
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-slate-400 shrink-0 print:text-black">العنوان:</span>
                    <span className="text-end text-slate-200 print:text-black">
                      {ord.addressDetails ?? ord.city}
                    </span>
                  </div>
                  {ord.preferredDeliverySlot && (
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-slate-400 print:text-black">موعد التسليم:</span>
                      <span dir="ltr" className="font-mono text-[11px] text-[#D8EB8A] print:text-black">
                        {ord.preferredDeliverySlot}
                      </span>
                    </div>
                  )}
                  <div className="pt-1 border-t border-[#262A34] print:border-black">
                    <span className="text-[11px] text-slate-300 font-mono print:text-black">
                      SKU: {ord.items?.[0]?.sku ?? "MLH-STD"} • {ord.fabricSpec ?? "4.50m × 1.50m"}
                    </span>
                  </div>
                </div>

                <div className="rounded-xl bg-[#121418] border border-[#262A34] p-2.5 flex items-center justify-between print:bg-slate-100 print:border-black">
                  <span className="text-[11px] font-bold text-slate-300 print:text-black">
                    المبلغ المستحق (COD)
                  </span>
                  <span dir="ltr" className="text-base font-black font-mono text-[#10B981] tabular-nums print:text-black">
                    {ord.price.toLocaleString("en-US")} MAD
                  </span>
                </div>

                <div className="flex items-center justify-between pt-1 text-[10px] font-mono text-slate-400 print:hidden">
                  <span dir="ltr">{ord.qrCodeRef}</span>
                  <button
                    type="button"
                    onClick={() => handlePrintSelectedTickets([ord.id])}
                    className="rounded-lg bg-[#121418] border border-[#262A34] hover:border-[#4C621A] px-2.5 py-1 font-sans font-bold text-slate-200 cursor-pointer"
                  >
                    طباعة فردية
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Drill-Down Modal for Carrier KPI Cards */}
      <DashboardMetricReportModal
        report={selectedKpiReport}
        onClose={() => setSelectedKpiReport(null)}
      />

      {/* 360° Reverse-Chronological Order Timeline Drawer */}
      <OrderDrawer
        order={activeOrderForDrawer}
        isOpen={Boolean(activeOrderForDrawer)}
        onClose={() => setActiveOrderDrawerId(null)}
        onManualResendLivre={manualResendLivreMessage}
      />
    </div>
  );
}
