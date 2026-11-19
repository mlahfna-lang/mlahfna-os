import { jsPDF } from "jspdf";
import QRCode from "qrcode";
import type { UnifiedMetricReportData } from "@/components/dashboard/DashboardMetricReportModal";
import { computeMetricInsights } from "./metric-insights-engine";

export interface DashboardSummaryPdfMetric {
  id: string;
  label: string;
  value: string;
  achievement: string;
  tone: "red" | "amber" | "green";
}

function toPdfAscii(input: string, fallback = "-"): string {
  const cleaned = input.replace(/[^\x20-\x7E]/g, " ").replace(/\s+/g, " ").trim();
  return cleaned || fallback;
}

/** Strip raw markdown tokens (**, ##, __, `) cleanly from any prose. */
export function stripRawMarkdown(input: string): string {
  return input
    .replace(/\*\*(.*?)\*\*/g, "$1")
    .replace(/__(.*?)__/g, "$1")
    .replace(/^#{1,6}\s+/gm, "")
    .replace(/`([^`]+)`/g, "$1")
    .trim();
}

function getToneRgb(tone: "red" | "amber" | "green"): [number, number, number] {
  if (tone === "red") return [239, 68, 68];
  if (tone === "amber") return [202, 138, 4];
  return [16, 185, 129];
}

function formatExactTimestamp(date: Date): {
  dateStr: string;
  timeStr: string;
  fullStamp: string;
} {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  const hh = String(date.getHours()).padStart(2, "0");
  const mm = String(date.getMinutes()).padStart(2, "0");
  const ss = String(date.getSeconds()).padStart(2, "0");
  const dateStr = `${y}-${m}-${d}`;
  const timeStr = `${hh}:${mm}:${ss}`;
  return { dateStr, timeStr, fullStamp: `${dateStr} ${timeStr}` };
}

function ensureSpace(doc: jsPDF, currentY: number, neededMm: number): number {
  if (currentY + neededMm > 272) {
    doc.addPage();
    return 20;
  }
  return currentY;
}

/**
 * Render crisp RTL Arabic text lines onto an offscreen canvas so jsPDF displays
 * native Arabic glyphs cleanly without font-embedding bloat.
 */
function renderArabicBlockToPng(
  heading: string,
  lines: string[],
  accentHex: string
): { dataUrl: string; heightMm: number } | null {
  if (typeof document === "undefined" || lines.length === 0) return null;

  const widthPx = 1120;
  const paddingX = 30;
  const paddingY = 24;
  const lineHeight = 34;
  const maxTextWidth = widthPx - paddingX * 2 - 22;

  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  ctx.font = "600 20px 'IBM Plex Sans Arabic', 'Segoe UI', Tahoma, sans-serif";

  const wrappedLines: string[] = [];
  for (const raw of lines) {
    const clean = stripRawMarkdown(raw);
    const words = clean.split(/\s+/);
    let current = "";
    for (const word of words) {
      const candidate = current ? `${current} ${word}` : word;
      if (ctx.measureText(candidate).width > maxTextWidth && current) {
        wrappedLines.push(current);
        current = word;
      } else {
        current = candidate;
      }
    }
    if (current) wrappedLines.push(`• ${current}`);
  }

  const heightPx = paddingY * 2 + 44 + wrappedLines.length * lineHeight;
  canvas.width = widthPx;
  canvas.height = heightPx;

  ctx.fillStyle = "#F8FAFC";
  ctx.fillRect(0, 0, widthPx, heightPx);
  ctx.strokeStyle = "#E2E8F0";
  ctx.lineWidth = 2;
  ctx.strokeRect(1, 1, widthPx - 2, heightPx - 2);

  ctx.fillStyle = accentHex;
  ctx.fillRect(widthPx - 8, 0, 8, heightPx);

  ctx.direction = "rtl";
  ctx.textAlign = "right";
  ctx.fillStyle = "#121418";
  ctx.font = "700 22px 'IBM Plex Sans Arabic', 'Segoe UI', Tahoma, sans-serif";
  ctx.fillText(stripRawMarkdown(heading), widthPx - paddingX, paddingY + 22);

  ctx.fillStyle = "#334155";
  ctx.font = "500 19px 'IBM Plex Sans Arabic', 'Segoe UI', Tahoma, sans-serif";
  wrappedLines.forEach((line, idx) => {
    ctx.fillText(
      line,
      widthPx - paddingX,
      paddingY + 60 + idx * lineHeight
    );
  });

  const widthMm = 182;
  const heightMm = Math.round((heightPx / widthPx) * widthMm * 10) / 10;
  return { dataUrl: canvas.toDataURL("image/png"), heightMm };
}

function openOrDownloadPdf(doc: jsPDF, fileName: string): void {
  const blob = doc.output("blob");
  const blobUrl = URL.createObjectURL(blob);
  const opened = window.open(blobUrl, "_blank", "noopener,noreferrer");
  if (!opened) {
    const a = document.createElement("a");
    a.href = blobUrl;
    a.download = fileName;
    a.click();
  }
  window.setTimeout(() => URL.revokeObjectURL(blobUrl), 60_000);
}

/**
 * Generate a crisp 1-2 page A4 Executive Dashboard PDF with exact timestamp & trigger reason,
 * 3-state distribution bar, unique reportCode & embedded QR Code.
 */
export async function exportDashboardSummaryPdf(
  metrics: DashboardSummaryPdfMetric[]
): Promise<string> {
  const now = new Date();
  const { dateStr, timeStr, fullStamp } = formatExactTimestamp(now);
  const reportCode = `MLH-DASH-${dateStr.replace(/-/g, "")}`;

  const qrPayload = JSON.stringify({
    reportCode,
    scope: "EXECUTIVE_DASHBOARD",
    timestamp: fullStamp,
    trigger: "ON_DEMAND_LIVE_SNAPSHOT",
    metricsCount: metrics.length,
  });

  const qrDataUrl = await QRCode.toDataURL(qrPayload, {
    width: 160,
    margin: 1,
    color: { dark: "#121418", light: "#FFFFFF" },
  });

  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
    compress: true,
  });

  // Header
  doc.setFillColor(18, 20, 24);
  doc.rect(0, 0, 210, 38, "F");
  doc.setFillColor(239, 68, 68);
  doc.rect(0, 38, 210, 1.5, "F");

  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.text("MLAHFNA HOLDING OS - EXECUTIVE DASHBOARD REPORT", 14, 14);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9.5);
  doc.setTextColor(148, 163, 184);
  doc.text(`Report Code: ${reportCode}   |   Exact Timestamp: ${fullStamp}`, 14, 23);
  doc.text(
    `Trigger: On-Demand Live Snapshot (Captures intra-day metrics as of ${timeStr})`,
    14,
    30
  );

  doc.addImage(qrDataUrl, "PNG", 174, 5, 28, 28);

  // 3-State Distribution Visual Bar (Larger & Clearer)
  const greenCount = metrics.filter((x) => x.tone === "green").length;
  const amberCount = metrics.filter((x) => x.tone === "amber").length;
  const redCount = metrics.filter((x) => x.tone === "red").length;
  const totalCount = Math.max(1, metrics.length);

  let yPos = 48;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.setTextColor(18, 20, 24);
  doc.text(
    `PORTFOLIO HEALTH DISTRIBUTION (${metrics.length} METRICS):  GREEN ${greenCount}  |  AMBER ${amberCount}  |  RED ${redCount}`,
    14,
    yPos
  );
  yPos += 4;

  const barW = 182;
  const gW = (greenCount / totalCount) * barW;
  const aW = (amberCount / totalCount) * barW;
  const rW = Math.max(0, barW - gW - aW);

  doc.setFillColor(16, 185, 129);
  if (gW > 0) doc.rect(14, yPos, gW, 6.5, "F");
  doc.setFillColor(234, 179, 8);
  if (aW > 0) doc.rect(14 + gW, yPos, aW, 6.5, "F");
  doc.setFillColor(239, 68, 68);
  if (rW > 0) doc.rect(14 + gW + aW, yPos, rW, 6.5, "F");

  yPos += 14;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(18, 20, 24);
  doc.text("FINANCIAL, LOGISTICS & STRATEGIC TELEMETRY SUMMARY", 14, yPos);
  yPos += 6;

  // Table Header
  doc.setFillColor(241, 245, 249);
  doc.rect(14, yPos, 182, 8.5, "F");
  doc.setFontSize(8.5);
  doc.setTextColor(71, 85, 105);
  doc.text("METRIC", 18, yPos + 5.8);
  doc.text("VALUE", 104, yPos + 5.8);
  doc.text("ACHIEVEMENT", 145, yPos + 5.8);
  doc.text("STATUS", 176, yPos + 5.8);
  yPos += 10.5;

  metrics.forEach((item, idx) => {
    yPos = ensureSpace(doc, yPos, 10);

    if (idx % 2 === 0) {
      doc.setFillColor(248, 250, 252);
      doc.rect(14, yPos - 1, 182, 8.5, "F");
    }

    doc.setFont("helvetica", "bold");
    doc.setFontSize(9);
    doc.setTextColor(18, 20, 24);
    doc.text(toPdfAscii(item.label, item.id).slice(0, 42), 18, yPos + 4.8);

    doc.setFont("helvetica", "normal");
    doc.text(toPdfAscii(item.value), 104, yPos + 4.8);
    doc.text(toPdfAscii(item.achievement), 145, yPos + 4.8);

    const [r, g, b] = getToneRgb(item.tone);
    doc.setTextColor(r, g, b);
    doc.text(item.tone.toUpperCase(), 176, yPos + 4.8);

    yPos += 9;
  });

  const totalPages = doc.getNumberOfPages();
  for (let p = 1; p <= totalPages; p += 1) {
    doc.setPage(p);
    doc.setDrawColor(226, 232, 240);
    doc.line(14, 282, 196, 282);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(100, 116, 139);
    doc.text(
      `Mlahfna Holding OS  |  ${reportCode}  |  ${fullStamp}  |  Page ${p} / ${totalPages}`,
      14,
      288
    );
  }

  openOrDownloadPdf(doc, `${reportCode}.pdf`);
  return reportCode;
}

/**
 * Generate a detailed, multi-page-safe A4 PDF for a single Metric Report featuring:
 * - Exact timestamp (YYYY-MM-DD HH:MM:SS) + trigger explanation
 * - Large Target Benchmark Bar + Sparkline Trajectory Chart + Horizontal Breakdown Bars
 * - Full Segment Breakdown Table
 * - Arabic Data-Derived Justifications & Actionable Recommendation
 * - Unique reportCode + Dedicated QR Code
 */
export async function exportSingleMetricReportPdf(params: {
  report: UnifiedMetricReportData;
  reportCode: string;
  justifications?: string[];
  actionableStep?: string;
}): Promise<void> {
  const { report, reportCode } = params;
  const now = new Date();
  const { timeStr, fullStamp } = formatExactTimestamp(now);
  const computed = computeMetricInsights(report, fullStamp);
  const justifications = computed.justifications;
  const actionableStep = computed.actionableStep;

  const qrPayload = JSON.stringify({
    reportCode,
    metricId: report.id,
    title: report.title,
    value: `${report.value}${report.currency ? ` ${report.currency}` : ""}`,
    achievementRate: report.achievementRate,
    tone: report.tone,
    timestamp: fullStamp,
    trigger: "ON_DEMAND_LIVE_INSPECTION",
  });

  const qrDataUrl = await QRCode.toDataURL(qrPayload, {
    width: 160,
    margin: 1,
    color: { dark: "#121418", light: "#FFFFFF" },
  });

  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
    compress: true,
  });

  const [tr, tg, tb] = getToneRgb(report.tone);
  const accentHex =
    report.tone === "red"
      ? "#EF4444"
      : report.tone === "amber"
      ? "#EAB308"
      : "#10B981";

  // Header
  doc.setFillColor(18, 20, 24);
  doc.rect(0, 0, 210, 40, "F");
  doc.setFillColor(tr, tg, tb);
  doc.rect(0, 40, 210, 1.5, "F");

  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.text("MLAHFNA HOLDING OS - METRIC REPORT", 14, 14);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9.5);
  doc.setTextColor(148, 163, 184);
  doc.text(
    `Code: ${reportCode}   |   Category: ${report.category}   |   Status: ${report.tone.toUpperCase()}`,
    14,
    22
  );
  doc.text(
    `Metric: ${toPdfAscii(report.title, report.id)}   |   Value: ${toPdfAscii(report.value)} ${toPdfAscii(report.currency ?? "", "")}`,
    14,
    28
  );
  doc.text(
    `Exact Timestamp: ${fullStamp}   |   Trigger: On-Demand Live Inspection (${timeStr})`,
    14,
    34
  );

  doc.addImage(qrDataUrl, "PNG", 174, 6, 28, 28);

  // 1. Large Target Benchmark Comparison Bar
  let y = 50;
  const clampedPct = Math.max(0, Math.min(report.goalPercent, 100));
  const deltaVsTarget = Number((report.goalPercent - 100).toFixed(1));

  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(18, 20, 24);
  doc.text(
    `1. TARGET BENCHMARK: ${report.achievementRate}  (Delta vs 100%: ${
      deltaVsTarget >= 0 ? `+${deltaVsTarget}%` : `${deltaVsTarget}%`
    })`,
    14,
    y
  );
  y += 5;

  doc.setFillColor(226, 232, 240);
  doc.roundedRect(14, y, 182, 8.5, 2.5, 2.5, "F");
  doc.setFillColor(tr, tg, tb);
  doc.roundedRect(14, y, Math.max(6, (clampedPct / 100) * 182), 8.5, 2.5, 2.5, "F");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(8);
  doc.setTextColor(255, 255, 255);
  doc.text(`${report.achievementRate}`, 18, y + 5.7);

  y += 12;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(100, 116, 139);
  doc.text("0%", 14, y);
  doc.text("50%", 103, y);
  doc.text("100% Target", 180, y);
  y += 9;

  // 2. Large Sparkline Trajectory Chart (if sparkline points exist)
  if (report.sparkline && report.sparkline.length >= 2) {
    y = ensureSpace(doc, y, 48);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.setTextColor(18, 20, 24);
    doc.text("2. HISTORICAL TRAJECTORY & TREND CURVE", 14, y);
    y += 5;

    const chartX = 14;
    const chartY = y;
    const chartW = 182;
    const chartH = 30;
    doc.setFillColor(248, 250, 252);
    doc.setDrawColor(226, 232, 240);
    doc.roundedRect(chartX, chartY, chartW, chartH, 2, 2, "FD");

    const vals = report.sparkline.map((p) => p.value);
    const minV = Math.min(...vals);
    const maxV = Math.max(...vals);
    const span = maxV - minV || 1;
    const padX = 10;
    const padY = 6;
    const innerW = chartW - padX * 2;
    const innerH = chartH - padY * 2 - 4;

    const pts = report.sparkline.map((p, i) => ({
      x: chartX + padX + (i / (report.sparkline!.length - 1)) * innerW,
      y: chartY + padY + innerH - ((p.value - minV) / span) * innerH,
      label: toPdfAscii(p.period),
      val: p.value,
    }));

    doc.setDrawColor(tr, tg, tb);
    doc.setLineWidth(0.9);
    for (let i = 0; i < pts.length - 1; i += 1) {
      doc.line(pts[i].x, pts[i].y, pts[i + 1].x, pts[i + 1].y);
    }

    pts.forEach((pt) => {
      doc.setFillColor(tr, tg, tb);
      doc.circle(pt.x, pt.y, 1.4, "F");
      doc.setFont("helvetica", "normal");
      doc.setFontSize(7.5);
      doc.setTextColor(100, 116, 139);
      doc.text(pt.label, pt.x - 3, chartY + chartH - 2);
    });

    y += chartH + 10;
  }

  // 3. Larger Horizontal Comparison Bars (Top vs Lagging)
  if (report.geography.length > 0) {
    y = ensureSpace(doc, y, 16 + report.geography.length * 10);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.setTextColor(18, 20, 24);
    doc.text("3. BREAKDOWN COMPARISON (TOP vs LAGGING)", 14, y);
    y += 7;

    const maxVal = Math.max(
      1,
      ...report.geography.map((g) => g.numericAmount ?? 0)
    );

    report.geography.forEach((geo, idx) => {
      y = ensureSpace(doc, y, 11);
      const val = geo.numericAmount ?? 0;
      const ratio = Math.max(0.06, Math.min(1, val / maxVal));
      const isTop = idx === 0;
      const isLagging =
        report.geography.length > 1 && idx === report.geography.length - 1;

      doc.setFont("helvetica", isTop ? "bold" : "normal");
      doc.setFontSize(9);
      doc.setTextColor(51, 65, 85);
      doc.text(
        `${toPdfAscii(geo.label, `Item ${idx + 1}`).slice(0, 26)}${
          isTop ? " [TOP]" : isLagging ? " [LAG]" : ""
        }`,
        14,
        y + 4.8
      );

      doc.setFillColor(241, 245, 249);
      doc.roundedRect(72, y, 86, 6.5, 2, 2, "F");
      if (isLagging) {
        doc.setFillColor(239, 68, 68);
      } else if (isTop) {
        doc.setFillColor(16, 185, 129);
      } else {
        doc.setFillColor(tr, tg, tb);
      }
      doc.roundedRect(72, y, ratio * 86, 6.5, 2, 2, "F");

      doc.setFont("helvetica", "bold");
      doc.setTextColor(18, 20, 24);
      doc.text(toPdfAscii(geo.amount), 162, y + 4.8);
      y += 10;
    });
    y += 4;
  }

  // 4. Segment Breakdown Table
  if (report.segments.length > 0) {
    y = ensureSpace(doc, y, 18 + report.segments.length * 8);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.setTextColor(18, 20, 24);
    doc.text("4. SEGMENT PERFORMANCE DETAILS", 14, y);
    y += 5;

    doc.setFillColor(241, 245, 249);
    doc.rect(14, y, 182, 7.5, "F");
    doc.setFontSize(8.5);
    doc.setTextColor(71, 85, 105);
    doc.text("SEGMENT", 18, y + 5.2);
    doc.text("VALUE", 118, y + 5.2);
    doc.text("DELTA / SHARE", 160, y + 5.2);
    y += 9.5;

    report.segments.forEach((seg) => {
      y = ensureSpace(doc, y, 8);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(9);
      doc.setTextColor(18, 20, 24);
      doc.text(toPdfAscii(seg.name).slice(0, 44), 18, y + 4.5);
      doc.setFont("helvetica", "bold");
      doc.text(toPdfAscii(seg.value), 118, y + 4.5);
      doc.setTextColor(tr, tg, tb);
      doc.text(toPdfAscii(seg.badge), 160, y + 4.5);
      y += 7.5;
    });
    y += 4;
  }

  // 5. Arabic Timestamp Context + Data-Derived Justifications + Actionable Next Step
  const timestampWhyLine = `توقيت التوليد (${fullStamp}): تقرير فوري مباشر (Live Snapshot) يلتقط الأرقام الفعلية المسجلة حتى الساعة ${timeStr} لدعم القرار السريع.`;
  const combinedLines = [
    timestampWhyLine,
    ...justifications,
    ...(actionableStep ? [`التوصية التنفيذية لليوم: ${actionableStep}`] : []),
  ];

  const arabicBlock = renderArabicBlockToPng(
    "التبرير المالي المستخلص من البيانات والتوصية التنفيذية",
    combinedLines,
    accentHex
  );

  if (arabicBlock) {
    y = ensureSpace(doc, y, arabicBlock.heightMm + 6);
    doc.addImage(
      arabicBlock.dataUrl,
      "PNG",
      14,
      y,
      182,
      arabicBlock.heightMm
    );
  }

  const totalPages = doc.getNumberOfPages();
  for (let p = 1; p <= totalPages; p += 1) {
    doc.setPage(p);
    doc.setDrawColor(226, 232, 240);
    doc.line(14, 282, 196, 282);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(100, 116, 139);
    doc.text(
      `Mlahfna Holding OS  |  Report Code: ${reportCode}  |  ${fullStamp}  |  Page ${p} / ${totalPages}`,
      14,
      288
    );
  }

  openOrDownloadPdf(doc, `${reportCode}.pdf`);
}
