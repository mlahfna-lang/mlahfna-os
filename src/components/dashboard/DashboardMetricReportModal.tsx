"use client";

import React, { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import QRCode from "qrcode";
import {
  Check,
  Copy,
  Printer,
  QrCode,
  ShieldAlert,
  Sparkles,
  X,
  ChevronRight,
  ArrowUpRight,
} from "lucide-react";
import {
  TELEMETRY_TONE_STYLES,
  type TelemetrySemanticTone,
  type TelemetrySparkPoint,
} from "./DashboardTelemetryCard";
import { exportSingleMetricReportPdf } from "@/lib/dashboard/dashboard-pdf-export";
import { computeMetricInsights } from "@/lib/dashboard/metric-insights-engine";

export interface ReportSegmentItem {
  name: string;
  nameAr?: string;
  value: string;
  badge: string;
}

export interface ReportGeoItem {
  label: string;
  amount: string;
  numericAmount?: number;
}

export interface UnifiedMetricReportData {
  id: string;
  category: string;
  title: string;
  titleAr: string;
  value: string;
  currency?: string;
  achievementRate: string;
  goalPercent: number;
  tone: TelemetrySemanticTone;
  analysis: string;
  segments: ReportSegmentItem[];
  geography: ReportGeoItem[];
  sparkline?: TelemetrySparkPoint[];
  isPrivacyBlurred?: boolean;
}

const REPORT_MODULE_LINKS: Record<string, { label: string; href: string }> = {
  "daily-revenue": { label: "إدارة الطرود والطلبيات", href: "/colis" },
  "confirmation-rate": { label: "إدارة الطرود والطلبيات", href: "/colis" },
  "delivery-success": { label: "شركات التوصيل والشحن", href: "/carriers" },
  "shipping-costs": { label: "شركات التوصيل والشحن", href: "/carriers" },
  "gross-revenue": { label: "التقارير المالية والمحاسبة", href: "/dashboard" },
  "net-profit": { label: "التقارير المالية والمحاسبة", href: "/dashboard" },
  "active-containers": { label: "الحاويات وسلسلة الإمداد", href: "/containers" },
  "cod-collected": { label: "إدارة الطرود والطلبيات", href: "/colis" },
  "avg-order-value": { label: "كتالوج المنتجات والأسعار", href: "/catalog" },
  "inventory-turnover": { label: "المستودعات والمخزون", href: "/inventory" },
  "customs-velocity": { label: "الحاويات وسلسلة الإمداد", href: "/containers" },
  "customer-ltv": { label: "العملاء وعلاقات الزبائن", href: "/customers" },
};

function buildReportCode(id: string): string {
  const clean = id.replace(/[^a-zA-Z0-9]/g, "").toUpperCase().slice(0, 8);
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `MLH-${clean}-${y}${m}${d}`;
}

const emptySubscribe = () => () => {};

export const DashboardMetricReportModal: React.FC<{
  report: UnifiedMetricReportData | null;
  onClose: () => void;
}> = ({ report, onClose }) => {
  const [qrDataUrl, setQrDataUrl] = useState<string>("");
  const [copiedCode, setCopiedCode] = useState(false);
  const isClient = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  useEffect(() => {
    if (!report) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [report, onClose]);

  const reportCode = useMemo(
    () => (report ? buildReportCode(report.id) : ""),
    [report]
  );

  const { justifications, actionableStep } = useMemo(() => {
    if (!report) return { justifications: [], actionableStep: "" };
    return computeMetricInsights(report);
  }, [report]);

  useEffect(() => {
    if (!report || !reportCode) return;
    let active = true;
    const payload = JSON.stringify({
      reportCode,
      metricId: report.id,
      title: report.title,
      value: `${report.value}${report.currency ? ` ${report.currency}` : ""}`,
      achievementRate: report.achievementRate,
      tone: report.tone,
      generatedAt: new Date().toISOString().slice(0, 10),
    });

    QRCode.toDataURL(payload, {
      width: 160,
      margin: 1,
      color: { dark: "#021024", light: "#FFFFFF" },
    })
      .then((url) => {
        if (active) setQrDataUrl(url);
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, [report, reportCode]);

  const handleCopyCode = async () => {
    if (!reportCode) return;
    try {
      await navigator.clipboard.writeText(reportCode);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 2000);
    } catch {
      // Ignore clipboard failure
    }
  };

  const toneStyle = report
    ? TELEMETRY_TONE_STYLES[report.tone]
    : TELEMETRY_TONE_STYLES.green;

  const modalTree = (
    <AnimatePresence>
      {report && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
          role="dialog"
          aria-modal="true"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/80 backdrop-blur-md cursor-pointer print:hidden"
          />

          {/* Centered Modal (~50% width on desktop, smooth spring entrance/exit) */}
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 18 }}
            transition={{ type: "spring", damping: 26, stiffness: 340 }}
            onClick={(e) => e.stopPropagation()}
            className="relative z-10 w-full lg:w-1/2 max-h-[90vh] overflow-y-auto rounded-3xl bg-[#052659] border border-[#5483B3]/40 shadow-2xl text-white print:w-full print:max-h-none print:bg-white print:text-black print:border-none"
          >
            {/* Top Semantic Accent Strip */}
            <div
              className="h-1.5 w-full sticky top-0 z-20"
              style={{ backgroundColor: toneStyle.hex }}
            />

            <div className="p-6 sm:p-7 space-y-5">
              {/* Modal Top Bar: Category, Report Code, Print, Close */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#5483B3]/25 pb-4 print:hidden">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`px-2.5 py-0.5 rounded-lg text-[11px] font-mono font-bold border ${toneStyle.badgeCls}`}
                  >
                    {report.category}
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyCode}
                    dir="ltr"
                    title="نسخ كود التقرير"
                    className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-lg bg-[#021024]/60 hover:bg-[#021024]/90 border border-[#5483B3]/30 text-[11px] font-mono font-bold text-[#C1E8FF] tabular-nums cursor-pointer"
                  >
                    <span>{reportCode}</span>
                    {copiedCode ? (
                      <Check className="h-3 w-3 text-[#10B981]" />
                    ) : (
                      <Copy className="h-3 w-3 text-[#7DA0CA]" />
                    )}
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      if (!report) return;
                      void exportSingleMetricReportPdf({
                        report,
                        reportCode,
                        justifications,
                        actionableStep,
                      });
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-brand-primary text-brand-canvas hover:bg-brand-muted px-3.5 py-1.5 text-xs font-bold transition-colors cursor-pointer"
                  >
                    <Printer className="h-3.5 w-3.5" />
                    <span>طباعة PDF</span>
                  </button>
                  {report && REPORT_MODULE_LINKS[report.id] && (
                    <Link
                      href={REPORT_MODULE_LINKS[report.id].href}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-brand-surface border border-brand-primary/40 hover:bg-brand-primary/20 px-3.5 py-1.5 text-xs font-bold text-brand-ice transition-colors cursor-pointer"
                    >
                      <span>{REPORT_MODULE_LINKS[report.id].label}</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>
                  )}
                  <button
                    type="button"
                    onClick={onClose}
                    className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#021024]/60 border border-[#5483B3]/30 text-[#7DA0CA] hover:text-[#C1E8FF] hover:border-[#5483B3]/60 cursor-pointer"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Header Value + Achievement + Dedicated QR Code */}
              <div className="rounded-2xl bg-[#021024]/60 border border-[#5483B3]/25 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-2 flex-1 min-w-0">
                  <h3 className="text-sm font-bold text-[#C1E8FF] leading-snug">
                    {report.titleAr}
                  </h3>
                  <p className="text-xs text-[#7DA0CA]">{report.title}</p>

                  <div className="flex items-baseline gap-2 pt-1">
                    <span
                      dir="ltr"
                      className={`text-3xl font-black font-mono text-white tabular-nums ${
                        report.isPrivacyBlurred ? "blur-md select-none" : ""
                      }`}
                    >
                      {report.value}
                    </span>
                    {report.currency && (
                      <span
                        dir="ltr"
                        className="text-sm font-mono font-bold"
                        style={{ color: toneStyle.hex }}
                      >
                        {report.currency}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-2 pt-1">
                    <span className="text-[11px] text-[#7DA0CA]">
                      نسبة التحقيق:
                    </span>
                    <span
                      dir="ltr"
                      className={`px-2 py-0.5 rounded-md text-[11px] font-mono font-bold border tabular-nums ${toneStyle.badgeCls}`}
                    >
                      {report.achievementRate}
                    </span>
                  </div>
                </div>

                {/* Dedicated Report QR Code */}
                <div className="flex flex-col items-center shrink-0 gap-1.5 rounded-xl bg-[#021024]/80 border border-[#5483B3]/30 p-2.5">
                  {qrDataUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={qrDataUrl}
                      alt={reportCode}
                      className="h-24 w-24 rounded-lg bg-white p-1"
                    />
                  ) : (
                    <div className="h-24 w-24 rounded-lg bg-[#5483B3]/20 flex items-center justify-center">
                      <QrCode className="h-6 w-6 text-[#7DA0CA]" />
                    </div>
                  )}
                  <span
                    dir="ltr"
                    className="text-[10px] font-mono font-bold text-[#7DA0CA] tabular-nums"
                  >
                    {reportCode}
                  </span>
                </div>
              </div>

              {/* Dynamic Data-Derived Justifications */}
              <div className="rounded-2xl bg-[#021024]/60 border border-[#5483B3]/25 p-4 space-y-2.5">
                <h4 className="text-xs font-bold text-[#C1E8FF] flex items-center gap-1.5">
                  <Sparkles className="h-3.5 w-3.5 text-[#5483B3]" />
                  <span>مبررات الأرقام المستخلصة من البيانات</span>
                </h4>
                <ul className="space-y-1.5 text-xs text-slate-300 leading-relaxed">
                  {justifications.map((line, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span
                        className="mt-1.5 h-1.5 w-1.5 rounded-full shrink-0"
                        style={{ backgroundColor: toneStyle.hex }}
                      />
                      <span>{line}</span>
                    </li>
                  ))}
                </ul>
                {actionableStep && (
                  <div
                    className="mt-2 rounded-xl border px-3 py-2 text-xs font-medium text-white"
                    style={{
                      backgroundColor: `${toneStyle.hex}14`,
                      borderColor: `${toneStyle.hex}40`,
                    }}
                  >
                    <span className="font-bold" style={{ color: toneStyle.hex }}>
                      التوصية التنفيذية لليوم:{" "}
                    </span>
                    <span>{actionableStep}</span>
                  </div>
                )}
              </div>

              {/* Executive Decision Analysis */}
              <div className="rounded-2xl bg-[#021024]/60 border border-[#5483B3]/25 p-4 space-y-1.5">
                <h4 className="text-xs font-bold text-[#7DA0CA] flex items-center gap-1.5">
                  <ShieldAlert className="h-3.5 w-3.5 text-[#5483B3]" />
                  <span>التحليل التنفيذي والأثر التشغيلي</span>
                </h4>
                <p className="text-xs text-slate-200 leading-relaxed">
                  {report.analysis}
                </p>
              </div>

              {/* Segment Breakdown */}
              <div className="space-y-2">
                <h4 className="text-xs font-bold text-[#7DA0CA] uppercase tracking-wider font-mono">
                  DÉCOMPOSITION PAR SEGMENT
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {report.segments.map((seg, idx) => (
                    <div
                      key={idx}
                      className="rounded-xl bg-[#021024]/60 border border-[#5483B3]/25 p-3 space-y-1"
                    >
                      <div className="text-[11px] text-[#7DA0CA] truncate">
                        {seg.nameAr ?? seg.name}
                      </div>
                      <div
                        dir="ltr"
                        className={`text-sm font-bold text-white font-mono tabular-nums ${
                          report.isPrivacyBlurred ? "blur-sm select-none" : ""
                        }`}
                      >
                        {seg.value}
                      </div>
                      <div
                        dir="ltr"
                        className="text-[11px] font-mono font-semibold tabular-nums"
                        style={{ color: toneStyle.hex }}
                      >
                        {seg.badge}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Geographic / Line Breakdown */}
              <div className="space-y-2">
                <h4 className="text-xs font-bold text-[#7DA0CA] uppercase tracking-wider font-mono">
                  RÉPARTITION GÉOGRAPHIQUE / LIGNE
                </h4>
                <div className="rounded-xl bg-[#021024]/60 border border-[#5483B3]/25 divide-y divide-[#5483B3]/20 overflow-hidden">
                  {report.geography.map((geo, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between px-4 py-2.5 text-xs"
                    >
                      <span className="text-slate-300 flex items-center gap-1.5">
                        <ChevronRight className="h-3 w-3 text-[#5483B3]" />
                        {geo.label}
                      </span>
                      <span
                        dir="ltr"
                        className={`font-mono font-bold text-white tabular-nums ${
                          report.isPrivacyBlurred ? "blur-sm select-none" : ""
                        }`}
                      >
                        {geo.amount}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );

  if (!isClient) return null;
  return createPortal(modalTree, document.body);
};
