"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Truck,
  Plus,
  RefreshCw,
  CheckCircle2,
  AlertTriangle,
  Coins,
  ArrowUpLeft,
  Clock,
  MessageCircle,
  ShieldCheck,
  Power,
} from "lucide-react";
import { useCarrierStore } from "@/features/carriers/useCarrierStore";
import { computeDiscrepancyRadar } from "@/features/carriers/carrier-sync-engine";
import { AddCarrierModal } from "./AddCarrierModal";
import { OrderDrawer } from "@/components/dashboard/OrderDrawer";
import type { CarrierOrderRecord } from "@/features/carriers/types";

function formatCountdown(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export function CarriersHubClient() {
  const {
    carriers,
    orders,
    dispatchBls,
    syncLogs,
    globalPollingEnabled,
    secondsToNextPoll,
    isSyncing,
    addCarrier,
    toggleGlobalPolling,
    runCarrierPollCycle,
    manualResendLivreMessage,
  } = useCarrierStore();

  const [addModalOpen, setAddModalOpen] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<CarrierOrderRecord | null>(null);
  const [serverCron, setServerCron] = useState<{
    lastSyncIso: string;
    nextSyncIso: string;
    syncedCount: number;
    errorCount: number;
    sendingWindow: string;
  } | null>(null);

  React.useEffect(() => {
    let active = true;
    fetch("/api/cron/carrier-sync")
      .then((r) => r.json())
      .then((json: { success?: boolean; data?: { lastSyncIso: string; nextSyncIso: string; syncedCount: number; errorCount: number; sendingWindow: string } }) => {
        if (active && json.success && json.data) {
          setServerCron(json.data);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const deliveredOrders = orders.filter((o) => o.status === "Livré" || o.status === "Payé");
  const discrepancyAlerts = computeDiscrepancyRadar(orders);
  const autoLivreCount = orders.filter((o) => Boolean(o.deliveredNotificationSentAt || o.livreLock)).length;
  const dualAlertCount = orders.filter((o) => Boolean(o.dualLivreurAlert)).length;
  const readyForSettlementMad = orders
    .filter((o) => o.codSettlementStatus === "READY_FOR_5141")
    .reduce((acc, o) => acc + o.price, 0);

  return (
    <div className="min-h-screen w-full bg-[#121418] text-white space-y-6">
      {/* Top Executive Header */}
      <div className="rounded-2xl bg-[#1A1D24] border border-[#262A34] p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-[#021024] to-[#052659] border border-[#7DA0CA]/30 flex items-center justify-center text-[#7DA0CA] shadow-lg shadow-[#052659]/25">
            <Truck className="h-6 w-6" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl font-black tracking-tight text-white">
                شركة التوصيل
              </h1>
              <span className="rounded-full bg-[#021024]/50 border border-[#052659]/50 px-2.5 py-0.5 text-[11px] font-mono font-bold text-[#7DA0CA]">
                {carriers.length} شركاء توصيل
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              إدارة شركات الشحن، مزامنة خادم 24/7 كل 5 دقائق، ساعات الإرسال الذكية (08:30–21:00 المغرب)، BL، وتيكيت الشحن عبر 7 براندات
            </p>
            {serverCron && (
              <p dir="ltr" className="text-[10px] font-mono text-emerald-400/90 mt-1 tabular-nums">
                Backend Cron 24/7 • Synced: {serverCron.syncedCount} • Errors: {serverCron.errorCount} • Window: {serverCron.sendingWindow}
              </p>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={toggleGlobalPolling}
            className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-bold transition-colors cursor-pointer ${
              globalPollingEnabled
                ? "bg-emerald-500/15 border-emerald-500/40 text-emerald-300"
                : "bg-[#121418] border-[#262A34] text-slate-400"
            }`}
          >
            <Power className="h-3.5 w-3.5" />
            <span>مزامنة 5 دقائق: {globalPollingEnabled ? "مفعّلة" : "متوقفة"}</span>
            {globalPollingEnabled && (
              <span dir="ltr" className="font-mono tabular-nums text-emerald-400">
                ({formatCountdown(secondsToNextPoll)})
              </span>
            )}
          </button>

          <button
            type="button"
            disabled={isSyncing}
            onClick={() => void runCarrierPollCycle(undefined, undefined, "MANUAL_SYNC")}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#121418] border border-[#262A34] hover:border-[#7DA0CA]/60 px-3.5 py-2 text-xs font-bold text-slate-200 cursor-pointer disabled:opacity-60"
          >
            <RefreshCw className={`h-3.5 w-3.5 text-[#7DA0CA] ${isSyncing ? "animate-spin" : ""}`} />
            <span>{isSyncing ? "جاري المزامنة..." : "مزامنة فورية"}</span>
          </button>

          <button
            type="button"
            onClick={() => setAddModalOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#052659] hover:bg-[#021024] px-4 py-2 text-xs font-bold text-white shadow-lg shadow-[#052659]/25 cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            <span>إضافة شركة توصيل جديدة</span>
          </button>
        </div>
      </div>

      {/* Global Operational KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl bg-[#1A1D24] border border-[#262A34] p-4 space-y-1.5">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>إجمالي الشحنات النشطة</span>
            <Truck className="h-4 w-4 text-[#7DA0CA]" />
          </div>
          <p dir="ltr" className="text-2xl font-black font-mono text-white tabular-nums">
            {orders.length}
          </p>
          <p className="text-[11px] text-slate-400">
            تم التسليم: <span className="font-mono text-[#10B981] font-bold">{deliveredOrders.length}</span> • BL:{" "}
            <span className="font-mono text-white">{dispatchBls.length}</span>
          </p>
        </div>

        <div className="rounded-2xl bg-[#1A1D24] border border-[#262A34] p-4 space-y-1.5">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>رسائل Livré التلقائية (مقفلة)</span>
            <MessageCircle className="h-4 w-4 text-[#10B981]" />
          </div>
          <p dir="ltr" className="text-2xl font-black font-mono text-[#10B981] tabular-nums">
            {autoLivreCount}
          </p>
          <p className="text-[11px] text-slate-400">
            قفل منع التكرار يضمن 0 رسائل مزدوجة
          </p>
        </div>

        <div className="rounded-2xl bg-[#1A1D24] border border-[#262A34] p-4 space-y-1.5">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>COD جاهز للتسوية (5141)</span>
            <Coins className="h-4 w-4 text-[#7DA0CA]" />
          </div>
          <p dir="ltr" className="text-2xl font-black font-mono text-white tabular-nums">
            {readyForSettlementMad.toLocaleString("en-US")}{" "}
            <span className="text-xs text-[#7DA0CA]">MAD</span>
          </p>
          <p className="text-[11px] text-slate-400">
            مرتبط مباشرة بعمولات القطع و P&L البراند
          </p>
        </div>

        <div className="rounded-2xl bg-[#1A1D24] border border-[#262A34] p-4 space-y-1.5">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>رادار الفروقات وتنبيهات 🚨🚨</span>
            <AlertTriangle className="h-4 w-4 text-[#EF4444]" />
          </div>
          <p dir="ltr" className="text-2xl font-black font-mono text-[#EF4444] tabular-nums">
            {discrepancyAlerts.length}
          </p>
          <p className="text-[11px] text-slate-400">
            تنبيهات الموزع 🚨🚨: <span className="font-mono text-[#7DA0CA] font-bold">{dualAlertCount}</span> • متابعة Widad
          </p>
        </div>
      </div>

      {/* Carriers Grid (Mirroring Brands Hub) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {carriers.map((carrier) => {
          const cOrders = orders.filter((o) => o.carrierSlug === carrier.slug);
          const cDelivered = cOrders.filter((o) => o.status === "Livré" || o.status === "Payé").length;
          const cExceptions = cOrders.filter((o) => Boolean(o.exceptionFlag)).length;
          const cCod = cOrders.reduce((acc, o) => acc + o.price, 0);
          const deliveryRate =
            cOrders.length > 0 ? Math.round((cDelivered / cOrders.length) * 100) : 0;

          return (
            <Link
              key={carrier.slug}
              href={`/carriers/${carrier.slug}`}
              className="group relative rounded-2xl bg-[#1A1D24] border border-[#262A34] hover:border-[#052659] p-5 transition-all duration-200 flex flex-col justify-between gap-4 shadow-xl"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div
                    className="h-11 w-11 rounded-xl border flex items-center justify-center font-mono font-black text-sm"
                    style={{
                      backgroundColor: `${carrier.accentColor}22`,
                      borderColor: `${carrier.accentColor}55`,
                      color: carrier.accentColor,
                    }}
                  >
                    {carrier.code}
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-white group-hover:text-[#7DA0CA] transition-colors">
                      {carrier.name}
                    </h2>
                    <p className="text-xs text-slate-400">{carrier.nameAr}</p>
                  </div>
                </div>

                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 px-2.5 py-0.5 text-[10px] font-mono font-bold text-[#10B981]">
                  <CheckCircle2 className="h-3 w-3" />
                  <span>{carrier.apiConfig.connectionStatus}</span>
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="rounded-xl bg-[#121418] border border-[#262A34] p-2.5">
                  <p className="text-[10px] text-slate-400">الطلبيات</p>
                  <p dir="ltr" className="text-sm font-black font-mono text-white tabular-nums mt-0.5">
                    {cOrders.length}
                  </p>
                </div>
                <div className="rounded-xl bg-[#121418] border border-[#262A34] p-2.5">
                  <p className="text-[10px] text-slate-400">نسبة التسليم</p>
                  <p dir="ltr" className="text-sm font-black font-mono text-[#10B981] tabular-nums mt-0.5">
                    {deliveryRate}%
                  </p>
                </div>
                <div className="rounded-xl bg-[#121418] border border-[#262A34] p-2.5">
                  <p className="text-[10px] text-slate-400">استثناءات</p>
                  <p
                    dir="ltr"
                    className={`text-sm font-black font-mono tabular-nums mt-0.5 ${
                      cExceptions > 0 ? "text-[#EF4444]" : "text-slate-300"
                    }`}
                  >
                    {cExceptions}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-[#262A34] text-xs">
                <div className="flex items-center gap-2 text-[11px] font-mono text-slate-400 tabular-nums">
                  <span>COD: {cCod.toLocaleString("en-US")} MAD</span>
                  <span>•</span>
                  <span>{carrier.defaultFeeMad} MAD/colis</span>
                </div>
                <span className="inline-flex items-center gap-1 text-[#7DA0CA] font-bold">
                  <span>فتح المساحة</span>
                  <ArrowUpLeft className="h-3.5 w-3.5" />
                </span>
              </div>
            </Link>
          );
        })}
      </div>

      {/* Smart Exceptions Queue + 5-Min Sync Log */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="rounded-2xl bg-[#1A1D24] border border-[#262A34] p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-[#EF4444]" />
              <span>رادار الفروقات والـ SLA (Discrepancy Radar • Widad)</span>
            </h3>
            <span className="text-[11px] font-mono text-[#EF4444] font-bold">
              {discrepancyAlerts.length} تنبيهات
            </span>
          </div>

          {discrepancyAlerts.length === 0 ? (
            <p className="text-xs text-slate-400 py-4 text-center">
              لا توجد فروقات COD أو مرتجعات عالقة أو تجاوزات SLA حالياً.
            </p>
          ) : (
            <div className="space-y-2 max-h-60 overflow-y-auto">
              {discrepancyAlerts.map((alert) => {
                const targetOrd = orders.find((o) => o.id === alert.orderId);
                return (
                  <button
                    key={alert.id}
                    type="button"
                    onClick={() => targetOrd && setSelectedOrder(targetOrd)}
                    className="w-full text-start rounded-xl bg-[#121418] border border-[#262A34] hover:border-[#EF4444]/60 p-3 flex items-start justify-between gap-3 transition-colors cursor-pointer"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5 text-xs">
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-mono font-bold border ${
                            alert.severity === "CRITICAL"
                              ? "bg-[#EF4444]/15 text-[#EF4444] border-[#EF4444]/35"
                              : "bg-amber-500/15 text-amber-300 border-amber-500/35"
                          }`}
                        >
                          {alert.type}
                        </span>
                        <span className="font-bold text-white">{alert.titleAr}</span>
                      </div>
                      <p className="text-[11px] text-slate-400 mt-0.5 leading-relaxed">
                        {alert.details}
                      </p>
                      <p className="text-[10px] text-[#7DA0CA] mt-0.5">
                        المسؤول: {alert.assignedTo}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div className="rounded-2xl bg-[#1A1D24] border border-[#262A34] p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Clock className="h-4 w-4 text-[#10B981]" />
              <span>سجل المزامنة التلقائية (كل 5 دقائق) والويب هوك</span>
            </h3>
            <span className="inline-flex items-center gap-1 text-[10px] font-mono text-emerald-400">
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>DEDUP ACTIVE</span>
            </span>
          </div>

          <div className="space-y-2 max-h-60 overflow-y-auto">
            {syncLogs.slice(0, 6).map((log) => (
              <div
                key={log.id}
                className="rounded-xl bg-[#121418] border border-[#262A34] p-3 text-xs space-y-1"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-[#7DA0CA]">{log.carrierName}</span>
                  <span dir="ltr" className="text-[10px] font-mono text-slate-400 tabular-nums">
                    {log.displayTime}
                  </span>
                </div>
                <p className="text-[11px] text-slate-300">{log.summaryAr}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <AddCarrierModal
        isOpen={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        onCreateCarrier={addCarrier}
      />

      <OrderDrawer
        order={selectedOrder}
        isOpen={Boolean(selectedOrder)}
        onClose={() => setSelectedOrder(null)}
        onManualResendLivre={manualResendLivreMessage}
      />
    </div>
  );
}
