"use client";

import React, { useEffect, useMemo, useState } from "react";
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
} from "lucide-react";
import {
  TELEMETRY_TONE_STYLES,
  type TelemetrySemanticTone,
  type TelemetrySparkPoint,
} from "./DashboardTelemetryCard";
import { exportSingleMetricReportPdf } from "@/lib/dashboard/dashboard-pdf-export";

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

const TONE_EXPLANATION_AR: Record<
  TelemetrySemanticTone,
  { badgeLabel: string; summary: string }
> = {
  red: {
    badgeLabel: "أحمر • تكلفة / التزام",
    summary:
      "يصنف هذا المؤشر ضمن التكاليف أو المرتجعات أو الالتزامات التي تستوجب المراقبة والتقليص لحماية الهامش.",
  },
  amber: {
    badgeLabel: "ليموني • متوسط / قيد المتابعة",
    summary:
      "يقع هذا المؤشر في النطاق المتوسط أو قيد التنفيذ، مع إمكانية رفعه نحو المنطقة الخضراء بتحسين التنسيق.",
  },
  green: {
    badgeLabel: "أخضر • أداء إيجابي / ربحي",
    summary:
      "يعكس هذا المؤشر أداءً صحياً وإيجابياً متوافقاً مع مستهدفات الربحية والسيولة للمجموعة.",
  },
};

function buildReportCode(id: string): string {
  const clean = id.replace(/[^a-zA-Z0-9]/g, "").toUpperCase().slice(0, 8);
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `MLH-${clean}-${y}${m}${d}`;
}

export const DashboardMetricReportModal: React.FC<{
  report: UnifiedMetricReportData | null;
  onClose: () => void;
}> = ({ report, onClose }) => {
  const [qrDataUrl, setQrDataUrl] = useState<string>("");
  const [copiedCode, setCopiedCode] = useState(false);

  const reportCode = useMemo(
    () => (report ? buildReportCode(report.id) : ""),
    [report]
  );

  // Derive actual data-driven justifications from the selected metric's real data
  const justifications = useMemo(() => {
    if (!report) return [];
    const items: string[] = [];

    // 1. Semantic status + achievement justification
    const toneInfo = TONE_EXPLANATION_AR[report.tone];
    items.push(
      `${toneInfo.badgeLabel}: قيمة المؤشر الحالية ${report.value}${
        report.currency ? ` ${report.currency}` : ""
      } بمعدل تحقق ${report.achievementRate}. ${toneInfo.summary}`
    );

    // 2. Top segment driver derived from segments array
    if (report.segments.length > 0) {
      const topSeg = report.segments[0];
      items.push(
        `المحرك الرئيسي للأرقام: "${topSeg.nameAr ?? topSeg.name}" بقيمة ${topSeg.value} (${topSeg.badge}).`
      );
    }

    // 3. Geographic / line concentration derived from geography array
    if (report.geography.length > 0) {
      const numericList = report.geography.map((g) => g.numericAmount ?? 0);
      const total = numericList.reduce((acc, n) => acc + n, 0);
      const topGeo = report.geography[0];
      const topNum = topGeo.numericAmount ?? 0;
      const sharePct =
        total > 0 ? `${((topNum / total) * 100).toFixed(1)}%` : null;
      items.push(
        sharePct
          ? `التركيز الجغرافي الأعلى في "${topGeo.label}" بحصة ${sharePct} (${topGeo.amount}).`
          : `أعلى مساهمة مسجلة في "${topGeo.label}" بقيمة ${topGeo.amount}.`
      );
    }

    // 4. Sparkline trajectory delta derived from sparkline points
    if (report.sparkline && report.sparkline.length >= 2) {
      const first = report.sparkline[0];
      const last = report.sparkline[report.sparkline.length - 1];
      const delta = Number((last.value - first.value).toFixed(2));
      const pct =
        first.value !== 0
          ? `${(((last.value - first.value) / Math.abs(first.value)) * 100).toFixed(1)}%`
          : "0%";
      items.push(
        `المسار الزمني (${first.period} ➔ ${last.period}): تغيّر من ${first.value.toLocaleString()} إلى ${last.value.toLocaleString()} (${
          delta >= 0 ? `+${pct}` : pct
        }).`
      );
    }

    return items;
  }, [report]);

  const actionableStep = useMemo(() => {
    if (!report) return "";
    const lagGeo =
      report.geography.length > 1
        ? report.geography[report.geography.length - 1]
        : null;
    if (report.tone === "red") {
      return lagGeo
        ? `مراجعة فورية لبند "${report.titleAr}" ومعالجة النقطة المتأخرة "${lagGeo.label}" (${lagGeo.amount}) لخفض التكاليف والهدر اليوم.`
        : `مراجعة فورية لبند "${report.titleAr}" وتقليص الالتزامات والتكاليف المرتبطة به اليوم.`;
    }
    if (report.tone === "amber") {
      return lagGeo
        ? `رفع التنسيق اليومي على "${lagGeo.label}" (${lagGeo.amount}) لدفع معدل التحقيق من ${report.achievementRate} نحو المنطقة الخضراء.`
        : `تعزيز المتابعة التشغيلية لرفع معدل التحقيق من ${report.achievementRate} إلى ما فوق 90%.`;
    }
    return `الحفاظ على وتيرة الأداء الحالية لـ "${report.titleAr}" (${report.achievementRate}) وتثبيت المعيار التشغيلي عبر جميع الفروع.`;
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
      color: { dark: "#121418", light: "#FFFFFF" },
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

  return (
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
            className="relative z-10 w-full lg:w-1/2 max-h-[90vh] overflow-y-auto rounded-3xl bg-[#121418] border border-white/15 shadow-2xl text-white print:w-full print:max-h-none print:bg-white print:text-black print:border-none"
          >
            {/* Top Semantic Accent Strip */}
            <div
              className="h-1.5 w-full sticky top-0 z-20"
              style={{ backgroundColor: toneStyle.hex }}
            />

            <div className="p-6 sm:p-7 space-y-5">
              {/* Modal Top Bar: Category, Report Code, Print, Close */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4 print:hidden">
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
                    className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-lg bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 text-[11px] font-mono font-bold text-white tabular-nums cursor-pointer"
                  >
                    <span>{reportCode}</span>
                    {copiedCode ? (
                      <Check className="h-3 w-3 text-emerald-400" />
                    ) : (
                      <Copy className="h-3 w-3 text-[#94A3B8]" />
                    )}
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      if (!report) return;
                      void exportSingleMetricReportPdf({
                        report,
                        reportCode,
                        justifications,
                        actionableStep,
                      });
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#EF4444] hover:bg-[#DC2626] px-3.5 py-1.5 text-xs font-bold text-white cursor-pointer"
                  >
                    <Printer className="h-3.5 w-3.5" />
                    <span>طباعة PDF</span>
                  </button>
                  <button
                    type="button"
                    onClick={onClose}
                    className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/[0.04] border border-white/10 text-[#94A3B8] hover:text-white hover:border-[#EF4444]/60 cursor-pointer"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Header Value + Achievement + Dedicated QR Code */}
              <div className="rounded-2xl bg-white/[0.02] border border-white/10 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-2 flex-1 min-w-0">
                  <h3 className="text-sm font-bold text-white leading-snug">
                    {report.titleAr}
                  </h3>
                  <p className="text-xs text-[#94A3B8]">{report.title}</p>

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
                    <span className="text-[11px] text-[#94A3B8]">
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
                <div className="flex flex-col items-center shrink-0 gap-1.5 rounded-xl bg-white/[0.03] border border-white/10 p-2.5">
                  {qrDataUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={qrDataUrl}
                      alt={reportCode}
                      className="h-24 w-24 rounded-lg bg-white p-1"
                    />
                  ) : (
                    <div className="h-24 w-24 rounded-lg bg-white/10 flex items-center justify-center">
                      <QrCode className="h-6 w-6 text-[#94A3B8]" />
                    </div>
                  )}
                  <span
                    dir="ltr"
                    className="text-[10px] font-mono font-bold text-[#94A3B8] tabular-nums"
                  >
                    {reportCode}
                  </span>
                </div>
              </div>

              {/* Dynamic Data-Derived Justifications */}
              <div className="rounded-2xl bg-white/[0.02] border border-white/10 p-4 space-y-2.5">
                <h4 className="text-xs font-bold text-white flex items-center gap-1.5">
                  <Sparkles className="h-3.5 w-3.5 text-[#EF4444]" />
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
              <div className="rounded-2xl bg-white/[0.02] border border-white/10 p-4 space-y-1.5">
                <h4 className="text-xs font-bold text-[#94A3B8] flex items-center gap-1.5">
                  <ShieldAlert className="h-3.5 w-3.5 text-[#EF4444]" />
                  <span>التحليل التنفيذي والأثر التشغيلي</span>
                </h4>
                <p className="text-xs text-slate-200 leading-relaxed">
                  {report.analysis}
                </p>
              </div>

              {/* Segment Breakdown */}
              <div className="space-y-2">
                <h4 className="text-xs font-bold text-[#94A3B8] uppercase tracking-wider font-mono">
                  DÉCOMPOSITION PAR SEGMENT
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {report.segments.map((seg, idx) => (
                    <div
                      key={idx}
                      className="rounded-xl bg-white/[0.02] border border-white/10 p-3 space-y-1"
                    >
                      <div className="text-[11px] text-[#94A3B8] truncate">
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
                <h4 className="text-xs font-bold text-[#94A3B8] uppercase tracking-wider font-mono">
                  RÉPARTITION GÉOGRAPHIQUE / LIGNE
                </h4>
                <div className="rounded-xl bg-white/[0.02] border border-white/10 divide-y divide-white/10 overflow-hidden">
                  {report.geography.map((geo, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between px-4 py-2.5 text-xs"
                    >
                      <span className="text-slate-300 flex items-center gap-1.5">
                        <ChevronRight className="h-3 w-3 text-[#EF4444]" />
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
};
