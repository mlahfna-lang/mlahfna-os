import { jsPDF } from "jspdf";
import QRCode from "qrcode";
import type { UnifiedMetricReportData } from "@/components/dashboard/DashboardMetricReportModal";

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
  const paddingX = 28;
  const paddingY = 22;
  const lineHeight = 32;
  const maxTextWidth = widthPx - paddingX * 2 - 18;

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

  const heightPx = paddingY * 2 + 38 + wrappedLines.length * lineHeight;
  canvas.width = widthPx;
  canvas.height = heightPx;

  // Card background
  ctx.fillStyle = "#F8FAFC";
  ctx.fillRect(0, 0, widthPx, heightPx);
  ctx.strokeStyle = "#E2E8F0";
  ctx.lineWidth = 2;
  ctx.strokeRect(1, 1, widthPx - 2, heightPx - 2);

  // Right RTL accent strip
  ctx.fillStyle = accentHex;
  ctx.fillRect(widthPx - 8, 0, 8, heightPx);

  // Heading
  ctx.direction = "rtl";
  ctx.textAlign = "right";
  ctx.fillStyle = "#121418";
  ctx.font = "700 22px 'IBM Plex Sans Arabic', 'Segoe UI', Tahoma, sans-serif";
  ctx.fillText(stripRawMarkdown(heading), widthPx - paddingX, paddingY + 20);

  // Body lines
  ctx.fillStyle = "#334155";
  ctx.font = "500 19px 'IBM Plex Sans Arabic', 'Segoe UI', Tahoma, sans-serif";
  wrappedLines.forEach((line, idx) => {
    ctx.fillText(
      line,
      widthPx - paddingX,
      paddingY + 56 + idx * lineHeight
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
 * Generate a crisp, compact 1-2 page A4 Executive Dashboard PDF with 3-state distribution bar,
 * unique reportCode & embedded QR Code.
 */
export async function exportDashboardSummaryPdf(
  metrics: DashboardSummaryPdfMetric[]
): Promise<string> {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  const dateStr = `${y}-${m}-${d}`;
  const reportCode = `MLH-DASH-${y}${m}${d}`;
  const generatedAt = now.toISOString().slice(0, 19).replace("T", " ");

  const qrPayload = JSON.stringify({
    reportCode,
    scope: "EXECUTIVE_DASHBOARD",
    date: dateStr,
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
  doc.rect(0, 0, 210, 34, "F");
  doc.setFillColor(239, 68, 68);
  doc.rect(0, 34, 210, 1.5, "F");

  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.text("MLAHFNA HOLDING OS - EXECUTIVE DASHBOARD REPORT", 14, 15);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9.5);
  doc.setTextColor(148, 163, 184);
  doc.text(
    `Report Code: ${reportCode}   |   Date: ${dateStr}   |   Generated: ${generatedAt} UTC`,
    14,
    25
  );

  doc.addImage(qrDataUrl, "PNG", 174, 4, 26, 26);

  // 3-State Distribution Visual Bar
  const greenCount = metrics.filter((x) => x.tone === "green").length;
  const amberCount = metrics.filter((x) => x.tone === "amber").length;
  const redCount = metrics.filter((x) => x.tone === "red").length;
  const totalCount = Math.max(1, metrics.length);

  let yPos = 43;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9.5);
  doc.setTextColor(18, 20, 24);
  doc.text(
    `PORTFOLIO HEALTH DISTRIBUTION (${metrics.length} METRICS):  GREEN ${greenCount}  |  AMBER ${amberCount}  |  RED ${redCount}`,
    14,
    yPos
  );
  yPos += 3;

  const barW = 182;
  const gW = (greenCount / totalCount) * barW;
  const aW = (amberCount / totalCount) * barW;
  const rW = Math.max(0, barW - gW - aW);

  doc.setFillColor(16, 185, 129);
  if (gW > 0) doc.rect(14, yPos, gW, 4, "F");
  doc.setFillColor(234, 179, 8);
  if (aW > 0) doc.rect(14 + gW, yPos, aW, 4, "F");
  doc.setFillColor(239, 68, 68);
  if (rW > 0) doc.rect(14 + gW + aW, yPos, rW, 4, "F");

  yPos += 12;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(18, 20, 24);
  doc.text("FINANCIAL, LOGISTICS & STRATEGIC TELEMETRY SUMMARY", 14, yPos);
  yPos += 6;

  // Table Header
  doc.setFillColor(241, 245, 249);
  doc.rect(14, yPos, 182, 8, "F");
  doc.setFontSize(8.5);
  doc.setTextColor(71, 85, 105);
  doc.text("METRIC", 18, yPos + 5.5);
  doc.text("VALUE", 104, yPos + 5.5);
  doc.text("ACHIEVEMENT", 145, yPos + 5.5);
  doc.text("STATUS", 176, yPos + 5.5);
  yPos += 10;

  metrics.forEach((item, idx) => {
    if (yPos > 270) {
      doc.addPage();
      yPos = 20;
    }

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
      `Mlahfna Holding OS  |  ${reportCode}  |  Page ${p} / ${totalPages}`,
      14,
      288
    );
  }

  openOrDownloadPdf(doc, `${reportCode}.pdf`);
  return reportCode;
}

/**
 * Generate a rich 1-page A4 PDF for a single drilled-down KPI / Financial report
 * with Target Benchmark Bar, Horizontal Breakdown Bars, Arabic Justifications, reportCode, and QR Code.
 */
export async function exportSingleMetricReportPdf(params: {
  report: UnifiedMetricReportData;
  reportCode: string;
  justifications: string[];
  actionableStep?: string;
}): Promise<void> {
  const { report, reportCode, justifications, actionableStep } = params;
  const qrPayload = JSON.stringify({
    reportCode,
    metricId: report.id,
    title: report.title,
    value: `${report.value}${report.currency ? ` ${report.currency}` : ""}`,
    achievementRate: report.achievementRate,
    tone: report.tone,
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
  doc.rect(0, 0, 210, 36, "F");
  doc.setFillColor(tr, tg, tb);
  doc.rect(0, 36, 210, 1.5, "F");

  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(13.5);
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
    29
  );

  doc.addImage(qrDataUrl, "PNG", 174, 5, 26, 26);

  // 1. Target Benchmark Comparison Bar
  let y = 46;
  const clampedPct = Math.max(0, Math.min(report.goalPercent, 100));
  const deltaVsTarget = Number((report.goalPercent - 100).toFixed(1));
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10.5);
  doc.setTextColor(18, 20, 24);
  doc.text(
    `1. TARGET BENCHMARK: ${report.achievementRate}  (Delta vs 100%: ${
      deltaVsTarget >= 0 ? `+${deltaVsTarget}%` : `${deltaVsTarget}%`
    })`,
    14,
    y
  );
  y += 4;

  doc.setFillColor(226, 232, 240);
  doc.roundedRect(14, y, 182, 5.5, 2, 2, "F");
  doc.setFillColor(tr, tg, tb);
  doc.roundedRect(14, y, Math.max(4, (clampedPct / 100) * 182), 5.5, 2, 2, "F");
  y += 12;

  // 2. Horizontal Comparison Bars for Geographic / Segment Breakdown
  if (report.geography.length > 0) {
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10.5);
    doc.setTextColor(18, 20, 24);
    doc.text("2. HORIZONTAL BREAKDOWN COMPARISON (TOP vs LAGGING)", 14, y);
    y += 6;

    const maxVal = Math.max(
      1,
      ...report.geography.map((g) => g.numericAmount ?? 0)
    );

    report.geography.slice(0, 5).forEach((geo, idx) => {
      const val = geo.numericAmount ?? 0;
      const ratio = Math.max(0.06, Math.min(1, val / maxVal));
      const isTop = idx === 0;
      const isLagging =
        report.geography.length > 1 && idx === report.geography.length - 1;

      doc.setFont("helvetica", isTop ? "bold" : "normal");
      doc.setFontSize(8.5);
      doc.setTextColor(51, 65, 85);
      doc.text(
        `${toPdfAscii(geo.label, `Item ${idx + 1}`).slice(0, 26)}${
          isTop ? " [TOP]" : isLagging ? " [LAG]" : ""
        }`,
        14,
        y + 3.5
      );

      doc.setFillColor(241, 245, 249);
      doc.roundedRect(74, y, 86, 4.5, 1.5, 1.5, "F");
      if (isLagging) {
        doc.setFillColor(239, 68, 68);
      } else if (isTop) {
        doc.setFillColor(16, 185, 129);
      } else {
        doc.setFillColor(tr, tg, tb);
      }
      doc.roundedRect(74, y, ratio * 86, 4.5, 1.5, 1.5, "F");

      doc.setFont("helvetica", "bold");
      doc.setTextColor(18, 20, 24);
      doc.text(toPdfAscii(geo.amount), 164, y + 3.5);
      y += 7.5;
    });
    y += 4;
  }

  // 3. Arabic Data-Derived Justifications & Actionable Next Step (rendered crisp via Canvas)
  const combinedLines = actionableStep
    ? [...justifications, `التوصية التنفيذية لليوم: ${actionableStep}`]
    : justifications;

  const arabicBlock = renderArabicBlockToPng(
    "مبررات الأرقام المستخلصة من البيانات والتوصية التنفيذية",
    combinedLines,
    accentHex
  );

  if (arabicBlock) {
    if (y + arabicBlock.heightMm > 276) {
      doc.addPage();
      y = 18;
    }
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
      `Mlahfna Holding OS  |  Report Code: ${reportCode}  |  Page ${p} / ${totalPages}`,
      14,
      288
    );
  }

  openOrDownloadPdf(doc, `${reportCode}.pdf`);
}
