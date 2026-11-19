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
 * Generate a crisp, compact 1-2 page A4 Executive Dashboard PDF with unique reportCode & QR Code.
 * Avoids browser print-preview hangs caused by heavy DOM blurs, maps, and animations.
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

  let yPos = 46;
  doc.setTextColor(18, 20, 24);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.text("FINANCIAL, LOGISTICS & STRATEGIC TELEMETRY SUMMARY", 14, yPos);
  yPos += 7;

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

    if (item.tone === "red") {
      doc.setTextColor(239, 68, 68);
      doc.text("RED", 176, yPos + 4.8);
    } else if (item.tone === "amber") {
      doc.setTextColor(202, 138, 4);
      doc.text("AMBER", 176, yPos + 4.8);
    } else {
      doc.setTextColor(16, 185, 129);
      doc.text("GREEN", 176, yPos + 4.8);
    }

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
 * Generate a crisp 1-page A4 PDF for a single drilled-down KPI / Financial report
 * with unique reportCode, QR Code, data-derived justifications, and breakdowns.
 */
export async function exportSingleMetricReportPdf(params: {
  report: UnifiedMetricReportData;
  reportCode: string;
  justifications: string[];
}): Promise<void> {
  const { report, reportCode, justifications } = params;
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

  // Header
  doc.setFillColor(18, 20, 24);
  doc.rect(0, 0, 210, 36, "F");
  doc.setFillColor(239, 68, 68);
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

  let y = 48;
  doc.setTextColor(18, 20, 24);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.text("1. DATA-DERIVED JUSTIFICATIONS & ANALYSIS", 14, y);
  y += 6;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9.5);
  doc.setTextColor(51, 65, 85);
  justifications.forEach((line) => {
    const safeLine = toPdfAscii(line, "-");
    const wrapped = doc.splitTextToSize(`- ${safeLine}`, 176) as string[];
    doc.text(wrapped, 16, y);
    y += wrapped.length * 5;
  });

  y += 4;
  const analysisWrapped = doc.splitTextToSize(
    toPdfAscii(report.analysis, "-"),
    176
  ) as string[];
  doc.text(analysisWrapped, 16, y);
  y += analysisWrapped.length * 5 + 6;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(18, 20, 24);
  doc.text("2. SEGMENT & GEOGRAPHIC BREAKDOWN", 14, y);
  y += 6;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9.5);
  report.segments.forEach((seg) => {
    doc.text(
      `• ${toPdfAscii(seg.name)}: ${toPdfAscii(seg.value)} (${toPdfAscii(seg.badge)})`,
      16,
      y
    );
    y += 6;
  });

  y += 2;
  report.geography.forEach((geo) => {
    doc.text(`• ${toPdfAscii(geo.label)}: ${toPdfAscii(geo.amount)}`, 16, y);
    y += 6;
  });

  doc.setDrawColor(226, 232, 240);
  doc.line(14, 282, 196, 282);
  doc.setFontSize(8);
  doc.setTextColor(100, 116, 139);
  doc.text(`Mlahfna Holding OS  |  Report Code: ${reportCode}`, 14, 288);

  openOrDownloadPdf(doc, `${reportCode}.pdf`);
}
