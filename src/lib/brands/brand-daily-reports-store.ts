import { jsPDF } from "jspdf";
import QRCode from "qrcode";
import {
  BRANDS_UPDATED_EVENT,
  buildBrandSkuPrefix,
  type HoldingBrandRecord,
} from "@/lib/brands/holding-brands-store";

export interface BrandDailyMetrics {
  ordersToday: number;
  confirmedDeliveredToday: number;
  canceledReturnedToday: number;
  codRevenueMAD: number;
  helpedResolvedOrders: number;
}

export interface BrandDailyNotes {
  problemsEncountered: string;
  resolutionAction: string;
  nextDayRecommendations: string;
  coordinationStatus: string;
}

export interface BrandDailyLiveState {
  brandSlug: string;
  activeDate: string; // YYYY-MM-DD
  metrics: BrandDailyMetrics;
  notes: BrandDailyNotes;
  updatedAt: string;
}

export interface BrandDailyArchivedReport {
  id: string;
  brandSlug: string;
  brandName: string;
  brandNameAr: string;
  reportDate: string; // YYYY-MM-DD
  reportCode: string;
  generatedAt: string;
  trigger: "MIDNIGHT_AUTO" | "MANUAL_CLOSE";
  metrics: BrandDailyMetrics;
  averageOrderValueMAD: number;
  notes: BrandDailyNotes;
  suiviLead: string;
  ozonWindow: string;
  targetDeliveryRate: string;
  qrPayload: string;
  qrDataUrl: string;
  pdfDataUrl: string;
  pdfSizeKB: number;
}

const DAILY_LIVE_STORAGE_KEY = "mlahfna_brand_daily_live_v1";
const DAILY_ARCHIVE_STORAGE_KEY = "mlahfna_brand_daily_archive_v1";

export function getTodayLocalDate(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function getSecondsUntilMidnight(): number {
  const now = new Date();
  const midnight = new Date(now);
  midnight.setHours(24, 0, 0, 0);
  return Math.max(0, Math.floor((midnight.getTime() - now.getTime()) / 1000));
}

export function formatCountdownHMS(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const hrs = String(Math.floor(safe / 3600)).padStart(2, "0");
  const mins = String(Math.floor((safe % 3600) / 60)).padStart(2, "0");
  const secs = String(safe % 60).padStart(2, "0");
  return `${hrs}:${mins}:${secs}`;
}

export function createZeroMetrics(): BrandDailyMetrics {
  return {
    ordersToday: 0,
    confirmedDeliveredToday: 0,
    canceledReturnedToday: 0,
    codRevenueMAD: 0,
    helpedResolvedOrders: 0,
  };
}

export function createEmptyDailyNotes(): BrandDailyNotes {
  return {
    problemsEncountered: "",
    resolutionAction: "",
    nextDayRecommendations: "",
    coordinationStatus: "تنسيق مستمر مع موزعي Ozon Express بإشراف وداد بلعيسوي",
  };
}

export function computeAverageOrderValue(metrics: BrandDailyMetrics): number {
  if (metrics.ordersToday <= 0) return 0;
  return Number((metrics.codRevenueMAD / metrics.ordersToday).toFixed(2));
}

function readLiveStateMap(): Record<string, BrandDailyLiveState> {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(DAILY_LIVE_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    return parsed && typeof parsed === "object"
      ? (parsed as Record<string, BrandDailyLiveState>)
      : {};
  } catch {
    return {};
  }
}

function writeLiveStateMap(map: Record<string, BrandDailyLiveState>): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(DAILY_LIVE_STORAGE_KEY, JSON.stringify(map));
    window.dispatchEvent(new CustomEvent(BRANDS_UPDATED_EVENT));
  } catch {
    // Ignore storage quota errors
  }
}

function readArchiveMap(): Record<string, BrandDailyArchivedReport[]> {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(DAILY_ARCHIVE_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    return parsed && typeof parsed === "object"
      ? (parsed as Record<string, BrandDailyArchivedReport[]>)
      : {};
  } catch {
    return {};
  }
}

function writeArchiveMap(map: Record<string, BrandDailyArchivedReport[]>): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(DAILY_ARCHIVE_STORAGE_KEY, JSON.stringify(map));
    window.dispatchEvent(new CustomEvent(BRANDS_UPDATED_EVENT));
  } catch {
    // Ignore storage quota errors
  }
}

export function getBrandDailyLiveState(brandSlug: string): BrandDailyLiveState {
  const key = brandSlug.trim().toLowerCase();
  const map = readLiveStateMap();
  const existing = map[key];
  if (existing) return existing;

  return {
    brandSlug: key,
    activeDate: getTodayLocalDate(),
    metrics: createZeroMetrics(),
    notes: createEmptyDailyNotes(),
    updatedAt: new Date().toISOString(),
  };
}

export function saveBrandDailyLiveState(
  brandSlug: string,
  nextState: BrandDailyLiveState
): BrandDailyLiveState {
  const key = brandSlug.trim().toLowerCase();
  const map = readLiveStateMap();
  const sanitized: BrandDailyLiveState = {
    ...nextState,
    brandSlug: key,
    metrics: {
      ordersToday: Math.max(0, Math.floor(nextState.metrics.ordersToday)),
      confirmedDeliveredToday: Math.max(
        0,
        Math.floor(nextState.metrics.confirmedDeliveredToday)
      ),
      canceledReturnedToday: Math.max(
        0,
        Math.floor(nextState.metrics.canceledReturnedToday)
      ),
      codRevenueMAD: Math.max(0, Number(nextState.metrics.codRevenueMAD)),
      helpedResolvedOrders: Math.max(
        0,
        Math.floor(nextState.metrics.helpedResolvedOrders)
      ),
    },
    updatedAt: new Date().toISOString(),
  };
  writeLiveStateMap({ ...map, [key]: sanitized });
  return sanitized;
}

export function getBrandDailyArchive(
  brandSlug: string
): BrandDailyArchivedReport[] {
  const key = brandSlug.trim().toLowerCase();
  const map = readArchiveMap();
  return Array.isArray(map[key]) ? map[key] : [];
}

/** Deterministic, readable unique report code (e.g. DOU-20261119-01). */
export function buildDailyReportCode(
  brandName: string,
  reportDate: string,
  existingArchive: BrandDailyArchivedReport[]
): string {
  const prefix = buildBrandSkuPrefix(brandName);
  const compactDate = reportDate.replace(/[^0-9]/g, "");
  const sameDayCount = existingArchive.filter(
    (r) => r.reportDate === reportDate
  ).length;
  const seq = String(sameDayCount + 1).padStart(2, "0");
  return `${prefix}-${compactDate}-${seq}`;
}

/** Strip non-ASCII glyphs cleanly for lightweight built-in PDF Helvetica font. */
function toPdfSafeText(input: string, fallback = "-"): string {
  const cleaned = input.replace(/[^\x20-\x7E]/g, " ").replace(/\s+/g, " ").trim();
  return cleaned || fallback;
}

async function generateReportAssets(params: {
  brand: HoldingBrandRecord;
  reportDate: string;
  reportCode: string;
  generatedAt: string;
  trigger: "MIDNIGHT_AUTO" | "MANUAL_CLOSE";
  metrics: BrandDailyMetrics;
  notes: BrandDailyNotes;
}): Promise<{
  qrPayload: string;
  qrDataUrl: string;
  pdfDataUrl: string;
  pdfSizeKB: number;
}> {
  const { brand, reportDate, reportCode, generatedAt, trigger, metrics, notes } =
    params;
  const aov = computeAverageOrderValue(metrics);

  const qrPayload = JSON.stringify({
    reportCode,
    brandSlug: brand.slug,
    brandName: brand.name,
    reportDate,
    generatedAt,
    kpis: {
      ordersToday: metrics.ordersToday,
      confirmedDeliveredToday: metrics.confirmedDeliveredToday,
      canceledReturnedToday: metrics.canceledReturnedToday,
      codRevenueMAD: metrics.codRevenueMAD,
      averageOrderValueMAD: aov,
    },
  });

  const qrDataUrl = await QRCode.toDataURL(qrPayload, {
    width: 180,
    margin: 1,
    color: { dark: "#121418", light: "#FFFFFF" },
  });

  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
    compress: true,
  });

  // Dark executive header bar
  doc.setFillColor(18, 20, 24);
  doc.rect(0, 0, 210, 34, "F");
  doc.setFillColor(239, 68, 68);
  doc.rect(0, 34, 210, 1.5, "F");

  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(15);
  doc.text("MLAHFNA HOLDING OS - DAILY BRAND REPORT", 14, 15);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9.5);
  doc.setTextColor(148, 163, 184);
  const exactStamp = generatedAt.slice(0, 19).replace("T", " ");
  const triggerReason =
    trigger === "MIDNIGHT_AUTO"
      ? "Auto 00:00 Midnight Rollover (Daily Zero Reset)"
      : "Manual Daily Close Snapshot";
  doc.text(
    `Brand: ${toPdfSafeText(brand.name)} (${brand.slug})   |   Date: ${reportDate}   |   Code: ${reportCode}`,
    14,
    24
  );
  doc.text(
    `Exact Timestamp: ${exactStamp} UTC   |   Why: ${triggerReason}`,
    14,
    30
  );

  // KPI Section
  let y = 48;
  doc.setTextColor(18, 20, 24);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11.5);
  doc.text("1. DAILY PERFORMANCE KPIs", 14, y);
  y += 6;

  doc.setDrawColor(226, 232, 240);
  doc.setFillColor(248, 250, 252);
  doc.roundedRect(14, y, 182, 34, 2, 2, "FD");

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9.5);
  doc.setTextColor(71, 85, 105);
  doc.text("Orders Today:", 20, y + 9);
  doc.text("Confirmed / Delivered:", 20, y + 17);
  doc.text("Canceled / Returned:", 20, y + 25);
  doc.text("COD Revenue:", 112, y + 9);
  doc.text("Average Order Value:", 112, y + 17);
  doc.text("Helped / Resolved:", 112, y + 25);

  doc.setFont("helvetica", "bold");
  doc.setTextColor(18, 20, 24);
  doc.text(String(metrics.ordersToday), 68, y + 9);
  doc.text(String(metrics.confirmedDeliveredToday), 68, y + 17);
  doc.text(String(metrics.canceledReturnedToday), 68, y + 25);
  doc.text(`${metrics.codRevenueMAD.toFixed(2)} MAD`, 155, y + 9);
  doc.text(`${aov.toFixed(2)} MAD`, 155, y + 17);
  doc.text(String(metrics.helpedResolvedOrders), 155, y + 25);

  // Visual Benchmark & Order Outcome Bars
  y += 40;
  const deliveryPct =
    metrics.ordersToday > 0
      ? Number(((metrics.confirmedDeliveredToday / metrics.ordersToday) * 100).toFixed(1))
      : 0;
  const deltaVsTarget = Number((deliveryPct - 88.0).toFixed(1));
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9.5);
  doc.setTextColor(18, 20, 24);
  doc.text(
    `DELIVERY RATE vs 88.0% TARGET: ${deliveryPct}%  (Delta: ${
      deltaVsTarget >= 0 ? `+${deltaVsTarget}%` : `${deltaVsTarget}%`
    })`,
    14,
    y
  );
  y += 3.5;
  doc.setFillColor(226, 232, 240);
  doc.roundedRect(14, y, 182, 7, 2, 2, "F");
  if (deliveryPct >= 88) {
    doc.setFillColor(16, 185, 129);
  } else if (deliveryPct >= 70) {
    doc.setFillColor(202, 138, 4);
  } else {
    doc.setFillColor(239, 68, 68);
  }
  doc.roundedRect(
    14,
    y,
    Math.max(4, (Math.min(100, deliveryPct) / 100) * 182),
    7,
    2,
    2,
    "F"
  );

  // Follow-Up & Carrier Coordination
  y += 14;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11.5);
  doc.text("2. FOLLOW-UP & OZON EXPRESS COORDINATION", 14, y);
  y += 6;

  doc.setFillColor(248, 250, 252);
  doc.roundedRect(14, y, 182, 26, 2, 2, "FD");
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9.5);
  doc.setTextColor(51, 65, 85);
  doc.text("Suivi Supervisor: Widad Belaaissoui", 20, y + 8);
  doc.text("Ozon Express SLA: 48h - 72h   |   Target Delivery Rate: >= 88.0%", 20, y + 15);
  doc.text(
    `Coordination Status: ${toPdfSafeText(notes.coordinationStatus, "Active daily coordination")}`,
    20,
    y + 22
  );

  // Daily Notes
  y += 38;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11.5);
  doc.setTextColor(18, 20, 24);
  doc.text("3. DAILY OPERATIONAL NOTES", 14, y);
  y += 6;

  doc.setFillColor(248, 250, 252);
  doc.roundedRect(14, y, 182, 46, 2, 2, "FD");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.setTextColor(71, 85, 105);
  doc.text("Problems Encountered:", 20, y + 8);
  doc.text("Resolution / Action Taken:", 20, y + 22);
  doc.text("Next Day Recommendations:", 20, y + 36);

  doc.setFont("helvetica", "normal");
  doc.setTextColor(18, 20, 24);
  doc.text(
    toPdfSafeText(notes.problemsEncountered, "None reported").slice(0, 88),
    20,
    y + 14
  );
  doc.text(
    toPdfSafeText(notes.resolutionAction, "Standard follow-up completed").slice(0, 88),
    20,
    y + 28
  );
  doc.text(
    toPdfSafeText(notes.nextDayRecommendations, "Maintain >= 88% delivery rate").slice(0, 88),
    20,
    y + 42
  );

  // Embedded Per-Report QR Code
  y += 58;
  doc.setDrawColor(203, 213, 225);
  doc.roundedRect(14, y, 182, 42, 2, 2, "S");
  doc.addImage(qrDataUrl, "PNG", 154, y + 4, 34, 34);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.setTextColor(18, 20, 24);
  doc.text("REPORT VERIFICATION QR CODE", 20, y + 12);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(71, 85, 105);
  doc.text(`Report Code: ${reportCode}`, 20, y + 20);
  doc.text(`Brand: ${toPdfSafeText(brand.name)} (${brand.slug})`, 20, y + 27);
  doc.text(`Date: ${reportDate}`, 20, y + 34);

  // Footer
  doc.setDrawColor(226, 232, 240);
  doc.line(14, 282, 196, 282);
  doc.setFontSize(8);
  doc.setTextColor(100, 116, 139);
  doc.text(
    `Mlahfna Holding OS  |  Report Code: ${reportCode}  |  Confidential`,
    14,
    288
  );

  const pdfDataUrl = doc.output("datauristring");
  const base64Part = pdfDataUrl.split(",")[1] ?? "";
  const byteLength = Math.ceil((base64Part.length * 3) / 4);
  const pdfSizeKB = Math.max(1, Math.round(byteLength / 1024));

  return { qrPayload, qrDataUrl, pdfDataUrl, pdfSizeKB };
}

/**
 * Archive the current day's report as a lightweight PDF with unique reportCode & QR Code,
 * then reset today's counters back to 0.
 */
export async function closeBrandDayAndArchive(
  brand: HoldingBrandRecord,
  trigger: "MIDNIGHT_AUTO" | "MANUAL_CLOSE"
): Promise<BrandDailyArchivedReport | null> {
  const key = brand.slug.trim().toLowerCase();
  const live = getBrandDailyLiveState(key);
  const archiveMap = readArchiveMap();
  const existing = Array.isArray(archiveMap[key]) ? archiveMap[key] : [];

  // Prevent duplicate MIDNIGHT_AUTO entry for the same brand & date
  if (
    trigger === "MIDNIGHT_AUTO" &&
    existing.some(
      (r) => r.reportDate === live.activeDate && r.trigger === "MIDNIGHT_AUTO"
    )
  ) {
    saveBrandDailyLiveState(key, {
      brandSlug: key,
      activeDate: getTodayLocalDate(),
      metrics: createZeroMetrics(),
      notes: createEmptyDailyNotes(),
      updatedAt: new Date().toISOString(),
    });
    return null;
  }

  const reportDate = live.activeDate;
  const reportCode = buildDailyReportCode(brand.name, reportDate, existing);
  const generatedAt = new Date().toISOString();
  const assets = await generateReportAssets({
    brand,
    reportDate,
    reportCode,
    generatedAt,
    trigger,
    metrics: live.metrics,
    notes: live.notes,
  });

  const archived: BrandDailyArchivedReport = {
    id: `rep-${key}-${Date.now()}`,
    brandSlug: key,
    brandName: brand.name,
    brandNameAr: brand.nameAr,
    reportDate,
    reportCode,
    generatedAt,
    trigger,
    metrics: { ...live.metrics },
    averageOrderValueMAD: computeAverageOrderValue(live.metrics),
    notes: { ...live.notes },
    suiviLead: "وداد بلعيسوي",
    ozonWindow: "48h - 72h",
    targetDeliveryRate: "≥ 88.0%",
    ...assets,
  };

  writeArchiveMap({ ...archiveMap, [key]: [archived, ...existing] });

  // Reset counters to 0 for the current/new day
  saveBrandDailyLiveState(key, {
    brandSlug: key,
    activeDate: getTodayLocalDate(),
    metrics: createZeroMetrics(),
    notes: createEmptyDailyNotes(),
    updatedAt: new Date().toISOString(),
  });

  return archived;
}

/**
 * Crash-safe date check: if the stored activeDate is older than today's local date,
 * auto-archive the previous day's report and reset today's counters to 0.
 */
export async function checkAndRunMidnightRollover(
  brand: HoldingBrandRecord
): Promise<BrandDailyArchivedReport | null> {
  const key = brand.slug.trim().toLowerCase();
  const live = getBrandDailyLiveState(key);
  const today = getTodayLocalDate();
  if (live.activeDate !== today) {
    return closeBrandDayAndArchive(brand, "MIDNIGHT_AUTO");
  }
  return null;
}
