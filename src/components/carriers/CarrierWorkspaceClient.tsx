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
} from "lucide-react";
import { useCarrierStore } from "@/features/carriers/useCarrierStore";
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
  const [selectedOrderIds, setSelectedOrderIds] = useState<string[]>([]);
  const [activeOrderDrawerId, setActiveOrderDrawerId] = useState<string | null>(null);
  const [selectedKpiReport, setSelectedKpiReport] =
    useState<UnifiedMetricReportData | null>(null);

  // API & Webhook Tab local state
  const [testingConn, setTestingConn] = useState(false);
  const [connFeedback, setConnFeedback] = useState<string | null>(null);
  const [copiedWebhook, setCopiedWebhook] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const carrierOrders = useMemo(
    () => orders.filter((o) => o.carrierSlug === carrier.slug),
    [orders, carrier.slug]
  );

  const filteredOrders = useMemo(() => {
    return carrierOrders.filter((o) => {
      if (brandFilter !== "ALL" && o.brand !== brandFilter) return false;
      if (statusFilter !== "ALL" && o.status !== statusFilter) return false;
      return true;
    });
  }, [carrierOrders, brandFilter, statusFilter]);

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

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 4000);
  };

  const toggleSelectOrder = (id: string) => {
    setSelectedOrderIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const toggleSelectAll = (pool: CarrierOrderRecord[]) => {
    const poolIds = pool.map((o) => o.id);
    const allSelected = poolIds.length > 0 && poolIds.every((id) => selectedOrderIds.includes(id));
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
        `اتصال ناجح بـ ${carrier.name} (${res.data.latencyMs}ms) — جاهز للمزامنة كل 5 دقائق.`
      );
    } else {
      setConnFeedback(res.error);
    }
  };

  const handleGenerateBl = async (ids: string[]) => {
    const targetIds = ids.length > 0 ? ids : selectedOrderIds;
    if (targetIds.length === 0) {
      showToast("يرجى تحديد طلبية واحدة على الأقل لإنشاء BL.");
      return;
    }
    const bl = await createDispatchBl(carrier.slug, targetIds);
    if (bl) {
      showToast(
        `تم إنشاء ${bl.blRef} بنجاح (${bl.orderIds.length} طلبيات • صافي COD: ${bl.netRemittanceMad.toLocaleString("en-US")} MAD).`
      );
      setActiveTab("BL");
    }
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

  // KPIs for Carrier Dashboard tab
  const deliveredCount = carrierOrders.filter(
    (o) => o.status === "Livré" || o.status === "Payé"
  ).length;
  const exceptionCount = carrierOrders.filter((o) => Boolean(o.exceptionFlag)).length;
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
      id: `${carrier.slug}-cod`,
      tone: "green" as const,
      icon: Coins,
      titleAr: "إجمالي COD النشط",
      subtitle: "Volume COD Transporteur",
      value: totalCodMad.toLocaleString("en-US"),
      currency: "MAD",
      badgeText: `${carrierOrders.length} colis`,
      timeframeText: `جاهز 5141: ${ready5141Mad.toLocaleString("en-US")} MAD`,
      goalPercent: Math.min(100, Math.max(25, deliveryRate + 20)),
      sparkline: [
        { period: "D-4", value: Math.round(totalCodMad * 0.7) },
        { period: "D-3", value: Math.round(totalCodMad * 0.82) },
        { period: "D-2", value: Math.round(totalCodMad * 0.9) },
        { period: "D-1", value: Math.round(totalCodMad * 0.96) },
        { period: "Now", value: totalCodMad },
      ],
      analysis: `إجمالي المبالغ قيد التحصيل لدى ${carrier.name} عبر البراندات السبع، مع جاهزية ${ready5141Mad.toLocaleString("en-US")} MAD للتسوية الفورية في حساب 5141.`,
    },
    {
      id: `${carrier.slug}-rate`,
      tone: deliveryRate >= 50 ? ("green" as const) : ("amber" as const),
      icon: CheckCircle2,
      titleAr: "نسبة التسليم الناجح",
      subtitle: "Taux de Livraison (Livré)",
      value: `${deliveryRate}%`,
      currency: "",
      badgeText: `${deliveredCount}/${carrierOrders.length}`,
      timeframeText: `SLA: ${carrier.slaHours}h`,
      goalPercent: Math.max(15, deliveryRate),
      sparkline: [
        { period: "D-4", value: 78 },
        { period: "D-3", value: 82 },
        { period: "D-2", value: 85 },
        { period: "D-1", value: 88 },
        { period: "Now", value: deliveryRate || 84 },
      ],
      analysis: `كل انتقال لحالة Livré عبر المزامنة التلقائية (كل 5 دقائق) أو الويب هوك يطلق رسالة عميل فورية مقفلة ضد التكرار.`,
    },
    {
      id: `${carrier.slug}-exceptions`,
      tone: exceptionCount > 0 ? ("red" as const) : ("green" as const),
      icon: AlertTriangle,
      titleAr: "الاستثناءات والمرتجعات",
      subtitle: "Retards & Retours Bloqués",
      value: String(exceptionCount),
      currency: "حالة",
      badgeText: exceptionCount > 0 ? "متابعة Widad" : "مستقر",
      timeframeText: "مراقبة ذكية",
      goalPercent: exceptionCount > 0 ? 35 : 98,
      sparkline: [
        { period: "D-4", value: 3 },
        { period: "D-3", value: 2 },
        { period: "D-2", value: 2 },
        { period: "D-1", value: 1 },
        { period: "Now", value: exceptionCount },
      ],
      analysis: `يتم رصد الطلبيات المتأخرة أو المرتجعة تلقائياً وتوجيهها لقائمة المتابعة (Widad Belaaissoui) مع تمييز Retours Bloqués في المخزون.`,
    },
    {
      id: `${carrier.slug}-bls`,
      tone: "amber" as const,
      icon: FileText,
      titleAr: "وثائق BL والتيكيت",
      subtitle: "Bons de Livraison & Étiquettes",
      value: String(carrierBls.length),
      currency: "BL",
      badgeText: `${carrier.defaultFeeMad} MAD/colis`,
      timeframeText: `${carrier.coverageCities} مدينة`,
      goalPercent: 90,
      sparkline: [
        { period: "D-4", value: 2 },
        { period: "D-3", value: 4 },
        { period: "D-2", value: 3 },
        { period: "D-1", value: 5 },
        { period: "Now", value: Math.max(1, carrierBls.length) },
      ],
      analysis: `توليد فوري لـ BL وطباعة تيكيت الشحن (فردي أو جماعي) بنفس منطق التحديد الموحد.`,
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
            className="h-10 w-10 rounded-xl bg-[#121418] border border-[#262A34] hover:border-[#B51A2B] flex items-center justify-center text-slate-300 hover:text-white transition-colors"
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
              Webhook: {carrier.apiConfig.webhookEndpoint} • Sync: 5 min ({Math.floor(secondsToNextPoll / 60)}m{" "}
              {String(secondsToNextPoll % 60).padStart(2, "0")}s)
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={isSyncing}
            onClick={() => void runCarrierPollCycle(carrier.slug, undefined, "MANUAL_SYNC")}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#121418] border border-[#262A34] hover:border-[#FFA586]/60 px-3.5 py-2 text-xs font-bold text-slate-200 cursor-pointer disabled:opacity-60"
          >
            <RefreshCw className={`h-3.5 w-3.5 text-[#FFA586] ${isSyncing ? "animate-spin" : ""}`} />
            <span>مزامنة 5 دقائق الآن</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("BL")}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#B51A2B] hover:bg-[#690C25] px-3.5 py-2 text-xs font-bold text-white cursor-pointer"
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
                  ? "bg-[#B51A2B] text-white shadow-md shadow-[#B51A2B]/30"
                  : "text-slate-300 hover:text-white hover:bg-[#121418]"
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: الداشبورد (Carrier KPIs with Drill-Down Modal — Zero PDF Blob on Click) */}
      {activeTab === "DASHBOARD" && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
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
                    segments: [
                      {
                        name: "COD Prêt pour Compte 5141",
                        nameAr: "جاهز للتسوية المحاسبية 5141",
                        value: `${ready5141Mad.toLocaleString("en-US")} MAD`,
                        badge: `${deliveredCount} Livré`,
                      },
                      {
                        name: "Exceptions & Retours Bloqués",
                        nameAr: "استثناءات ومرتجعات للمتابعة",
                        value: `${exceptionCount} طلبية`,
                        badge: "Widad Belaaissoui",
                      },
                    ],
                    geography: [
                      {
                        label: `${carrier.name} — Réseau National (${carrier.coverageCities} villes)`,
                        amount: `${totalCodMad.toLocaleString("en-US")} MAD`,
                        numericAmount: totalCodMad,
                      },
                    ],
                    sparkline: kpi.sparkline,
                  })
                }
              />
            ))}
          </div>

          {/* Settlement & Sync Readiness Summary */}
          <div className="rounded-2xl bg-[#1A1D24] border border-[#262A34] p-5 space-y-3">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-[#10B981]" />
              <span>جاهزية التسوية المحاسبية (COD 5141) والعمولات</span>
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
              <div className="rounded-xl bg-[#121418] border border-[#262A34] p-3.5">
                <p className="text-slate-400">COD مسلّم وجاهز للحساب 5141</p>
                <p dir="ltr" className="text-lg font-black font-mono text-[#10B981] tabular-nums mt-1">
                  {ready5141Mad.toLocaleString("en-US")} MAD
                </p>
              </div>
              <div className="rounded-xl bg-[#121418] border border-[#262A34] p-3.5">
                <p className="text-slate-400">إجمالي عمولات القطع المستحقة</p>
                <p dir="ltr" className="text-lg font-black font-mono text-[#FFA586] tabular-nums mt-1">
                  {carrierOrders
                    .reduce((acc, o) => acc + o.pieceCommissionMad, 0)
                    .toLocaleString("en-US")}{" "}
                  MAD
                </p>
              </div>
              <div className="rounded-xl bg-[#121418] border border-[#262A34] p-3.5">
                <p className="text-slate-400">رسائل Livré التلقائية المرسلة</p>
                <p dir="ltr" className="text-lg font-black font-mono text-white tabular-nums mt-1">
                  {carrierOrders.filter((o) => Boolean(o.livreLock)).length} / {deliveredCount}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: الطلبيات (Carrier Orders + Multi-Select + 360° Timeline on Click) */}
      {activeTab === "ORDERS" && (
        <div className="rounded-2xl bg-[#1A1D24] border border-[#262A34] p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <select
                value={brandFilter}
                onChange={(e) => setBrandFilter(e.target.value)}
                className="rounded-xl bg-[#121418] border border-[#262A34] px-3 py-2 text-xs text-white focus:border-[#B51A2B] focus:outline-none"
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
                className="rounded-xl bg-[#121418] border border-[#262A34] px-3 py-2 text-xs text-white focus:border-[#B51A2B] focus:outline-none"
              >
                <option value="ALL">جميع الحالات</option>
                <option value="En Cours">En Cours</option>
                <option value="Ramassé">Ramassé</option>
                <option value="Livré">Livré</option>
                <option value="Reporté">Reporté</option>
                <option value="Retourné">Retourné</option>
              </select>
            </div>

            {selectedOrderIds.length > 0 && (
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-mono text-[#FFA586] font-bold">
                  تم تحديد {selectedOrderIds.length} طلبية
                </span>
                <button
                  type="button"
                  onClick={() => void handleGenerateBl(selectedOrderIds)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#B51A2B] hover:bg-[#690C25] px-3 py-1.5 text-xs font-bold text-white cursor-pointer"
                >
                  <FileText className="h-3.5 w-3.5" />
                  <span>إنشاء BL للمحدد</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("TICKET")}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#121418] border border-[#FFA586]/50 px-3 py-1.5 text-xs font-bold text-[#FFA586] cursor-pointer"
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
                      className="accent-[#B51A2B] cursor-pointer"
                      aria-label="تحديد الكل"
                    />
                  </th>
                  <th className="py-2.5 px-3 text-start">الطلبية / البراند</th>
                  <th className="py-2.5 px-3 text-start">العميل / المدينة</th>
                  <th className="py-2.5 px-3 text-start">الحالة &amp; BL</th>
                  <th className="py-2.5 px-3 text-start">رسالة Livré التلقائية</th>
                  <th className="py-2.5 px-3 text-end">COD (MAD)</th>
                  <th className="py-2.5 px-3 text-end">إجراءات</th>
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
                      <td
                        className="py-3 px-3"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => toggleSelectOrder(ord.id)}
                          className="accent-[#B51A2B] cursor-pointer"
                        />
                      </td>
                      <td className="py-3 px-3">
                        <div dir="ltr" className="font-mono font-bold text-white">
                          {ord.id}
                        </div>
                        <span className="inline-block mt-0.5 rounded bg-[#690C25]/40 border border-[#B51A2B]/40 px-1.5 py-0.5 text-[10px] font-mono text-[#FFA586]">
                          {ord.brand}
                        </span>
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
                      <td className="py-3 px-3" onClick={(e) => e.stopPropagation()}>
                        {ord.livreLock ? (
                          <div className="flex items-center gap-2">
                            <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-500/15 border border-emerald-500/30 px-2 py-0.5 text-[10px] font-bold text-emerald-300">
                              <Lock className="h-3 w-3" />
                              <span>أُرسلت (مقفلة)</span>
                            </span>
                            <button
                              type="button"
                              onClick={() => {
                                manualResendLivreMessage(ord.id);
                                showToast(`تمت إعادة الإرسال اليدوية لرسالة Livré للطلبية ${ord.id}.`);
                              }}
                              title="إعادة إرسال يدوية"
                              className="p-1 rounded-lg bg-[#121418] border border-[#262A34] hover:border-emerald-400 text-slate-300 hover:text-emerald-300 cursor-pointer"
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
                                  `تم تحديث ${ord.id} إلى Livré وإرسال رسالة العميل التلقائية فوراً (مع تفعيل قفل منع التكرار).`
                                );
                              }
                            }}
                            className="inline-flex items-center gap-1 rounded-lg bg-[#121418] border border-[#262A34] hover:border-[#10B981] px-2 py-1 text-[10px] font-bold text-slate-300 hover:text-[#10B981] cursor-pointer"
                          >
                            <Send className="h-3 w-3" />
                            <span>تحويل إلى Livré + إرسال تلقائي</span>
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
                          className="rounded-lg bg-[#121418] border border-[#262A34] hover:border-[#B51A2B] px-2.5 py-1 text-[11px] font-bold text-slate-200 cursor-pointer"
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
              <Webhook className="h-4 w-4 text-[#FFA586]" />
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
                  className="w-full rounded-xl bg-[#121418] border border-[#262A34] px-3 py-2 font-mono text-white focus:border-[#B51A2B] focus:outline-none"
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
                    className="w-full rounded-xl bg-[#121418] border border-[#262A34] px-3 py-2 font-mono text-white focus:border-[#B51A2B] focus:outline-none"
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
                    className="w-full rounded-xl bg-[#121418] border border-[#262A34] px-3 py-2 font-mono text-white focus:border-[#B51A2B] focus:outline-none"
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
                    className="flex-1 rounded-xl bg-[#121418] border border-[#262A34] px-3 py-2 font-mono text-[#FFA586]"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      void navigator.clipboard.writeText(carrier.apiConfig.webhookEndpoint);
                      setCopiedWebhook(true);
                      window.setTimeout(() => setCopiedWebhook(false), 2000);
                    }}
                    className="rounded-xl bg-[#121418] border border-[#262A34] hover:border-[#B51A2B] px-3 py-2 text-slate-200 cursor-pointer"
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
                  className="w-full rounded-xl bg-[#121418] border border-[#262A34] px-3 py-2 font-mono text-white focus:border-[#B51A2B] focus:outline-none"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
                <button
                  type="button"
                  disabled={testingConn}
                  onClick={() => void handleTestConnection()}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#B51A2B] hover:bg-[#690C25] px-4 py-2 font-bold text-white cursor-pointer disabled:opacity-60"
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
              <span>مزامنة 5 دقائق + رسالة Livré التلقائية للعميل</span>
            </h3>

            <div className="space-y-3">
              <label className="flex items-center justify-between rounded-xl bg-[#121418] border border-[#262A34] p-3 cursor-pointer">
                <div>
                  <p className="font-bold text-white">تفعيل الفحص التلقائي كل 5 دقائق</p>
                  <p className="text-[11px] text-slate-400">
                    تحديث الحالة وإشعار العميل فقط عند تغيّر الحالة فعلياً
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
                  <p className="font-bold text-white">رسالة العميل الفورية عند Livré (قفل منع التكرار)</p>
                  <p className="text-[11px] text-slate-400">
                    تُرسل مرة واحدة فقط لكل طلبية مع إمكانية إعادة الإرسال اليدوية
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={carrier.apiConfig.autoLivreMessageEnabled}
                  onChange={(e) =>
                    updateCarrierApiConfig(carrier.slug, {
                      autoLivreMessageEnabled: e.target.checked,
                    })
                  }
                  className="accent-[#10B981] h-4 w-4"
                />
              </label>

              <div>
                <label className="block text-slate-400 mb-1">
                  قالب رسالة Livré التلقائية (يدعم المتغيرات)
                </label>
                <textarea
                  rows={3}
                  value={carrier.apiConfig.autoLivreTemplateAr}
                  onChange={(e) =>
                    updateCarrierApiConfig(carrier.slug, {
                      autoLivreTemplateAr: e.target.value,
                    })
                  }
                  className="w-full rounded-xl bg-[#121418] border border-[#262A34] p-3 text-white focus:border-[#B51A2B] focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <p className="font-bold text-slate-300">آخر عمليات المزامنة ({carrierSyncLogs.length})</p>
                <div className="max-h-36 overflow-y-auto space-y-1.5">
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

      {/* TAB 4: BL (Bon de Livraison Generator for Dispatched "مرسلة" Orders) */}
      {activeTab === "BL" && (
        <div className="space-y-4">
          <div className="rounded-2xl bg-[#1A1D24] border border-[#262A34] p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-bold text-white">
                  توليد وثيقة التسليم (Bon de Livraison) للطلبيات المرسلة
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  حدد طلبية واحدة أو مجموعة طلبيات مرسلة لإنشاء BL موحد مع ملخص COD ورسوم الشحن
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => void handleGenerateBl(selectedOrderIds)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#B51A2B] hover:bg-[#690C25] px-4 py-2 text-xs font-bold text-white cursor-pointer"
                >
                  <FileText className="h-4 w-4" />
                  <span>
                    إنشاء BL ({selectedOrderIds.length || 0} محددة)
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("TICKET")}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#121418] border border-[#262A34] hover:border-[#FFA586] px-3.5 py-2 text-xs font-bold text-[#FFA586] cursor-pointer"
                >
                  <Printer className="h-4 w-4" />
                  <span>تيكيت نفس التحديد</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {dispatchedOrders.map((ord) => {
                const checked = selectedOrderIds.includes(ord.id);
                return (
                  <label
                    key={ord.id}
                    className={`rounded-xl border p-3.5 flex items-start justify-between gap-3 cursor-pointer transition-colors ${
                      checked
                        ? "bg-[#690C25]/25 border-[#B51A2B]"
                        : "bg-[#121418] border-[#262A34] hover:border-white/20"
                    }`}
                  >
                    <div className="flex items-start gap-2.5 min-w-0">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleSelectOrder(ord.id)}
                        className="mt-1 accent-[#B51A2B]"
                      />
                      <div className="min-w-0 text-xs">
                        <p dir="ltr" className="font-mono font-bold text-white">
                          {ord.id} • {ord.brand}
                        </p>
                        <p className="text-slate-300 truncate">{ord.customerName}</p>
                        <p className="text-[11px] text-slate-400">
                          {ord.city} • {ord.blRef ?? "بدون BL بعد"}
                        </p>
                      </div>
                    </div>
                    <span dir="ltr" className="font-mono text-xs font-bold text-[#FFA586] tabular-nums shrink-0">
                      {ord.price.toLocaleString("en-US")} MAD
                    </span>
                  </label>
                );
              })}
            </div>
          </div>

          {/* Generated BL History */}
          <div className="rounded-2xl bg-[#1A1D24] border border-[#262A34] p-5 space-y-3">
            <h4 className="text-sm font-bold text-white">سجل وثائق الـ BL الصادرة ({carrierBls.length})</h4>
            <div className="space-y-2.5">
              {carrierBls.map((bl) => (
                <div
                  key={bl.blRef}
                  className="rounded-xl bg-[#121418] border border-[#262A34] p-4 flex flex-wrap items-center justify-between gap-4 text-xs"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span dir="ltr" className="font-mono font-black text-[#FFA586]">
                        {bl.blRef}
                      </span>
                      <span className="rounded-full bg-emerald-500/15 border border-emerald-500/30 px-2 py-0.5 text-[10px] font-bold text-[#10B981]">
                        {bl.status}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400 mt-1">
                      {bl.displayDate} • {bl.orderIds.length} طلبيات ({bl.totalPieces} قطع) • المنشئ: {bl.createdBy}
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
                      <span className="block text-[10px] text-slate-400">رسوم التوصيل</span>
                      <span className="font-bold text-[#EF4444]">
                        -{bl.totalCarrierFeesMad.toLocaleString("en-US")} MAD
                      </span>
                    </div>
                    <div>
                      <span className="block text-[10px] text-slate-400">الصافي المتوقع (5141)</span>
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
                      className="rounded-xl bg-[#1A1D24] border border-[#262A34] hover:border-[#FFA586] px-3 py-1.5 font-sans font-bold text-[#FFA586] cursor-pointer"
                    >
                      طباعة تيكيت الـ BL
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: تيكيت (Printable Shipping Labels — Single or Bulk Using Same BL Selection Logic) */}
      {activeTab === "TICKET" && (
        <div className="space-y-4">
          <div className="rounded-2xl bg-[#1A1D24] border border-[#262A34] p-5 flex flex-wrap items-center justify-between gap-3 print:hidden">
            <div>
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Printer className="h-4 w-4 text-[#FFA586]" />
                <span>تيكيت الشحن القابل للطباعة (100×150mm) — فردي أو جماعي</span>
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                يعمل بنفس منطق تحديد الطلبيات المرسلة / BL ({ticketPool.length} تيكيت جاهز للطباعة)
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
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#B51A2B] hover:bg-[#690C25] px-4 py-2 text-xs font-bold text-white cursor-pointer"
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
                className="rounded-2xl bg-[#1A1D24] border border-[#262A34] p-4 space-y-3 break-inside-avoid print:bg-white print:text-black print:border-black"
              >
                <div className="flex items-center justify-between border-b border-[#262A34] pb-2.5 print:border-black">
                  <div>
                    <p className="text-xs font-black text-white print:text-black">
                      {ord.brand} • MLAHFNA HOLDING
                    </p>
                    <p dir="ltr" className="text-[11px] font-mono text-[#FFA586] print:text-black">
                      {carrier.name} ({carrier.code})
                    </p>
                  </div>
                  <div className="h-10 w-10 rounded-xl bg-[#121418] border border-[#262A34] flex items-center justify-center text-[#FFA586] print:border-black print:text-black">
                    <QrCode className="h-6 w-6" />
                  </div>
                </div>

                <div className="space-y-1 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400 print:text-black">الطلبية:</span>
                    <span dir="ltr" className="font-mono font-bold text-white print:text-black">
                      {ord.id}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400 print:text-black">العميل:</span>
                    <span className="font-bold text-white print:text-black">{ord.customerName}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400 print:text-black">الهاتف:</span>
                    <span dir="ltr" className="font-mono text-white print:text-black">{ord.phone}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400 print:text-black">المدينة:</span>
                    <span className="font-bold text-white print:text-black">{ord.city}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400 print:text-black">مرجع BL:</span>
                    <span dir="ltr" className="font-mono text-[11px] text-slate-300 print:text-black">
                      {ord.blRef ?? "BL-PENDING"}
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

                <div className="flex items-center justify-between pt-1 text-[10px] font-mono text-slate-400 print:text-black">
                  <span dir="ltr">{ord.trackingNumber ?? ord.qrCodeRef}</span>
                  <button
                    type="button"
                    onClick={() => handlePrintSelectedTickets([ord.id])}
                    className="rounded-lg bg-[#121418] border border-[#262A34] hover:border-[#B51A2B] px-2.5 py-1 font-sans font-bold text-slate-200 print:hidden cursor-pointer"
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
