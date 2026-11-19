"use client";

import React, { useState, useEffect, useMemo } from "react";
import {
  CalendarClock,
  CheckCircle2,
  Download,
  Eye,
  FileText,
  QrCode,
  Search,
  ShieldCheck,
  TrendingDown,
  TrendingUp,
  X,
  Plus,
  Minus,
} from "lucide-react";
import {
  BRANDS_UPDATED_EVENT,
  type HoldingBrandRecord,
} from "@/lib/brands/holding-brands-store";
import {
  buildDailyReportCode,
  checkAndRunMidnightRollover,
  closeBrandDayAndArchive,
  computeAverageOrderValue,
  formatCountdownHMS,
  getBrandDailyArchive,
  getBrandDailyLiveState,
  getSecondsUntilMidnight,
  saveBrandDailyLiveState,
  type BrandDailyArchivedReport,
  type BrandDailyLiveState,
  type BrandDailyMetrics,
  type BrandDailyNotes,
} from "@/lib/brands/brand-daily-reports-store";

const inputCls =
  "w-full rounded-xl bg-white/[0.02] border border-white/10 px-3 py-2 text-xs text-white placeholder:text-slate-500 focus:border-[#EF4444] focus:outline-none transition-colors";

function DeltaBadge({
  current,
  previous,
  unit = "",
}: {
  current: number;
  previous?: number;
  unit?: string;
}) {
  if (previous === undefined) {
    return (
      <span className="text-[10px] font-mono text-[#94A3B8] tabular-nums">
        لا يوجد تقرير سابق
      </span>
    );
  }
  const diff = Number((current - previous).toFixed(2));
  if (diff === 0) {
    return (
      <span dir="ltr" className="text-[10px] font-mono text-[#94A3B8] tabular-nums">
        = 0{unit} vs أمس
      </span>
    );
  }
  const positive = diff > 0;
  return (
    <span
      dir="ltr"
      className={`inline-flex items-center gap-1 text-[10px] font-mono font-semibold tabular-nums ${
        positive ? "text-emerald-400" : "text-[#EF4444]"
      }`}
    >
      {positive ? (
        <TrendingUp className="h-3 w-3" />
      ) : (
        <TrendingDown className="h-3 w-3" />
      )}
      <span>
        {positive ? `+${diff}` : diff}
        {unit}
      </span>
    </span>
  );
}

export function BrandDailyDashboardPanel({
  brand,
}: {
  brand: HoldingBrandRecord;
}) {
  const [liveState, setLiveState] = useState<BrandDailyLiveState>(() =>
    getBrandDailyLiveState(brand.slug)
  );
  const [archive, setArchive] = useState<BrandDailyArchivedReport[]>(() =>
    getBrandDailyArchive(brand.slug)
  );
  const [countdownSec, setCountdownSec] = useState<number>(() =>
    getSecondsUntilMidnight()
  );
  const [isArchiving, setIsArchiving] = useState(false);
  const [archiveNotice, setArchiveNotice] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [qrModalReport, setQrModalReport] =
    useState<BrandDailyArchivedReport | null>(null);
  const [pdfModalReport, setPdfModalReport] =
    useState<BrandDailyArchivedReport | null>(null);

  const [prevSlug, setPrevSlug] = useState(brand.slug);
  if (prevSlug !== brand.slug) {
    setPrevSlug(brand.slug);
    setLiveState(getBrandDailyLiveState(brand.slug));
    setArchive(getBrandDailyArchive(brand.slug));
    setSearchQuery("");
    setQrModalReport(null);
    setPdfModalReport(null);
    setArchiveNotice(null);
  }

  // Sync on global brand/archive updates + crash-safe midnight rollover check
  useEffect(() => {
    let active = true;
    const syncState = () => {
      if (!active) return;
      setLiveState(getBrandDailyLiveState(brand.slug));
      setArchive(getBrandDailyArchive(brand.slug));
    };

    checkAndRunMidnightRollover(brand)
      .then((rolled) => {
        if (active && rolled) {
          syncState();
          setArchiveNotice(
            `تمت الأرشفة التلقائية لمنتصف الليل (${rolled.reportCode}) وتصفير عدادات اليوم الجديد.`
          );
        }
      })
      .catch(() => {});

    window.addEventListener(BRANDS_UPDATED_EVENT, syncState);
    return () => {
      active = false;
      window.removeEventListener(BRANDS_UPDATED_EVENT, syncState);
    };
  }, [brand]);

  // Live 00:00 countdown timer + automatic midnight rollover trigger
  useEffect(() => {
    const timer = window.setInterval(() => {
      const remaining = getSecondsUntilMidnight();
      setCountdownSec(remaining);
      if (remaining === 0) {
        checkAndRunMidnightRollover(brand)
          .then((rolled) => {
            if (rolled) {
              setLiveState(getBrandDailyLiveState(brand.slug));
              setArchive(getBrandDailyArchive(brand.slug));
              setArchiveNotice(
                `تمت أرشفة تقرير 00:00 تلقائياً (${rolled.reportCode}) وتصفير العدادات.`
              );
            }
          })
          .catch(() => {});
      }
    }, 1000);

    return () => window.clearInterval(timer);
  }, [brand]);

  const updateMetric = (field: keyof BrandDailyMetrics, value: number) => {
    const next = saveBrandDailyLiveState(brand.slug, {
      ...liveState,
      metrics: {
        ...liveState.metrics,
        [field]: Math.max(0, value),
      },
    });
    setLiveState(next);
  };

  const stepMetric = (field: keyof BrandDailyMetrics, delta: number) => {
    updateMetric(field, liveState.metrics[field] + delta);
  };

  const updateNote = (field: keyof BrandDailyNotes, value: string) => {
    const next = saveBrandDailyLiveState(brand.slug, {
      ...liveState,
      notes: {
        ...liveState.notes,
        [field]: value,
      },
    });
    setLiveState(next);
  };

  const handleManualCloseDay = async () => {
    if (isArchiving) return;
    setIsArchiving(true);
    setArchiveNotice(null);
    try {
      const created = await closeBrandDayAndArchive(brand, "MANUAL_CLOSE");
      setLiveState(getBrandDailyLiveState(brand.slug));
      setArchive(getBrandDailyArchive(brand.slug));
      if (created) {
        setArchiveNotice(
          `تم إغلاق اليوم وحفظ التقرير (${created.reportCode}) بنجاح مع تصفير العدادات.`
        );
      }
    } finally {
      setIsArchiving(false);
    }
  };

  const todayAOV = computeAverageOrderValue(liveState.metrics);
  const previousReport = archive[0];
  const nextReportCodePreview = useMemo(
    () => buildDailyReportCode(brand.name, liveState.activeDate, archive),
    [brand.name, liveState.activeDate, archive]
  );

  const filteredArchive = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return archive;
    return archive.filter(
      (r) =>
        r.reportCode.toLowerCase().includes(q) ||
        r.reportDate.toLowerCase().includes(q)
    );
  }, [archive, searchQuery]);

  return (
    <div className="space-y-6">
      {/* 1. LIVE DAILY HEADER + 00:00 COUNTDOWN + MANUAL CLOSE */}
      <div className="rounded-2xl bg-[#121418] border border-white/10 p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2.5">
              <h2 className="text-sm font-bold text-white">
                لوحة التتبع اليومي وأرشفة PDF — {brand.name} ({brand.nameAr})
              </h2>
              <span
                dir="ltr"
                className="px-2.5 py-0.5 rounded-full text-[11px] font-mono bg-white/[0.04] border border-white/10 text-white tabular-nums"
              >
                {liveState.activeDate}
              </span>
              <span
                dir="ltr"
                className="px-2.5 py-0.5 rounded-full text-[11px] font-mono bg-[#EF4444]/15 border border-[#EF4444]/30 text-[#EF4444] tabular-nums"
              >
                Next Code: {nextReportCodePreview}
              </span>
            </div>
            <p className="text-xs text-[#94A3B8]">
              تصفير تلقائي للعدادات عند الساعة 00:00 مع أرشفة تقرير PDF موثق بكود فريد ورمز QR
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="rounded-xl bg-white/[0.03] border border-white/10 px-3.5 py-2 flex items-center gap-2">
              <CalendarClock className="h-4 w-4 text-[#EF4444]" />
              <div>
                <span className="block text-[10px] text-[#94A3B8]">
                  العد التنازلي للإغلاق 00:00
                </span>
                <span
                  dir="ltr"
                  className="text-sm font-mono font-bold text-white tabular-nums"
                >
                  {formatCountdownHMS(countdownSec)}
                </span>
              </div>
            </div>

            <button
              type="button"
              disabled={isArchiving}
              onClick={handleManualCloseDay}
              className="inline-flex items-center gap-2 rounded-xl bg-[#EF4444] hover:bg-[#DC2626] disabled:opacity-60 px-4 py-2.5 text-xs font-bold text-white cursor-pointer shadow-lg shadow-[#EF4444]/20 transition-colors"
            >
              <FileText className="h-4 w-4" />
              <span>
                {isArchiving
                  ? "جاري إنشاء التقرير PDF..."
                  : "إغلاق اليوم وحفظ التقرير PDF الآن"}
              </span>
            </button>
          </div>
        </div>

        {archiveNotice && (
          <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/30 px-4 py-2.5 flex items-center justify-between gap-2 text-xs text-emerald-300">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
              <span>{archiveNotice}</span>
            </div>
            <button
              type="button"
              onClick={() => setArchiveNotice(null)}
              className="text-emerald-300 hover:text-white cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        {/* 2. TODAY'S METRICS (STARTING AT 0) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {/* Orders Today */}
          <div className="rounded-xl bg-white/[0.02] border border-white/10 p-4 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] text-[#94A3B8]">طلبيات اليوم</span>
              <DeltaBadge
                current={liveState.metrics.ordersToday}
                previous={previousReport?.metrics.ordersToday}
              />
            </div>
            <div
              dir="ltr"
              className="text-2xl font-mono font-bold text-white tabular-nums"
            >
              {liveState.metrics.ordersToday}
            </div>
            <div className="flex items-center gap-1.5 pt-1">
              <button
                type="button"
                onClick={() => stepMetric("ordersToday", -1)}
                className="p-1 rounded-lg bg-white/[0.04] border border-white/10 text-[#94A3B8] hover:text-white cursor-pointer"
              >
                <Minus className="h-3 w-3" />
              </button>
              <button
                type="button"
                onClick={() => stepMetric("ordersToday", 1)}
                className="p-1 rounded-lg bg-white/[0.04] border border-white/10 text-white hover:border-[#EF4444] cursor-pointer"
              >
                <Plus className="h-3 w-3" />
              </button>
            </div>
          </div>

          {/* Confirmed / Delivered */}
          <div className="rounded-xl bg-white/[0.02] border border-white/10 p-4 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] text-[#94A3B8]">المؤكدة / المسلمة</span>
              <DeltaBadge
                current={liveState.metrics.confirmedDeliveredToday}
                previous={previousReport?.metrics.confirmedDeliveredToday}
              />
            </div>
            <div
              dir="ltr"
              className="text-2xl font-mono font-bold text-emerald-400 tabular-nums"
            >
              {liveState.metrics.confirmedDeliveredToday}
            </div>
            <div className="flex items-center gap-1.5 pt-1">
              <button
                type="button"
                onClick={() => stepMetric("confirmedDeliveredToday", -1)}
                className="p-1 rounded-lg bg-white/[0.04] border border-white/10 text-[#94A3B8] hover:text-white cursor-pointer"
              >
                <Minus className="h-3 w-3" />
              </button>
              <button
                type="button"
                onClick={() => stepMetric("confirmedDeliveredToday", 1)}
                className="p-1 rounded-lg bg-white/[0.04] border border-white/10 text-white hover:border-emerald-400 cursor-pointer"
              >
                <Plus className="h-3 w-3" />
              </button>
            </div>
          </div>

          {/* Canceled / Returned */}
          <div className="rounded-xl bg-white/[0.02] border border-white/10 p-4 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] text-[#94A3B8]">الملغاة / المرتجعة</span>
              <DeltaBadge
                current={liveState.metrics.canceledReturnedToday}
                previous={previousReport?.metrics.canceledReturnedToday}
              />
            </div>
            <div
              dir="ltr"
              className="text-2xl font-mono font-bold text-[#EF4444] tabular-nums"
            >
              {liveState.metrics.canceledReturnedToday}
            </div>
            <div className="flex items-center gap-1.5 pt-1">
              <button
                type="button"
                onClick={() => stepMetric("canceledReturnedToday", -1)}
                className="p-1 rounded-lg bg-white/[0.04] border border-white/10 text-[#94A3B8] hover:text-white cursor-pointer"
              >
                <Minus className="h-3 w-3" />
              </button>
              <button
                type="button"
                onClick={() => stepMetric("canceledReturnedToday", 1)}
                className="p-1 rounded-lg bg-white/[0.04] border border-white/10 text-white hover:border-[#EF4444] cursor-pointer"
              >
                <Plus className="h-3 w-3" />
              </button>
            </div>
          </div>

          {/* COD Revenue */}
          <div className="rounded-xl bg-white/[0.02] border border-white/10 p-4 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] text-[#94A3B8]">عائدات COD (MAD)</span>
              <DeltaBadge
                current={liveState.metrics.codRevenueMAD}
                previous={previousReport?.metrics.codRevenueMAD}
                unit=" MAD"
              />
            </div>
            <div
              dir="ltr"
              className="text-xl font-mono font-bold text-white tabular-nums"
            >
              {liveState.metrics.codRevenueMAD.toFixed(2)} MAD
            </div>
            <input
              type="number"
              min={0}
              step={10}
              dir="ltr"
              value={liveState.metrics.codRevenueMAD}
              onChange={(e) =>
                updateMetric("codRevenueMAD", Number(e.target.value) || 0)
              }
              className="w-full rounded-lg bg-[#121418] border border-white/10 px-2 py-1 text-[11px] font-mono tabular-nums text-white focus:border-[#EF4444] focus:outline-none"
            />
          </div>

          {/* Average Order Value */}
          <div className="rounded-xl bg-white/[0.02] border border-white/10 p-4 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] text-[#94A3B8]">متوسط الطلب (AOV)</span>
              <DeltaBadge
                current={todayAOV}
                previous={previousReport?.averageOrderValueMAD}
                unit=" MAD"
              />
            </div>
            <div
              dir="ltr"
              className="text-xl font-mono font-bold text-white tabular-nums"
            >
              {todayAOV.toFixed(2)} MAD
            </div>
            <span className="block text-[10px] text-[#94A3B8]">
              محسوب تلقائياً من عائدات اليوم
            </span>
          </div>
        </div>
      </div>

      {/* 3. DAILY FOLLOW-UP, COORDINATION SNAPSHOT & NOTES */}
      <div className="rounded-2xl bg-[#121418] border border-white/10 p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3">
          <div>
            <h3 className="text-sm font-bold text-white">
              متابعة خدمة العملاء وتنسيق التوصيل اليومي
            </h3>
            <p className="text-xs text-[#94A3B8] mt-0.5">
              تُدمج هذه المعطيات والملاحظات تلقائياً داخل تقرير الـ PDF اليومي عند الإغلاق
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 px-3 py-1 text-xs font-semibold text-emerald-400">
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>المشرفة: وداد بلعيسوي</span>
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="rounded-xl bg-white/[0.02] border border-white/10 p-4 space-y-2">
            <span className="text-[11px] text-[#94A3B8] block">
              الطلبيات المعالجة / المحلولة اليوم
            </span>
            <div className="flex items-center justify-between">
              <span
                dir="ltr"
                className="text-lg font-mono font-bold text-white tabular-nums"
              >
                {liveState.metrics.helpedResolvedOrders}
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => stepMetric("helpedResolvedOrders", -1)}
                  className="p-1 rounded-lg bg-white/[0.04] border border-white/10 text-[#94A3B8] hover:text-white cursor-pointer"
                >
                  <Minus className="h-3 w-3" />
                </button>
                <button
                  type="button"
                  onClick={() => stepMetric("helpedResolvedOrders", 1)}
                  className="p-1 rounded-lg bg-white/[0.04] border border-white/10 text-white hover:border-[#EF4444] cursor-pointer"
                >
                  <Plus className="h-3 w-3" />
                </button>
              </div>
            </div>
          </div>

          <div className="rounded-xl bg-white/[0.02] border border-white/10 p-4 space-y-1">
            <span className="text-[11px] text-[#94A3B8] block">
              معيار <span dir="ltr" className="font-mono">Ozon Express</span> المستهدف
            </span>
            <div
              dir="ltr"
              className="text-sm font-mono font-bold text-white tabular-nums"
            >
              48h - 72h • &ge; 88.0%
            </div>
            <p className="text-[11px] text-[#94A3B8]">تنسيق الموزع والعميل يومياً</p>
          </div>

          <div className="rounded-xl bg-white/[0.02] border border-white/10 p-4 space-y-1.5">
            <label className="text-[11px] text-[#94A3B8] block">
              حالة تنسيق الموزع والعميل
            </label>
            <input
              value={liveState.notes.coordinationStatus}
              onChange={(e) => updateNote("coordinationStatus", e.target.value)}
              className={inputCls}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-[11px] font-bold text-[#94A3B8] mb-1.5">
              المشاكل المرصودة اليوم
            </label>
            <textarea
              rows={3}
              value={liveState.notes.problemsEncountered}
              onChange={(e) => updateNote("problemsEncountered", e.target.value)}
              placeholder="مثال: تأخر الرد الهاتفي في بعض طلبات الدار البيضاء..."
              className={inputCls}
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold text-[#94A3B8] mb-1.5">
              الإجراء / الحل المتخذ
            </label>
            <textarea
              rows={3}
              value={liveState.notes.resolutionAction}
              onChange={(e) => updateNote("resolutionAction", e.target.value)}
              placeholder="مثال: تواصل مباشر عبر واتساب وتأكيد مواعيد التسليم مع الموزع..."
              className={inputCls}
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold text-[#94A3B8] mb-1.5">
              توصيات اليوم الموالي
            </label>
            <textarea
              rows={3}
              value={liveState.notes.nextDayRecommendations}
              onChange={(e) =>
                updateNote("nextDayRecommendations", e.target.value)
              }
              placeholder="مثال: متابعة مبكرة للطلبات العالقة قبل الساعة 11:00..."
              className={inputCls}
            />
          </div>
        </div>
      </div>

      {/* 4. ARCHIVED DAILY PDF REPORTS + SEARCH + QR & PDF PREVIEW */}
      <div className="rounded-2xl bg-[#121418] border border-white/10 p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <span>أرشيف التقارير اليومية PDF ({archive.length})</span>
            </h3>
            <p className="text-xs text-[#94A3B8] mt-0.5">
              تقارير يومية خفيفة الحجم (KB) موثقة بكود فريد ورمز QR خاص بكل تقرير
            </p>
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="h-3.5 w-3.5 text-[#94A3B8] absolute top-1/2 -translate-y-1/2 start-3 pointer-events-none" />
            <input
              dir="ltr"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search reportCode or YYYY-MM-DD"
              className="w-full rounded-xl bg-white/[0.03] border border-white/10 ps-9 pe-3 py-2 text-xs font-mono text-white placeholder:text-slate-500 focus:border-[#EF4444] focus:outline-none"
            />
          </div>
        </div>

        {filteredArchive.length === 0 ? (
          <div className="rounded-xl border border-dashed border-white/10 p-8 text-center text-xs text-[#94A3B8]">
            {archive.length === 0
              ? `لا توجد تقارير يومية مؤرشفة لـ ${brand.name} بعد. اضغط على "إغلاق اليوم وحفظ التقرير PDF الآن" لإنشاء أول تقرير.`
              : "لا توجد تقارير مطابقة لبحثك."}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredArchive.map((rep) => (
              <div
                key={rep.id}
                className="rounded-xl bg-white/[0.02] border border-white/10 hover:border-white/25 p-4 flex flex-col justify-between gap-3 transition-colors"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      dir="ltr"
                      className="px-2 py-0.5 rounded text-[11px] font-mono font-bold bg-[#EF4444]/15 text-[#EF4444] border border-[#EF4444]/30 tabular-nums"
                    >
                      {rep.reportCode}
                    </span>
                    <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-white/[0.05] border border-white/10 text-[#94A3B8]">
                      {rep.trigger === "MIDNIGHT_AUTO"
                        ? "أرشفة 00:00"
                        : "إغلاق يدوي"}
                    </span>
                  </div>

                  <div
                    dir="ltr"
                    className="text-xs font-mono text-[#94A3B8] tabular-nums flex items-center justify-between"
                  >
                    <span>{rep.reportDate}</span>
                    <span>{rep.pdfSizeKB} KB PDF</span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 rounded-lg bg-[#121418] border border-white/10 p-2.5 text-[11px] tabular-nums">
                    <div>
                      <span className="text-[#94A3B8] block">الطلبيات / المسلمة</span>
                      <span dir="ltr" className="font-mono font-bold text-white">
                        {rep.metrics.ordersToday} / {rep.metrics.confirmedDeliveredToday}
                      </span>
                    </div>
                    <div>
                      <span className="text-[#94A3B8] block">COD / AOV</span>
                      <span dir="ltr" className="font-mono font-bold text-emerald-400">
                        {rep.metrics.codRevenueMAD} / {rep.averageOrderValueMAD} MAD
                      </span>
                    </div>
                  </div>
                </div>

                <div className="pt-2.5 border-t border-white/10 flex items-center justify-between gap-2 text-[11px]">
                  <button
                    type="button"
                    onClick={() => setQrModalReport(rep)}
                    className="inline-flex items-center gap-1 rounded-lg bg-white/[0.04] hover:bg-white/[0.1] border border-white/10 px-2.5 py-1.5 font-semibold text-white cursor-pointer"
                  >
                    <QrCode className="h-3.5 w-3.5 text-[#EF4444]" />
                    <span>QR</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPdfModalReport(rep)}
                    className="inline-flex items-center gap-1 rounded-lg bg-white/[0.04] hover:bg-white/[0.1] border border-white/10 px-2.5 py-1.5 font-semibold text-white cursor-pointer"
                  >
                    <Eye className="h-3.5 w-3.5 text-sky-400" />
                    <span>معاينة</span>
                  </button>
                  <a
                    href={rep.pdfDataUrl}
                    download={`${rep.brandSlug}-${rep.reportCode}.pdf`}
                    className="inline-flex items-center gap-1 rounded-lg bg-white/[0.04] hover:bg-white/[0.1] border border-white/10 px-2.5 py-1.5 font-semibold text-white"
                  >
                    <Download className="h-3.5 w-3.5 text-emerald-400" />
                    <span>تحميل</span>
                  </a>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* QR CODE MODAL FOR ARCHIVED REPORT */}
      {qrModalReport && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div
            onClick={() => setQrModalReport(null)}
            className="fixed inset-0 bg-black/75 backdrop-blur-md"
          />
          <div className="relative z-10 w-full max-w-md rounded-2xl bg-[#121418] border border-white/15 p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div>
                <h4
                  dir="ltr"
                  className="text-sm font-mono font-bold text-white tabular-nums"
                >
                  {qrModalReport.reportCode}
                </h4>
                <p className="text-xs text-[#94A3B8]">
                  رمز QR التوثيقي للتقرير اليومي — {qrModalReport.brandName}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setQrModalReport(null)}
                className="p-1.5 rounded-xl bg-white/[0.04] border border-white/10 text-[#94A3B8] hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex justify-center py-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={qrModalReport.qrDataUrl}
                alt={qrModalReport.reportCode}
                className="h-48 w-48 rounded-2xl bg-white p-2.5 border border-white/15"
              />
            </div>

            <div
              dir="ltr"
              className="rounded-xl bg-[#0B0D10] border border-white/10 p-3 text-[10px] font-mono text-[#94A3B8] break-all max-h-28 overflow-y-auto"
            >
              {qrModalReport.qrPayload}
            </div>
          </div>
        </div>
      )}

      {/* PDF PREVIEW MODAL */}
      {pdfModalReport && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div
            onClick={() => setPdfModalReport(null)}
            className="fixed inset-0 bg-black/75 backdrop-blur-md"
          />
          <div className="relative z-10 w-[92vw] max-w-4xl rounded-2xl bg-[#121418] border border-white/15 p-5 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div>
                <h4
                  dir="ltr"
                  className="text-sm font-mono font-bold text-white tabular-nums"
                >
                  {pdfModalReport.reportCode} — {pdfModalReport.reportDate} (
                  {pdfModalReport.pdfSizeKB} KB)
                </h4>
              </div>
              <div className="flex items-center gap-2">
                <a
                  href={pdfModalReport.pdfDataUrl}
                  download={`${pdfModalReport.brandSlug}-${pdfModalReport.reportCode}.pdf`}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#EF4444] hover:bg-[#DC2626] px-3.5 py-1.5 text-xs font-bold text-white"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>تحميل PDF</span>
                </a>
                <button
                  type="button"
                  onClick={() => setPdfModalReport(null)}
                  className="p-1.5 rounded-xl bg-white/[0.04] border border-white/10 text-[#94A3B8] hover:text-white cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <iframe
              src={pdfModalReport.pdfDataUrl}
              title={pdfModalReport.reportCode}
              className="w-full h-[68vh] rounded-xl border border-white/10 bg-white"
            />
          </div>
        </div>
      )}
    </div>
  );
}
