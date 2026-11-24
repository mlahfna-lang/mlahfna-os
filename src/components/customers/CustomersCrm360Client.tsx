"use client";

import React, { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import {
  Users,
  Search,
  Crown,
  ShieldCheck,
  AlertTriangle,
  Ban,
  Phone,
  MessageCircle,
  ArrowUpLeft,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { INITIAL_COLIS_PARCELS } from "@/features/colis/colis-engine";
import {
  aggregateCustomersFromColis,
  type AggregatedCustomerProfile,
  type CrmRiskTier,
} from "@/features/colis/crm-aggregator";
import type { ColisParcelRecord } from "@/features/colis/types";
import { Colis360LifecycleModal } from "@/components/colis/ColisModals";
import { DashboardTelemetryCard } from "@/components/dashboard/DashboardTelemetryCard";
import {
  DashboardMetricReportModal,
  type UnifiedMetricReportData,
} from "@/components/dashboard/DashboardMetricReportModal";

const COLIS_STORAGE_KEY = "mlahfna_colis_hub_v1";
const emptySubscribe = () => () => {};

export function CustomersCrm360Client() {
  const isMounted = useSyncExternalStore(emptySubscribe, () => true, () => false);
  const [parcels, setParcels] = useState<ColisParcelRecord[]>(INITIAL_COLIS_PARCELS);
  const [searchQuery, setSearchQuery] = useState("");
  const [riskFilter, setRiskFilter] = useState<CrmRiskTier | "ALL">("ALL");
  const [expandedCustomerId, setExpandedCustomerId] = useState<string | null>(null);
  const [selectedOrderCode, setSelectedOrderCode] = useState<string | null>(null);
  const [selectedReport, setSelectedReport] =
    useState<UnifiedMetricReportData | null>(null);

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
      // Keep INITIAL_COLIS_PARCELS
    }
  }, []);

  const customers = useMemo(() => aggregateCustomersFromColis(parcels), [parcels]);

  const visibleCustomers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return customers.filter((c) => {
      if (riskFilter !== "ALL" && c.riskTier !== riskFilter) return false;
      if (q) {
        const hay = `${c.customerName} ${c.activePhone} ${c.city} ${c.brandsPurchased.join(" ")}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [customers, riskFilter, searchQuery]);

  const vipCount = customers.filter((c) => c.riskTier === "VIP").length;
  const highRiskCount = customers.filter(
    (c) => c.riskTier === "RISQUE_ELEVE" || c.riskTier === "LISTE_NOIRE"
  ).length;
  const totalRevenueMad = customers.reduce((s, c) => s + c.totalSpendMad, 0);

  const activeParcel = useMemo(
    () => parcels.find((p) => p.unifiedCode === selectedOrderCode) ?? null,
    [parcels, selectedOrderCode]
  );

  const handleMatchVirementPdf = (unifiedCode: string) => {
    const nowIso = new Date().toISOString();
    setParcels((prev) =>
      prev.map((p) =>
        p.unifiedCode === unifiedCode
          ? {
              ...p,
              status: "FACTURE_VIRE",
              custodyDays: 0,
              lastSyncAtIso: nowIso,
              bankVirementProof: {
                verified: true,
                bankName: "CIH BANK",
                virementPdfRef: `VIR-CIH-${unifiedCode}.pdf`,
                matchedAtIso: nowIso,
                crbtMad: p.codAmountMad,
                carrierFeesMad: 45,
                netBankAmountMad: Math.max(0, p.codAmountMad - 45),
              },
            }
          : p
      )
    );
  };

  const handleManualResendLivre = (unifiedCode: string) => {
    setParcels((prev) =>
      prev.map((p) =>
        p.unifiedCode === unifiedCode
          ? { ...p, manualResendCount: p.manualResendCount + 1 }
          : p
      )
    );
  };

  const riskBadgeStyle = (tier: CrmRiskTier) => {
    switch (tier) {
      case "VIP":
        return "bg-emerald-500/15 text-[#10B981] border-emerald-500/35";
      case "FAIBLE_RISQUE":
        return "bg-white/10 text-slate-200 border-white/15";
      case "RISQUE_ELEVE":
        return "bg-amber-500/15 text-amber-300 border-amber-500/35";
      case "LISTE_NOIRE":
        return "bg-[#EF4444]/15 text-[#EF4444] border-[#EF4444]/35";
    }
  };

  return (
    <div className="min-h-screen w-full bg-[#121418] text-white p-4 sm:p-6 space-y-5">
      {/* Row 1: Clean Executive Header */}
      <div className="rounded-2xl bg-[#1A1D24] border border-[#262A34] px-5 py-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="h-11 w-11 rounded-2xl bg-gradient-to-br from-[#151C08] to-[#4C621A] border border-[#D8EB8A]/30 flex items-center justify-center text-[#D8EB8A]">
            <Users className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-black text-[#F8FAFC]">
                دليل العملاء CRM 360
              </h1>
              <span className="rounded-full bg-emerald-500/15 border border-emerald-500/30 px-2.5 py-0.5 text-[11px] font-mono font-bold text-[#10B981]">
                متزامن تلقائياً مع COLIS ({customers.length} زبون)
              </span>
            </div>
            <p className="text-xs text-[#94A3B8]">
              تجميع فوري حسب رقم الهاتف النشط عبر جميع البراندات الـ 7 مع تصنيف الثقة والمخاطر ونقر واحد لعرض كل الطلبيات
            </p>
          </div>
        </div>

        <Link
          href="/colis"
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#4C621A] hover:bg-[#151C08] px-4 py-2 text-xs font-bold text-white"
        >
          <span>قسم الطلبيات (COLIS)</span>
          <ArrowUpLeft className="h-3.5 w-3.5" />
        </Link>
      </div>

      {/* 4 KPI Cards (Click -> Drill-Down Modal ONLY, Never PDF Blob) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            id: "crm-total-customers",
            tone: "green" as const,
            icon: Users,
            titleAr: "إجمالي العملاء الموثقين",
            subtitle: "Active CRM Profiles",
            value: String(customers.length),
            currency: "زبون",
            badgeText: `${parcels.length} طلبية`,
            timeframeText: "مُجمّع من COLIS",
            goalPercent: 92,
          },
          {
            id: "crm-vip",
            tone: "green" as const,
            icon: Crown,
            titleAr: "عملاء VIP موثوقون",
            subtitle: "VIP (> 3 Livraisons)",
            value: String(vipCount),
            currency: "VIP",
            badgeText: "0% مرتجعات",
            timeframeText: "أولوية تجهيز",
            goalPercent: 96,
          },
          {
            id: "crm-high-risk",
            tone: highRiskCount > 0 ? ("red" as const) : ("green" as const),
            icon: AlertTriangle,
            titleAr: "مخاطر مرتفعة / قائمة سوداء",
            subtitle: "High Risk & Blacklist",
            value: String(highRiskCount),
            currency: "حساب",
            badgeText: "رادار مكافحة الاحتيال",
            timeframeText: "فحص تلقائي عبر 7 براندات",
            goalPercent: highRiskCount > 0 ? 40 : 100,
          },
          {
            id: "crm-total-spend",
            tone: "amber" as const,
            icon: ShieldCheck,
            titleAr: "إجمالي قيمة الطلبيات",
            subtitle: "Lifetime Spend (COD)",
            value: totalRevenueMad.toLocaleString("en-US"),
            currency: "MAD",
            badgeText: "7 براندات",
            timeframeText: "تجزئة + جملة",
            goalPercent: 88,
          },
        ].map((card, idx) => (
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
            sparkline={[
              { period: "W1", value: 3 },
              { period: "W2", value: 4 },
              { period: "W3", value: 5 },
              { period: "Now", value: Math.max(1, customers.length) },
            ]}
            isMounted={isMounted}
            onClick={() =>
              setSelectedReport({
                id: card.id,
                category: "CRM 360 • CUSTOMER INTELLIGENCE",
                title: card.subtitle,
                titleAr: card.titleAr,
                value: card.value,
                currency: card.currency,
                achievementRate: `${card.goalPercent}%`,
                goalPercent: card.goalPercent,
                tone: card.tone,
                analysis: `تحليل حي لملفات الزبائن المجمعة تلقائياً من قاعدة COLIS عبر رقم الهاتف النشط لمنع المرتجعات وتحديد عملاء VIP.`,
                segments: customers.slice(0, 4).map((c) => ({
                  name: c.customerName,
                  nameAr: `${c.customerName} (${c.city})`,
                  value: `${c.totalSpendMad.toLocaleString("en-US")} MAD`,
                  badge: c.riskLabelAr,
                })),
                geography: customers.slice(0, 4).map((c) => ({
                  label: `${c.city} — ${c.activePhone}`,
                  amount: `${c.totalSpendMad.toLocaleString("en-US")} MAD`,
                  numericAmount: c.totalSpendMad,
                })),
              })
            }
          />
        ))}
      </div>

      {/* Row 2: Risk Filter Tabs + Unified Search */}
      <div className="rounded-2xl bg-[#1A1D24] border border-[#262A34] px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5 text-xs">
          {(
            [
              { id: "ALL", label: `الكل (${customers.length})` },
              { id: "VIP", label: `VIP (${vipCount})` },
              {
                id: "FAIBLE_RISQUE",
                label: `مخاطر منخفضة (${customers.filter((c) => c.riskTier === "FAIBLE_RISQUE").length})`,
              },
              {
                id: "RISQUE_ELEVE",
                label: `مخاطر مرتفعة (${customers.filter((c) => c.riskTier === "RISQUE_ELEVE").length})`,
              },
              {
                id: "LISTE_NOIRE",
                label: `قائمة سوداء (${customers.filter((c) => c.riskTier === "LISTE_NOIRE").length})`,
              },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setRiskFilter(tab.id)}
              className={`rounded-full border px-3 py-1.5 font-bold cursor-pointer transition-colors ${
                riskFilter === tab.id
                  ? "bg-[#4C621A] border-[#4C621A] text-white"
                  : "bg-[#121418] border-[#262A34] text-[#94A3B8] hover:text-white"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative min-w-[260px] flex-1 max-w-md">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#94A3B8]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="بحث باسم الزبون، الهاتف النشط، المدينة أو البراند..."
            className="w-full rounded-xl bg-[#121418] border border-[#262A34] pr-9 pl-3 py-2 text-xs text-white focus:border-[#4C621A] focus:outline-none"
          />
        </div>
      </div>

      {/* High-Legibility CRM 360 Table */}
      <div className="rounded-2xl bg-[#1A1D24] border border-[#262A34] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-start border-collapse">
            <thead>
              <tr className="border-b border-[#262A34] bg-[#121418]/70 text-[12px] font-mono text-[#94A3B8]">
                <th className="py-3.5 px-4 text-start">الزبون والهاتف النشط</th>
                <th className="py-3.5 px-4 text-start">البراندات والقنوات</th>
                <th className="py-3.5 px-4 text-end">الطلبيات (Livré / مرتجع)</th>
                <th className="py-3.5 px-4 text-end">نسبة المرتجع</th>
                <th className="py-3.5 px-4 text-end">إجمالي الإنفاق (MAD)</th>
                <th className="py-3.5 px-4 text-start">تصنيف الثقة</th>
                <th className="py-3.5 px-4 text-end">طلبيات الزبون</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#262A34]">
              {visibleCustomers.map((c: AggregatedCustomerProfile) => {
                const isExpanded = expandedCustomerId === c.id;
                const intlPhone = c.activePhone.replace(/\D/g, "").startsWith("0")
                  ? `212${c.activePhone.replace(/\D/g, "").slice(1)}`
                  : c.activePhone.replace(/\D/g, "");

                return (
                  <React.Fragment key={c.id}>
                    <tr
                      onClick={() =>
                        setExpandedCustomerId(isExpanded ? null : c.id)
                      }
                      className="hover:bg-white/[0.03] transition-colors cursor-pointer"
                    >
                      <td className="py-3.5 px-4">
                        <div className="text-[14px] font-bold text-[#F8FAFC]">
                          {c.customerName}
                        </div>
                        <div className="text-[12.5px] text-[#94A3B8] mt-0.5 flex items-center gap-2">
                          <span dir="ltr" className="font-mono tabular-nums">
                            {c.activePhone}
                          </span>
                          <span>•</span>
                          <span>{c.city}</span>
                        </div>
                      </td>

                      <td className="py-3.5 px-4">
                        <div className="flex flex-wrap gap-1">
                          {c.brandsPurchased.map((b) => (
                            <span
                              key={b}
                              className="rounded bg-[#151C08]/70 border border-[#4C621A]/40 px-2 py-0.5 text-[11px] font-mono font-bold text-[#D8EB8A]"
                            >
                              {b}
                            </span>
                          ))}
                        </div>
                        <div className="text-[12px] text-[#94A3B8] mt-1">
                          {c.channelsUsed.join(" • ")}
                        </div>
                      </td>

                      <td dir="ltr" className="py-3.5 px-4 text-end font-mono tabular-nums">
                        <div className="text-[14px] font-bold text-[#F8FAFC]">
                          {c.totalOrders}
                        </div>
                        <div className="text-[12px] text-[#94A3B8]">
                          <span className="text-[#10B981]">{c.livreCount} Livré</span> /{" "}
                          <span className="text-[#EF4444]">{c.returnedCount} Retour</span>
                        </div>
                      </td>

                      <td dir="ltr" className="py-3.5 px-4 text-end font-mono tabular-nums">
                        <span
                          className={`text-[14px] font-bold ${
                            c.returnRatePct >= 40
                              ? "text-[#EF4444]"
                              : c.returnRatePct === 0
                              ? "text-[#10B981]"
                              : "text-amber-300"
                          }`}
                        >
                          {c.returnRatePct}%
                        </span>
                      </td>

                      <td dir="ltr" className="py-3.5 px-4 text-end font-mono text-[15px] font-black text-[#F8FAFC] tabular-nums">
                        {c.totalSpendMad.toLocaleString("en-US")} MAD
                      </td>

                      <td className="py-3.5 px-4">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-bold ${riskBadgeStyle(
                            c.riskTier
                          )}`}
                        >
                          {c.riskTier === "LISTE_NOIRE" && <Ban className="h-3 w-3" />}
                          <span>{c.riskLabelAr}</span>
                        </span>
                      </td>

                      <td
                        className="py-3.5 px-4 text-end"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="inline-flex items-center gap-1.5">
                          <a
                            href={`tel:${c.activePhone}`}
                            title="اتصال"
                            className="h-8 w-8 rounded-lg bg-[#121418] border border-[#262A34] hover:border-[#D8EB8A] flex items-center justify-center text-slate-300"
                          >
                            <Phone className="h-3.5 w-3.5" />
                          </a>
                          <a
                            href={`https://wa.me/${intlPhone}`}
                            target="_blank"
                            rel="noreferrer"
                            title="واتساب"
                            className="h-8 w-8 rounded-lg bg-[#121418] border border-[#262A34] hover:border-[#10B981] flex items-center justify-center text-[#10B981]"
                          >
                            <MessageCircle className="h-3.5 w-3.5" />
                          </a>
                          <button
                            type="button"
                            onClick={() =>
                              setExpandedCustomerId(isExpanded ? null : c.id)
                            }
                            className="inline-flex items-center gap-1 rounded-lg bg-[#121418] border border-[#262A34] hover:border-[#4C621A] px-2.5 py-1.5 text-xs font-bold text-slate-200 cursor-pointer"
                          >
                            <span>{c.orders.length} طلبية</span>
                            {isExpanded ? (
                              <ChevronUp className="h-3.5 w-3.5" />
                            ) : (
                              <ChevronDown className="h-3.5 w-3.5" />
                            )}
                          </button>
                        </div>
                      </td>
                    </tr>

                    {/* 1-Click Drill-Down Into All Customer Orders */}
                    {isExpanded && (
                      <tr className="bg-[#121418]/80">
                        <td colSpan={7} className="px-6 py-4">
                          <div className="space-y-2">
                            <p className="text-xs font-bold text-[#D8EB8A]">
                              جميع طلبيات {c.customerName} (انقر لفتح دورة حياة الطلبية 360°)
                            </p>
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5">
                              {c.orders.map((ord) => (
                                <button
                                  key={ord.unifiedCode}
                                  type="button"
                                  onClick={() => setSelectedOrderCode(ord.unifiedCode)}
                                  className="text-start rounded-xl bg-[#1A1D24] border border-[#262A34] hover:border-[#4C621A] p-3 flex items-center justify-between gap-3 cursor-pointer"
                                >
                                  <div>
                                    <p dir="ltr" className="font-mono text-xs font-bold text-white">
                                      {ord.unifiedCode} • {ord.brand}
                                    </p>
                                    <p className="text-[11px] text-[#94A3B8] mt-0.5">
                                      {ord.productName} (×{ord.quantity}) • {ord.status}
                                    </p>
                                  </div>
                                  <span dir="ltr" className="font-mono text-xs font-black text-[#10B981] tabular-nums shrink-0">
                                    {ord.codAmountMad.toLocaleString("en-US")} MAD
                                  </span>
                                </button>
                              ))}
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* 78vw Executive 360° Order Lifecycle Drawer */}
      <Colis360LifecycleModal
        parcel={activeParcel}
        onClose={() => setSelectedOrderCode(null)}
        onMatchVirementPdf={handleMatchVirementPdf}
        onManualResendLivre={handleManualResendLivre}
      />

      {/* Drill-Down Modal for CRM KPI Cards */}
      <DashboardMetricReportModal
        report={selectedReport}
        onClose={() => setSelectedReport(null)}
      />
    </div>
  );
}
