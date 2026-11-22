"use client";

import React, { useMemo, useState } from "react";
import {
  ArrowDownUp,
  Coins,
  Truck,
  MessageCircle,
  PackageCheck,
  Radio,
  Lock,
  RotateCw,
  CheckCircle2,
  AlertTriangle,
} from "lucide-react";
import type { Order } from "@/types/orders";
import type {
  CarrierOrderRecord,
  TimelineDomainCategory,
  TimelineEventSource,
} from "@/features/carriers/types";
import { buildOrder360Timeline } from "@/features/carriers/carrier-sync-engine";

export interface Order360TimelinePanelProps {
  order: Order | CarrierOrderRecord;
  onManualResendLivre?: (orderId: string) => void;
}

const DOMAIN_META: Record<
  TimelineDomainCategory,
  {
    labelAr: string;
    labelEn: string;
    icon: React.ComponentType<{ className?: string }>;
    badgeCls: string;
  }
> = {
  CARRIER_SYNC: {
    labelAr: "التوصيل والمزامنة 5m",
    labelEn: "Carrier & 5m Sync",
    icon: Truck,
    badgeCls: "bg-[#B51A2B]/20 text-[#FFA586] border-[#B51A2B]/40",
  },
  MESSAGES_ALERTS: {
    labelAr: "الرسائل والتنبيهات 🚨🚨",
    labelEn: "Messages & Alerts",
    icon: MessageCircle,
    badgeCls: "bg-amber-500/15 text-amber-300 border-amber-500/30",
  },
  INVENTORY_BL_LABEL: {
    labelAr: "المخزون / BL / تيكيت",
    labelEn: "Inventory / BL / Label",
    icon: PackageCheck,
    badgeCls: "bg-sky-500/15 text-sky-300 border-sky-500/30",
  },
  ACCOUNTING_COMMISSIONS: {
    labelAr: "المحاسبة والعمولات",
    labelEn: "Accounting & Commissions",
    icon: Coins,
    badgeCls: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
  },
  SALES_ORIGIN: {
    labelAr: "المبيعات والـ 6 حقول",
    labelEn: "Sales Origin",
    icon: Radio,
    badgeCls: "bg-white/10 text-slate-200 border-white/15",
  },
};

const SOURCE_BADGE: Record<TimelineEventSource, string> = {
  "5m_poll": "5m_poll",
  webhook: "webhook",
  agent: "agent",
  system: "system",
  qr_scan: "qr_scan",
};

export function Order360TimelinePanel({
  order,
  onManualResendLivre,
}: Order360TimelinePanelProps) {
  const [sortOrder, setSortOrder] = useState<"NEWEST_FIRST" | "OLDEST_FIRST">(
    "NEWEST_FIRST"
  );
  const [activeDomain, setActiveDomain] = useState<TimelineDomainCategory | "ALL">(
    "ALL"
  );
  const [resendConfirmed, setResendConfirmed] = useState(false);

  const extended = order as Partial<CarrierOrderRecord>;
  const isDelivered = order.status === "Livré" || order.status === "Payé";

  const allEvents = useMemo(
    () => buildOrder360Timeline(order, sortOrder),
    [order, sortOrder]
  );

  const events = useMemo(() => {
    if (activeDomain === "ALL") return allEvents;
    return allEvents.filter((ev) => ev.category === activeDomain);
  }, [allEvents, activeDomain]);

  const handleManualResend = () => {
    onManualResendLivre?.(order.id);
    setResendConfirmed(true);
    window.setTimeout(() => setResendConfirmed(false), 3000);
  };

  return (
    <div className="space-y-4">
      {/* Header + Reverse-Chronological Toggle */}
      <div className="rounded-2xl bg-[#1A1D24] border border-[#262A34] p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h4 className="text-xs font-bold text-white flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-[#B51A2B]" />
              <span>الخط الزمني الشامل 360° للطلبية</span>
            </h4>
            <p className="text-[11px] text-slate-400 mt-0.5">
              {sortOrder === "NEWEST_FIRST"
                ? "الترتيب: من الأخير إلى الأول (الأحدث في الأعلى)"
                : "الترتيب: من الأول إلى الأخير (منشأ الطلبية أولاً)"}
            </p>
          </div>

          <button
            type="button"
            onClick={() =>
              setSortOrder((prev) =>
                prev === "NEWEST_FIRST" ? "OLDEST_FIRST" : "NEWEST_FIRST"
              )
            }
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#121418] border border-[#262A34] hover:border-[#B51A2B] px-3 py-1.5 text-[11px] font-bold text-slate-200 transition-colors cursor-pointer"
          >
            <ArrowDownUp className="h-3.5 w-3.5 text-[#FFA586]" />
            <span>
              {sortOrder === "NEWEST_FIRST"
                ? "من الأخير إلى الأول"
                : "من الأول إلى الأخير"}
            </span>
          </button>
        </div>

        {/* Category Filter Pills */}
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setActiveDomain("ALL")}
            className={`px-2.5 py-1 rounded-full text-[11px] font-bold border transition-colors cursor-pointer ${
              activeDomain === "ALL"
                ? "bg-[#B51A2B] text-white border-[#B51A2B]"
                : "bg-[#121418] text-slate-400 border-[#262A34] hover:text-white"
            }`}
          >
            الكل ({allEvents.length})
          </button>
          {(Object.keys(DOMAIN_META) as TimelineDomainCategory[]).map((key) => {
            const meta = DOMAIN_META[key];
            const isSelected = activeDomain === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setActiveDomain(key)}
                className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border transition-colors cursor-pointer ${
                  isSelected
                    ? "bg-[#690C25] text-[#FFA586] border-[#B51A2B]"
                    : "bg-[#121418] text-slate-400 border-[#262A34] hover:text-white"
                }`}
              >
                {meta.labelAr}
              </button>
            );
          })}
        </div>

        {/* Auto Livré Idempotency Lock & Manual Resend Strip */}
        {isDelivered && (
          <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/30 p-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs text-emerald-300">
              <Lock className="h-3.5 w-3.5 shrink-0" />
              <span>
                قفل <code className="font-mono">delivered_notification_sent_at</code> مفعّل
                {extended.livreLock?.resendCount
                  ? ` (+${extended.livreLock.resendCount} إعادة يدوية)`
                  : ""}
              </span>
            </div>
            <button
              type="button"
              onClick={handleManualResend}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#121418] border border-emerald-500/40 hover:border-emerald-400 px-2.5 py-1 text-[11px] font-bold text-emerald-300 cursor-pointer"
            >
              {resendConfirmed ? (
                <>
                  <CheckCircle2 className="h-3 w-3" />
                  <span>تمت إعادة الإرسال</span>
                </>
              ) : (
                <>
                  <RotateCw className="h-3 w-3" />
                  <span>إعادة إرسال رسالة التسليم</span>
                </>
              )}
            </button>
          </div>
        )}
      </div>

      {/* Timeline Feed */}
      <div className="space-y-2.5">
        {events.map((ev, index) => {
          const meta = DOMAIN_META[ev.category];
          const Icon = meta.icon;
          const dotColor =
            ev.tone === "emerald"
              ? "bg-[#10B981]"
              : ev.tone === "red"
              ? "bg-[#EF4444]"
              : ev.tone === "amber"
              ? "bg-amber-400"
              : "bg-slate-400";

          return (
            <div
              key={ev.id}
              className="relative rounded-2xl bg-[#1A1D24] border border-[#262A34] p-3.5 space-y-2 hover:border-[#B51A2B]/50 transition-colors"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                  <span className={`h-2 w-2 rounded-full shrink-0 ${dotColor}`} />
                  <span
                    className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-bold ${meta.badgeCls}`}
                  >
                    <Icon className="h-3 w-3" />
                    <span>{meta.labelAr}</span>
                  </span>
                  <span
                    dir="ltr"
                    className="rounded-md bg-[#121418] border border-[#262A34] px-1.5 py-0.5 text-[10px] font-mono text-slate-300"
                  >
                    {SOURCE_BADGE[ev.source]}
                  </span>
                  {index === 0 && sortOrder === "NEWEST_FIRST" && (
                    <span className="rounded-full bg-[#B51A2B]/20 border border-[#B51A2B]/40 px-2 py-0.5 text-[10px] font-mono font-bold text-[#FFA586]">
                      الأحدث
                    </span>
                  )}
                </div>
                <span
                  dir="ltr"
                  className="text-[10px] font-mono text-slate-400 tabular-nums shrink-0"
                >
                  {ev.displayTime}
                </span>
              </div>

              <div>
                <p className="text-xs font-bold text-white">{ev.titleAr}</p>
                <p className="text-[11px] text-slate-300 mt-0.5 leading-relaxed">
                  {ev.description}
                </p>
              </div>

              {ev.meta && Object.keys(ev.meta).length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-1 border-t border-[#262A34]">
                  {Object.entries(ev.meta).map(([k, v]) => (
                    <span
                      key={k}
                      dir="ltr"
                      className="rounded-lg bg-[#121418] border border-[#262A34] px-2 py-0.5 text-[10px] font-mono text-slate-300 tabular-nums"
                    >
                      <span className="text-slate-500">{k}: </span>
                      <span className="text-white font-semibold">{v}</span>
                    </span>
                  ))}
                </div>
              )}

              <div className="flex items-center justify-between text-[10px] text-slate-400">
                <span>المسؤول: {ev.actor}</span>
                {ev.tone === "red" && (
                  <span className="inline-flex items-center gap-1 text-[#EF4444] font-semibold">
                    <AlertTriangle className="h-3 w-3" />
                    <span>يتطلب متابعة فورية</span>
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
