"use client";

import * as React from "react";
import {
  Brain,
  RefreshCw,
  CheckCircle2,
  XCircle,
  MessageSquare,
  AlertTriangle,
  TrendingUp,
  Banknote,
  Clock,
  Layers,
  MapPin,
  Truck,
  Sparkles,
  Send,
  Database,
  ShieldCheck,
  Target,
  BarChart3,
  Package,
  Calendar,
} from "lucide-react";
import {
  BiAdvisorResponseSchema,
  type BiAdvisorResponse,
  type BiDecisionCategory,
  type BiDecisionItem,
  type BiDecisionPriority,
  type BiDecisionStatus,
  type BiSkuMatrixRow,
  type BiTimeframe,
  type RealTimeBiSnapshot,
} from "@/features/bi/schemas";

interface BiDecisionEngineClientProps {
  initialSnapshot: RealTimeBiSnapshot;
}

type ActiveTabId =
  | "forecasting"
  | "profit-matrix"
  | "geo-heatmap"
  | "cohorts";

interface ChatMessage {
  role: "user" | "advisor";
  text: string;
  timeIso: string;
}

const TIMEFRAME_OPTIONS: readonly { id: BiTimeframe; label: string }[] = [
  { id: "7d", label: "7 أيام" },
  { id: "30d", label: "30 يوماً" },
  { id: "90d", label: "90 يوماً" },
  { id: "365d", label: "سنة كاملة" },
  { id: "all", label: "كل الفترات" },
];

const PRIORITY_META: Record<
  BiDecisionPriority,
  { labelAr: string; badgeClass: string; borderClass: string }
> = {
  CRITICAL: {
    labelAr: "عاجل",
    badgeClass: "bg-[#EF4444]/15 text-[#EF4444] border-[#EF4444]/40",
    borderClass: "border-[#EF4444]/40",
  },
  HIGH: {
    labelAr: "تحذير",
    badgeClass: "bg-[#F59E0B]/15 text-[#F59E0B] border-[#F59E0B]/40",
    borderClass: "border-[#F59E0B]/35",
  },
  OPPORTUNITY: {
    labelAr: "فرصة نمو",
    badgeClass: "bg-[#10B981]/15 text-[#10B981] border-[#10B981]/40",
    borderClass: "border-[#10B981]/35",
  },
};

const CATEGORY_LABELS: Record<BiDecisionCategory, string> = {
  ADS: "الإعلانات (ADS)",
  LOGISTICS: "اللوجستيك (LOGISTICS)",
  CASHFLOW: "السيولة البنكية (CASHFLOW)",
  INVENTORY: "المخزون (INVENTORY)",
};

const QUADRANT_META: Record<
  BiSkuMatrixRow["quadrant"],
  { labelAr: string; badgeClass: string }
> = {
  STAR: {
    labelAr: "نجم النمو (STAR)",
    badgeClass: "bg-[#10B981]/15 text-[#10B981] border-[#10B981]/40",
  },
  CASH_COW: {
    labelAr: "هامش عالٍ (CASH COW)",
    badgeClass: "bg-[#5483B3]/25 text-[#C1E8FF] border-[#7DA0CA]/45",
  },
  VOLUME_TRAP: {
    labelAr: "فخ الحجم (VOLUME TRAP)",
    badgeClass: "bg-[#F59E0B]/15 text-[#F59E0B] border-[#F59E0B]/40",
  },
  WATCHLIST: {
    labelAr: "تحت المراقبة (WATCHLIST)",
    badgeClass: "bg-[#EF4444]/15 text-[#EF4444] border-[#EF4444]/40",
  },
};

function formatMad(value: number): string {
  return new Intl.NumberFormat("fr-MA", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

function formatTimeShort(iso: string): string {
  try {
    return new Intl.DateTimeFormat("ar-MA", {
      hour: "2-digit",
      minute: "2-digit",
      day: "2-digit",
      month: "2-digit",
    }).format(new Date(iso));
  } catch {
    return iso.slice(0, 16);
  }
}

export function BiDecisionEngineClient({
  initialSnapshot,
}: BiDecisionEngineClientProps) {
  const [snapshot, setSnapshot] = React.useState<RealTimeBiSnapshot>(initialSnapshot);
  const [timeframe, setTimeframe] = React.useState<BiTimeframe>(
    initialSnapshot.timeframe
  );
  const [isLoadingSnapshot, setIsLoadingSnapshot] = React.useState(false);

  // AI Executive Advisor State
  const [advisor, setAdvisor] = React.useState<BiAdvisorResponse | null>(null);
  const [isLoadingAdvisor, setIsLoadingAdvisor] = React.useState(true);
  const [advisorError, setAdvisorError] = React.useState<string | null>(null);
  const [mutatingDecisionId, setMutatingDecisionId] = React.useState<string | null>(
    null
  );

  // Contextual AI Discussion Drawer State
  const [activeDiscussionDecision, setActiveDiscussionDecision] =
    React.useState<BiDecisionItem | null>(null);
  const [discussionHistory, setDiscussionHistory] = React.useState<
    Record<string, ChatMessage[]>
  >({});
  const [discussionInput, setDiscussionInput] = React.useState("");
  const [isSendingFollowUp, setIsSendingFollowUp] = React.useState(false);

  // Tabs & Filters
  const [activeTab, setActiveTab] = React.useState<ActiveTabId>("forecasting");
  const [skuQuadrantFilter, setSkuQuadrantFilter] = React.useState<
    "ALL" | BiSkuMatrixRow["quadrant"]
  >("ALL");

  const fetchAdvisor = React.useCallback(
    async (targetTimeframe: BiTimeframe, forceRefresh: boolean) => {
      setIsLoadingAdvisor(true);
      setAdvisorError(null);
      try {
        const res = await fetch("/api/ai/bi-advisor", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            timeframe: targetTimeframe,
            forceRefresh,
          }),
        });
        const json = (await res.json()) as {
          success?: boolean;
          data?: unknown;
          error?: string;
        };

        if (!res.ok || !json.success) {
          setAdvisorError(
            json.error ?? "تعذر تحميل توصيات المستشار الذكي حالياً."
          );
          return;
        }

        const validated = BiAdvisorResponseSchema.safeParse(json.data);
        if (!validated.success) {
          setAdvisorError(
            "تم رفض مخرجات التحليل الذكي لعدم مطابقتها لمعيار البيانات المعتمد (Schema Validation)."
          );
          return;
        }

        setAdvisor(validated.data);
      } catch {
        setAdvisorError(
          "تعذر الاتصال بخدمة المستشار الذكي. يمكنك متابعة استعراض البيانات الحية أدناه."
        );
      } finally {
        setIsLoadingAdvisor(false);
      }
    },
    []
  );

  // Load AI Advisor on mount + auto-refresh every 6 hours
  React.useEffect(() => {
    void fetchAdvisor(timeframe, false);
    const sixHoursMs = 6 * 60 * 60 * 1000;
    const timer = window.setInterval(() => {
      void fetchAdvisor(timeframe, false);
    }, sixHoursMs);
    return () => window.clearInterval(timer);
  }, [fetchAdvisor, timeframe]);

  const handleTimeframeChange = React.useCallback(
    async (nextTf: BiTimeframe) => {
      setTimeframe(nextTf);
      setIsLoadingSnapshot(true);
      try {
        const res = await fetch(`/api/ai/bi-advisor?timeframe=${nextTf}`);
        const json = (await res.json()) as {
          success?: boolean;
          data?: RealTimeBiSnapshot;
        };
        if (res.ok && json.success && json.data) {
          setSnapshot(json.data);
        }
      } catch {
        // Keep current snapshot on transient error
      } finally {
        setIsLoadingSnapshot(false);
      }
    },
    []
  );

  const handleDecisionAction = React.useCallback(
    async (
      decision: BiDecisionItem,
      nextStatus: "APPROVED" | "IGNORED" | "DISCUSSING"
    ) => {
      setMutatingDecisionId(decision.id);
      // Optimistic update
      setAdvisor((prev) =>
        prev
          ? {
              ...prev,
              decisions: prev.decisions.map((d) =>
                d.id === decision.id ? { ...d, status: nextStatus } : d
              ),
            }
          : prev
      );

      if (nextStatus === "DISCUSSING") {
        setActiveDiscussionDecision({ ...decision, status: "DISCUSSING" });
      }

      try {
        await fetch("/api/ai/bi-advisor", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            decisionId: decision.id,
            status: nextStatus,
          }),
        });
      } catch {
        // Non-blocking
      } finally {
        setMutatingDecisionId(null);
      }
    },
    []
  );

  const handleSendFollowUp = React.useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      if (!activeDiscussionDecision || !discussionInput.trim()) return;

      const userMsg = discussionInput.trim();
      const decisionId = activeDiscussionDecision.id;
      setDiscussionInput("");
      setIsSendingFollowUp(true);

      setDiscussionHistory((prev) => ({
        ...prev,
        [decisionId]: [
          ...(prev[decisionId] ?? []),
          { role: "user", text: userMsg, timeIso: new Date().toISOString() },
        ],
      }));

      try {
        const res = await fetch("/api/ai/bi-advisor", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            timeframe,
            followUpQuestion: {
              decisionId,
              decisionTitle: activeDiscussionDecision.title,
              message: userMsg,
            },
          }),
        });
        const json = (await res.json()) as {
          success?: boolean;
          data?: { reply?: string };
          error?: string;
        };

        const replyText =
          json.success && json.data?.reply
            ? json.data.reply
            : json.error ?? "تعذر الحصول على رد فوري من المستشار الذكي.";

        setDiscussionHistory((prev) => ({
          ...prev,
          [decisionId]: [
            ...(prev[decisionId] ?? []),
            {
              role: "advisor",
              text: replyText,
              timeIso: new Date().toISOString(),
            },
          ],
        }));
      } catch {
        setDiscussionHistory((prev) => ({
          ...prev,
          [decisionId]: [
            ...(prev[decisionId] ?? []),
            {
              role: "advisor",
              text: "حدث خطأ في الاتصال بالخادم. يرجى إعادة المحاولة.",
              timeIso: new Date().toISOString(),
            },
          ],
        }));
      } finally {
        setIsSendingFollowUp(false);
      }
    },
    [activeDiscussionDecision, discussionInput, timeframe]
  );

  const filteredSkus = React.useMemo(() => {
    if (skuQuadrantFilter === "ALL") return snapshot.skuMatrix;
    return snapshot.skuMatrix.filter((s) => s.quadrant === skuQuadrantFilter);
  }, [snapshot.skuMatrix, skuQuadrantFilter]);

  const maxProjectedRevenue = React.useMemo(
    () =>
      Math.max(
        1,
        ...snapshot.seasonalProjections.map((p) => p.predictedRevenueMad)
      ),
    [snapshot.seasonalProjections]
  );

  const renderStatusPill = (status: BiDecisionStatus) => {
    if (status === "APPROVED") {
      return (
        <span className="inline-flex items-center gap-1 rounded-full border border-[#10B981]/40 bg-[#10B981]/15 px-2.5 py-0.5 text-[11px] font-bold text-[#10B981]">
          <CheckCircle2 className="h-3.5 w-3.5" />
          معتمد للتنفيذ
        </span>
      );
    }
    if (status === "IGNORED") {
      return (
        <span className="inline-flex items-center gap-1 rounded-full border border-[#7DA0CA]/30 bg-[#021024]/70 px-2.5 py-0.5 text-[11px] font-bold text-[#7DA0CA]">
          <XCircle className="h-3.5 w-3.5" />
          تم التجاهل
        </span>
      );
    }
    if (status === "DISCUSSING") {
      return (
        <span className="inline-flex items-center gap-1 rounded-full border border-[#C1E8FF]/40 bg-[#5483B3]/25 px-2.5 py-0.5 text-[11px] font-bold text-[#C1E8FF]">
          <MessageSquare className="h-3.5 w-3.5" />
          قيد النقاش
        </span>
      );
    }
    return null;
  };

  return (
    <div
      dir="rtl"
      className="min-h-screen w-full bg-[#021024] text-[#C1E8FF] p-4 sm:p-6 lg:p-7 space-y-6"
    >
      {/* ================================================================= */}
      {/* 1. HEADER + TIMEFRAME FILTER + AI REFRESH CONTROLS                */}
      {/* ================================================================= */}
      <header className="rounded-3xl border border-[#5483B3]/30 bg-gradient-to-l from-[#052659]/90 via-[#021024]/95 to-[#021024] p-5 sm:p-6 shadow-2xl">
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#7DA0CA]/40 bg-[#052659] px-3 py-1 text-[11px] font-extrabold text-[#C1E8FF]">
                <Brain className="h-3.5 w-3.5 text-[#10B981]" />
                <span>محرك ذكاء الأعمال والقرارات التنفيذية • MLAHFNA BI AI</span>
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#5483B3]/35 bg-[#021024]/80 px-3 py-1 text-[11px] font-mono tabular-nums text-[#7DA0CA]">
                <Database className="h-3.5 w-3.5 text-[#C1E8FF]" />
                <span>
                  {snapshot.dataSource === "DATABASE"
                    ? `PostgreSQL حي (${snapshot.recordCounts.orders} طلبية)`
                    : "وضع التأسيس المعاير (بانتظار طلبيات SQL)"}
                </span>
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
              ذكاء الأعمال وتحليلات الربحية الحقيقية (BI &amp; Cohort Engine)
            </h1>
            <p className="text-xs sm:text-sm text-[#7DA0CA]">
              فصل صارم بين الربح الدفتري المتوقع والكاش المحقق فعلياً في البنك، مع مصفوفة ربحية الـ SKU وخريطة نجاح التوصيل الوطني.
            </p>
          </div>

          {/* Timeframe Selector + Refresh AI */}
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="flex items-center gap-1 rounded-2xl border border-[#5483B3]/35 bg-[#021024]/80 p-1">
              {TIMEFRAME_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  disabled={isLoadingSnapshot}
                  onClick={() => void handleTimeframeChange(opt.id)}
                  className={`rounded-xl px-3 py-1.5 text-xs font-extrabold transition-all cursor-pointer ${
                    timeframe === opt.id
                      ? "bg-[#C1E8FF] text-[#021024] shadow-md"
                      : "text-[#7DA0CA] hover:text-[#C1E8FF]"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              disabled={isLoadingAdvisor}
              onClick={() => void fetchAdvisor(timeframe, true)}
              className="inline-flex items-center gap-2 rounded-2xl bg-[#10B981] hover:bg-[#059669] disabled:opacity-60 px-4 py-2.5 text-xs font-black text-[#021024] shadow-lg shadow-[#10B981]/20 transition-all cursor-pointer"
            >
              <RefreshCw
                className={`h-4 w-4 ${isLoadingAdvisor ? "animate-spin" : ""}`}
              />
              <span>تحديث التحليل الذكي</span>
            </button>
          </div>
        </div>
      </header>

      {/* ================================================================= */}
      {/* 2. AI EXECUTIVE DECISION PANEL (مركز القرارات والتوصيات الذكية)    */}
      {/* ================================================================= */}
      <section className="rounded-3xl border border-[#5483B3]/35 bg-[#052659]/45 p-5 sm:p-6 shadow-2xl space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-[#5483B3]/25 pb-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-[#10B981]" />
              <h2 className="text-lg sm:text-xl font-black text-white">
                مركز القرارات والتوصيات الذكية (AI Executive Decision Panel)
              </h2>
            </div>
            <p className="text-xs text-[#7DA0CA]">
              تحليل آمن عبر الخادم (Server-Side API) مع تخزين مؤقت في قاعدة البيانات وتحديث تلقائي كل 6 ساعات.
            </p>
          </div>

          {advisor && (
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono tabular-nums">
              <span className="rounded-xl border border-[#5483B3]/35 bg-[#021024]/75 px-3 py-1 text-[#C1E8FF]">
                {advisor.cacheHit ? "ذاكرة مؤقتة (6 ساعات)" : "تحليل حي جديد"}
              </span>
              <span className="rounded-xl border border-[#5483B3]/35 bg-[#021024]/75 px-3 py-1 text-[#7DA0CA]">
                آخر تحديث: {formatTimeShort(advisor.generatedAtIso)}
              </span>
            </div>
          )}
        </div>

        {/* Error Handling (Never crashes the page) */}
        {advisorError && (
          <div
            role="alert"
            className="flex items-center justify-between gap-3 rounded-2xl border border-[#EF4444]/40 bg-[#EF4444]/10 px-4 py-3 text-xs text-[#EF4444]"
          >
            <span className="flex items-center gap-2 font-bold">
              <AlertTriangle className="h-4 w-4 shrink-0" />
              <span>{advisorError}</span>
            </span>
            <button
              type="button"
              onClick={() => void fetchAdvisor(timeframe, true)}
              className="rounded-lg border border-[#EF4444]/40 px-2.5 py-1 font-bold hover:bg-[#EF4444]/20 cursor-pointer"
            >
              إعادة المحاولة
            </button>
          </div>
        )}

        {/* Executive Summary Banner */}
        {isLoadingAdvisor && !advisor ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {[1, 2].map((i) => (
              <div
                key={i}
                className="h-48 animate-pulse rounded-2xl border border-[#5483B3]/25 bg-[#021024]/60"
              />
            ))}
          </div>
        ) : advisor ? (
          <>
            <div className="rounded-2xl border border-[#7DA0CA]/30 bg-[#021024]/75 p-4 text-xs sm:text-sm leading-relaxed text-[#C1E8FF] font-semibold">
              {advisor.executiveSummary}
            </div>

            {/* Decision Cards Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {advisor.decisions.map((decision) => {
                const pMeta = PRIORITY_META[decision.priority];
                const isMutating = mutatingDecisionId === decision.id;
                return (
                  <article
                    key={decision.id}
                    className={`rounded-2xl border bg-[#021024]/85 p-5 flex flex-col justify-between gap-4 shadow-xl transition-all ${pMeta.borderClass}`}
                  >
                    <div className="space-y-3">
                      {/* Priority + Category + Persisted Status */}
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`rounded-full border px-2.5 py-0.5 text-[11px] font-black ${pMeta.badgeClass}`}
                          >
                            {pMeta.labelAr}
                          </span>
                          <span className="rounded-full border border-[#5483B3]/40 bg-[#052659]/80 px-2.5 py-0.5 text-[11px] font-bold text-[#C1E8FF]">
                            {CATEGORY_LABELS[decision.category]}
                          </span>
                        </div>
                        {renderStatusPill(decision.status)}
                      </div>

                      <h3 className="text-base font-black text-white">
                        {decision.title}
                      </h3>

                      {/* Data-Backed Diagnosis */}
                      <div className="rounded-xl border border-[#5483B3]/25 bg-[#052659]/35 p-3 space-y-1">
                        <span className="text-[11px] font-bold text-[#7DA0CA]">
                          التشخيص الدقيق بالأرقام:
                        </span>
                        <p className="text-xs leading-relaxed text-[#C1E8FF]">
                          {decision.diagnosis}
                        </p>
                      </div>

                      {/* Step-by-Step Executive Decision */}
                      <div className="space-y-1.5">
                        <span className="text-[11px] font-bold text-[#7DA0CA]">
                          القرار التنفيذي المقترح خطوة بخطوة:
                        </span>
                        <ol className="space-y-1 text-xs text-slate-200 list-decimal list-inside">
                          {decision.actionSteps.map((step, idx) => (
                            <li key={idx} className="leading-relaxed">
                              {step}
                            </li>
                          ))}
                        </ol>
                      </div>
                    </div>

                    {/* Expected Financial Impact + Action Buttons */}
                    <div className="space-y-3 border-t border-[#5483B3]/25 pt-3">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-[#7DA0CA] font-bold">
                          الأثر المالي المتوقع:
                        </span>
                        <span className="font-mono tabular-nums text-sm font-black text-[#10B981]">
                          +{formatMad(decision.expectedFinancialImpactMad)} MAD
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          disabled={isMutating}
                          onClick={() =>
                            void handleDecisionAction(decision, "APPROVED")
                          }
                          className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-extrabold transition-all cursor-pointer ${
                            decision.status === "APPROVED"
                              ? "bg-[#10B981] text-[#021024]"
                              : "bg-[#10B981]/15 border border-[#10B981]/45 text-[#10B981] hover:bg-[#10B981] hover:text-[#021024]"
                          }`}
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          <span>اعتماد وتنفيذ</span>
                        </button>

                        <button
                          type="button"
                          disabled={isMutating}
                          onClick={() =>
                            void handleDecisionAction(decision, "IGNORED")
                          }
                          className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold transition-all cursor-pointer ${
                            decision.status === "IGNORED"
                              ? "bg-[#5483B3]/35 text-white border border-[#7DA0CA]/50"
                              : "border border-[#5483B3]/35 bg-[#052659]/50 text-[#7DA0CA] hover:text-white"
                          }`}
                        >
                          <XCircle className="h-3.5 w-3.5" />
                          <span>تجاهل</span>
                        </button>

                        <button
                          type="button"
                          disabled={isMutating}
                          onClick={() =>
                            void handleDecisionAction(decision, "DISCUSSING")
                          }
                          className="inline-flex items-center gap-1.5 rounded-xl border border-[#C1E8FF]/35 bg-[#5483B3]/25 hover:bg-[#5483B3]/45 px-3 py-2 text-xs font-bold text-[#C1E8FF] transition-all cursor-pointer"
                        >
                          <MessageSquare className="h-3.5 w-3.5" />
                          <span>فتح نقاش مع المستشار الذكي حول هذه النقطة</span>
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </>
        ) : null}

        {/* Inline Contextual Advisor Discussion Drawer */}
        {activeDiscussionDecision && (
          <div className="rounded-2xl border border-[#C1E8FF]/40 bg-[#021024] p-4 sm:p-5 space-y-3 shadow-2xl">
            <div className="flex items-center justify-between gap-2 border-b border-[#5483B3]/25 pb-3">
              <div className="flex items-center gap-2">
                <Brain className="h-4 w-4 text-[#10B981]" />
                <span className="text-sm font-black text-white">
                  نقاش تنفيذي حول: {activeDiscussionDecision.title}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setActiveDiscussionDecision(null)}
                className="text-xs font-bold text-[#7DA0CA] hover:text-white cursor-pointer"
              >
                إغلاق النقاش
              </button>
            </div>

            <div className="max-h-56 overflow-y-auto space-y-2.5 text-xs">
              {(discussionHistory[activeDiscussionDecision.id] ?? []).length ===
              0 ? (
                <p className="text-[#7DA0CA]">
                  اطرح سؤالك حول هذا القرار (مثلاً: كيف ننفذه دون التأثير على حجم الطلبيات في الدار البيضاء أو العيون؟)
                </p>
              ) : (
                (discussionHistory[activeDiscussionDecision.id] ?? []).map(
                  (msg, idx) => (
                    <div
                      key={idx}
                      className={`rounded-xl p-3 leading-relaxed ${
                        msg.role === "user"
                          ? "bg-[#052659] text-white border border-[#5483B3]/40"
                          : "bg-[#10B981]/10 text-[#C1E8FF] border border-[#10B981]/35"
                      }`}
                    >
                      <span className="block text-[10px] font-bold text-[#7DA0CA] mb-1">
                        {msg.role === "user" ? "المدير التنفيذي" : "المستشار الذكي"}
                      </span>
                      {msg.text}
                    </div>
                  )
                )
              )}
            </div>

            <form onSubmit={handleSendFollowUp} className="flex gap-2">
              <input
                type="text"
                value={discussionInput}
                onChange={(e) => setDiscussionInput(e.target.value)}
                placeholder="اكتب سؤالك للمستشار الذكي حول هذا القرار..."
                className="flex-1 rounded-xl border border-[#5483B3]/40 bg-[#052659]/50 px-3.5 py-2.5 text-xs text-white placeholder:text-[#7DA0CA] focus:border-[#C1E8FF] focus:outline-none"
              />
              <button
                type="submit"
                disabled={isSendingFollowUp || !discussionInput.trim()}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#C1E8FF] hover:bg-white disabled:opacity-50 px-4 py-2 text-xs font-black text-[#021024] cursor-pointer"
              >
                <Send className="h-3.5 w-3.5" />
                <span>{isSendingFollowUp ? "جاري التحليل..." : "إرسال"}</span>
              </button>
            </form>
          </div>
        )}
      </section>

      {/* ================================================================= */}
      {/* 3. STRICT FINANCIAL SEPARATION: REALIZED BANK CASH vs PROJECTED   */}
      {/* ================================================================= */}
      <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="rounded-3xl border border-[#10B981]/45 bg-[#10B981]/10 p-5 space-y-2 shadow-xl">
          <div className="flex items-center justify-between text-xs font-extrabold text-[#10B981]">
            <span>الربح النقدي المحقق فعلياً في البنك</span>
            <Banknote className="h-5 w-5" />
          </div>
          <div className="text-2xl font-black font-mono tabular-nums text-white">
            {formatMad(snapshot.profitSeparation.realizedBankCashProfitMad)}{" "}
            <span className="text-xs text-[#10B981]">MAD</span>
          </div>
          <p className="text-[11px] text-[#C1E8FF]/85 leading-relaxed">
            الطلبيات المسلمة والمحصّلة فعلياً في البنك ({snapshot.profitSeparation.realizedOrdersCount} طلبية) بعد خصم التكاليف والإعلانات ({formatMad(snapshot.kpis.totalAdSpendMad)} MAD).
          </p>
        </div>

        <div className="rounded-3xl border border-[#F59E0B]/40 bg-[#F59E0B]/10 p-5 space-y-2 shadow-xl">
          <div className="flex items-center justify-between text-xs font-extrabold text-[#F59E0B]">
            <span>الربح الدفتري / المتوقع (Projected)</span>
            <TrendingUp className="h-5 w-5" />
          </div>
          <div className="text-2xl font-black font-mono tabular-nums text-white">
            {formatMad(snapshot.profitSeparation.projectedProfitMad)}{" "}
            <span className="text-xs text-[#F59E0B]">MAD</span>
          </div>
          <p className="text-[11px] text-[#C1E8FF]/85 leading-relaxed">
            مبني على الطلبيات قيد التنفيذ أو الشحن ({snapshot.profitSeparation.projectedOrdersCount} طلبية) — لا يُحتسب سيولة بنكية حتى التحصيل.
          </p>
        </div>

        <div className="rounded-3xl border border-[#EF4444]/40 bg-[#EF4444]/10 p-5 space-y-2 shadow-xl">
          <div className="flex items-center justify-between text-xs font-extrabold text-[#EF4444]">
            <span>الكاش المعلق لدى شركات الشحن</span>
            <Truck className="h-5 w-5" />
          </div>
          <div className="text-2xl font-black font-mono tabular-nums text-white">
            {formatMad(snapshot.profitSeparation.pendingCarrierCashMad)}{" "}
            <span className="text-xs text-[#EF4444]">MAD</span>
          </div>
          <p className="text-[11px] text-[#C1E8FF]/85 leading-relaxed">
            نسبة التحول النقدي البنكي:{" "}
            <span className="font-mono font-bold text-white">
              {snapshot.profitSeparation.cashRealizationRatioPct}%
            </span>{" "}
            • بانتظار التحويل البنكي من شركات التوصيل.
          </p>
        </div>

        <div className="rounded-3xl border border-[#5483B3]/40 bg-[#052659]/50 p-5 space-y-2 shadow-xl">
          <div className="flex items-center justify-between text-xs font-extrabold text-[#C1E8FF]">
            <span>كفاءة الاستحواذ والإعلانات (ROAS / CPA)</span>
            <Target className="h-5 w-5 text-[#7DA0CA]" />
          </div>
          <div className="flex items-baseline gap-3">
            <span className="text-2xl font-black font-mono tabular-nums text-white">
              {snapshot.kpis.roas}x
            </span>
            <span className="text-xs font-mono tabular-nums font-bold text-[#7DA0CA]">
              CPA: {formatMad(snapshot.kpis.cpaMad)} MAD
            </span>
          </div>
          <p className="text-[11px] text-[#7DA0CA] font-mono tabular-nums">
            تأكيد {snapshot.kpis.confirmationRatePct}% • تسليم{" "}
            {snapshot.kpis.deliveryRatePct}% • إرجاع {snapshot.kpis.returnRatePct}%
          </p>
        </div>
      </section>

      {/* ================================================================= */}
      {/* 4. CORE REAL-TIME COHORT & DELIVERY KPI CARDS                     */}
      {/* ================================================================= */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl border border-[#5483B3]/30 bg-[#052659]/35 p-4 space-y-1">
          <span className="text-xs font-bold text-[#7DA0CA]">معدل تكرار الشراء</span>
          <div className="text-2xl font-black font-mono tabular-nums text-[#10B981]">
            {snapshot.kpis.repeatPurchaseRatePct}%
          </div>
          <span className="text-[11px] text-[#7DA0CA]">
            من قاعدة الزبناء الحقيقية (≥ 2 طلبيات)
          </span>
        </div>

        <div className="rounded-2xl border border-[#5483B3]/30 bg-[#052659]/35 p-4 space-y-1">
          <span className="text-xs font-bold text-[#7DA0CA]">
            القيمة الدائمة للعميل (LTV)
          </span>
          <div className="text-2xl font-black font-mono tabular-nums text-white">
            {formatMad(snapshot.kpis.customerLtvMad)}{" "}
            <span className="text-xs text-[#C1E8FF]">MAD</span>
          </div>
          <span className="text-[11px] text-[#7DA0CA]">متوسط الإنفاق التراكمي للعميل</span>
        </div>

        <div className="rounded-2xl border border-[#5483B3]/30 bg-[#052659]/35 p-4 space-y-1">
          <span className="text-xs font-bold text-[#7DA0CA] flex items-center justify-between">
            <span>متوسط مدة التوصيل الوطني</span>
            <Clock className="h-4 w-4 text-[#F59E0B]" />
          </span>
          <div className="text-2xl font-black font-mono tabular-nums text-[#F59E0B]">
            {snapshot.kpis.avgNationalDeliveryHours} ساعة
          </div>
          <span className="text-[11px] text-[#7DA0CA]">
            من لحظة الشحن حتى تأكيد التسليم
          </span>
        </div>

        <div className="rounded-2xl border border-[#5483B3]/30 bg-[#052659]/35 p-4 space-y-1">
          <span className="text-xs font-bold text-[#7DA0CA]">
            نسبة مساهمة الأصناف الأعلى ربحية
          </span>
          <div className="text-2xl font-black font-mono tabular-nums text-[#C1E8FF]">
            {snapshot.kpis.topMarginSkuContributionPct}%
          </div>
          <span className="text-[11px] text-[#7DA0CA]">
            أعلى صنفين من صافي هامش المجموعة
          </span>
        </div>
      </section>

      {/* ================================================================= */}
      {/* 5. INTERACTIVE ANALYTICS TABS (4 FULLY ACTIVATED VIEWS)           */}
      {/* ================================================================= */}
      <section className="rounded-3xl border border-[#5483B3]/30 bg-[#052659]/35 p-5 sm:p-6 space-y-5 shadow-2xl">
        {/* Tab Bar */}
        <div className="flex flex-wrap items-center gap-2 border-b border-[#5483B3]/25 pb-4">
          {[
            {
              id: "forecasting" as const,
              label: "التوقعات الموسمية (30 يوماً)",
              sub: "Predictive Seasonal Projections",
              icon: Calendar,
            },
            {
              id: "profit-matrix" as const,
              label: "مصفوفة ربحية وسرعة الـ SKU",
              sub: "SKU Margin & Velocity Matrix",
              icon: Package,
            },
            {
              id: "geo-heatmap" as const,
              label: "خريطة التوصيل والجهات المغربية",
              sub: "Morocco Delivery Success Map",
              icon: MapPin,
            },
            {
              id: "cohorts" as const,
              label: "مجموعات الاحتفاظ (Cohorts)",
              sub: "12-Month Retention",
              icon: BarChart3,
            },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 rounded-2xl px-4 py-2.5 text-xs font-extrabold transition-all cursor-pointer ${
                  isActive
                    ? "bg-[#C1E8FF] text-[#021024] shadow-lg"
                    : "border border-[#5483B3]/30 bg-[#021024]/70 text-[#7DA0CA] hover:text-[#C1E8FF]"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* TAB 1: Predictive Seasonal Projections (30 Days) */}
        {activeTab === "forecasting" && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-base font-black text-white">
                  توقعات الطلب والمبيعات والمخزون للـ 30 يوماً القادمة
                </h3>
                <p className="text-xs text-[#7DA0CA]">
                  مبنية على وتيرة المبيعات التاريخية الفعلية ومعاملات المواسم المغربية مع هامش ثقة واضح.
                </p>
              </div>
              <span className="rounded-xl border border-[#10B981]/35 bg-[#10B981]/10 px-3 py-1 text-xs font-mono tabular-nums font-bold text-[#10B981]">
                إجمالي الإيراد المتوقع:{" "}
                {formatMad(
                  snapshot.seasonalProjections.reduce(
                    (s, p) => s + p.predictedRevenueMad,
                    0
                  )
                )}{" "}
                MAD
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
              {snapshot.seasonalProjections.map((proj) => {
                const barWidth = Math.round(
                  (proj.predictedRevenueMad / maxProjectedRevenue) * 100
                );
                return (
                  <div
                    key={proj.weekLabel}
                    className="rounded-2xl border border-[#5483B3]/30 bg-[#021024]/80 p-4 flex flex-col justify-between gap-3"
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="font-bold text-[#C1E8FF]">
                          {proj.weekLabel}
                        </span>
                        <span className="rounded-full border border-[#10B981]/40 bg-[#10B981]/15 px-2 py-0.5 font-mono tabular-nums font-bold text-[#10B981]">
                          ثقة {proj.confidencePct}%
                        </span>
                      </div>
                      <div className="text-xs font-extrabold text-white">
                        {proj.periodLabel}
                      </div>
                      <div className="text-lg font-black font-mono tabular-nums text-[#C1E8FF]">
                        {formatMad(proj.predictedRevenueMad)} MAD
                      </div>
                      <div className="h-2 w-full rounded-full bg-[#052659] overflow-hidden">
                        <div
                          className="h-full rounded-full bg-gradient-to-l from-[#10B981] to-[#5483B3]"
                          style={{ width: `${barWidth}%` }}
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5 border-t border-[#5483B3]/20 pt-2.5 text-[11px]">
                      <div className="flex justify-between font-mono tabular-nums">
                        <span className="text-[#7DA0CA]">الطلبيات المتوقعة:</span>
                        <span className="font-bold text-white">
                          {proj.predictedOrders} طلبية
                        </span>
                      </div>
                      <div className="flex justify-between font-mono tabular-nums">
                        <span className="text-[#7DA0CA]">المخزون المطلوب:</span>
                        <span className="font-bold text-[#F59E0B]">
                          {proj.recommendedStockUnits} وحدة
                        </span>
                      </div>
                      <div className="text-[10px] font-bold text-[#10B981]">
                        {proj.seasonalFactor}
                      </div>
                      <p className="text-[11px] text-[#7DA0CA] leading-relaxed">
                        {proj.assumption}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 2: SKU Margin & Velocity Matrix */}
        {activeTab === "profit-matrix" && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-black text-white">
                  مصفوفة سرعة الدوران وهامش الربح الصافي لكل SKU (MAD)
                </h3>
                <p className="text-xs text-[#7DA0CA]">
                  صافي الهامش بعد خصم تكلفة البضاعة COGS، الشحن والمرتجعات، وتكلفة الإعلانات المخصصة لكل صنف.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                {(
                  ["ALL", "STAR", "CASH_COW", "VOLUME_TRAP", "WATCHLIST"] as const
                ).map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => setSkuQuadrantFilter(q)}
                    className={`rounded-xl px-3 py-1.5 text-[11px] font-extrabold cursor-pointer ${
                      skuQuadrantFilter === q
                        ? "bg-[#C1E8FF] text-[#021024]"
                        : "border border-[#5483B3]/35 bg-[#021024]/70 text-[#7DA0CA] hover:text-white"
                    }`}
                  >
                    {q === "ALL" ? "الكل" : QUADRANT_META[q].labelAr}
                  </button>
                ))}
              </div>
            </div>

            <div className="overflow-x-auto rounded-2xl border border-[#5483B3]/25 bg-[#021024]/80">
              <table className="w-full text-xs text-start">
                <thead>
                  <tr className="border-b border-[#5483B3]/25 bg-[#052659]/60 text-[#7DA0CA] font-bold">
                    <th className="py-3 px-3 text-start">SKU / المنتج</th>
                    <th className="py-3 px-3 text-end">الدوران (وحدة/30ي)</th>
                    <th className="py-3 px-3 text-end">الإيراد (MAD)</th>
                    <th className="py-3 px-3 text-end">COGS</th>
                    <th className="py-3 px-3 text-end">الشحن والمرتجعات</th>
                    <th className="py-3 px-3 text-end">الإعلانات</th>
                    <th className="py-3 px-3 text-end">الهامش الصافي (MAD)</th>
                    <th className="py-3 px-3 text-center">تغطية المخزون</th>
                    <th className="py-3 px-3 text-center">التصنيف</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#5483B3]/15 font-mono tabular-nums">
                  {filteredSkus.map((sku) => {
                    const qMeta = QUADRANT_META[sku.quadrant];
                    return (
                      <tr
                        key={sku.sku}
                        className="hover:bg-[#052659]/40 transition-colors"
                      >
                        <td className="py-3 px-3 font-sans">
                          <div className="font-mono font-black text-white">
                            {sku.sku}
                          </div>
                          <div className="text-[11px] text-[#7DA0CA]">
                            {sku.productName} • {sku.brand}
                          </div>
                        </td>
                        <td className="py-3 px-3 text-end font-bold text-white">
                          {sku.velocityPer30d}
                        </td>
                        <td className="py-3 px-3 text-end text-[#C1E8FF]">
                          {formatMad(sku.revenueMad)}
                        </td>
                        <td className="py-3 px-3 text-end text-[#7DA0CA]">
                          -{formatMad(sku.cogsMad)}
                        </td>
                        <td className="py-3 px-3 text-end text-[#F59E0B]">
                          -{formatMad(sku.shippingAndReturnCostMad)}
                        </td>
                        <td className="py-3 px-3 text-end text-[#EF4444]">
                          -{formatMad(sku.adSpendAllocatedMad)}
                        </td>
                        <td className="py-3 px-3 text-end">
                          <div
                            className={`font-black ${
                              sku.netMarginPct >= 25
                                ? "text-[#10B981]"
                                : sku.netMarginPct >= 12
                                ? "text-[#F59E0B]"
                                : "text-[#EF4444]"
                            }`}
                          >
                            {formatMad(sku.netMarginMad)}
                          </div>
                          <div className="text-[10px] text-[#7DA0CA]">
                            {sku.netMarginPct}%
                          </div>
                        </td>
                        <td className="py-3 px-3 text-center">
                          <span
                            className={`rounded-lg px-2 py-0.5 text-[11px] font-bold ${
                              sku.daysOfCover <= 18
                                ? "bg-[#EF4444]/15 text-[#EF4444]"
                                : "bg-[#052659] text-[#C1E8FF]"
                            }`}
                          >
                            {sku.daysOfCover} يوم
                          </span>
                        </td>
                        <td className="py-3 px-3 text-center font-sans">
                          <span
                            className={`inline-flex rounded-full border px-2.5 py-0.5 text-[10px] font-extrabold ${qMeta.badgeClass}`}
                          >
                            {qMeta.labelAr}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 3: Morocco Delivery Success Map & Carriers Comparison */}
        {activeTab === "geo-heatmap" && (
          <div className="space-y-6">
            {/* Regional Heatmap Grid */}
            <div className="space-y-3">
              <h3 className="text-base font-black text-white">
                خريطة نجاح التوصيل حسب الجهات الاقتصادية المغربية
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                {snapshot.geoRegions.map((reg) => {
                  const rateColor =
                    reg.deliveryRatePct >= 90
                      ? "text-[#10B981] border-[#10B981]/40"
                      : reg.deliveryRatePct >= 85
                      ? "text-[#F59E0B] border-[#F59E0B]/40"
                      : "text-[#EF4444] border-[#EF4444]/40";
                  return (
                    <div
                      key={reg.regionId}
                      className={`rounded-2xl border bg-[#021024]/85 p-4 space-y-3 ${rateColor}`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="text-sm font-black text-white">
                            {reg.regionNameAr}
                          </div>
                          <div className="text-[11px] text-[#7DA0CA]">
                            {reg.topCities.join(" • ")}
                          </div>
                        </div>
                        <span className="font-mono tabular-nums text-sm font-black">
                          {reg.deliveryRatePct}% تسليم
                        </span>
                      </div>

                      <div className="grid grid-cols-2 gap-2 text-[11px] font-mono tabular-nums">
                        <div className="rounded-xl bg-[#052659]/45 p-2">
                          <span className="block text-[#7DA0CA] font-sans">
                            نسبة التأكيد
                          </span>
                          <span className="font-bold text-white">
                            {reg.confirmationRatePct}%
                          </span>
                        </div>
                        <div className="rounded-xl bg-[#052659]/45 p-2">
                          <span className="block text-[#7DA0CA] font-sans">
                            متوسط ساعات التوصيل
                          </span>
                          <span className="font-bold text-[#C1E8FF]">
                            {reg.avgTransitHours} ساعة
                          </span>
                        </div>
                        <div className="rounded-xl bg-[#052659]/45 p-2">
                          <span className="block text-[#7DA0CA] font-sans">
                            مدة استرجاع الكاش
                          </span>
                          <span className="font-bold text-[#F59E0B]">
                            {reg.codRecoveryDays} أيام
                          </span>
                        </div>
                        <div className="rounded-xl bg-[#052659]/45 p-2">
                          <span className="block text-[#7DA0CA] font-sans">
                            حجم المبيعات
                          </span>
                          <span className="font-bold text-[#10B981]">
                            {formatMad(reg.salesVolumeMad)} DH
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Carriers Comparison Table (Digylog, Ozone Express, Aramex, Mlahfna Fleet) */}
            <div className="space-y-3">
              <h3 className="text-base font-black text-white">
                مقارنة أداء شركات الشحن (Digylog • Ozone Express • Aramex • Mlahfna Fleet)
              </h3>
              <div className="overflow-x-auto rounded-2xl border border-[#5483B3]/25 bg-[#021024]/80">
                <table className="w-full text-xs text-start">
                  <thead>
                    <tr className="border-b border-[#5483B3]/25 bg-[#052659]/60 text-[#7DA0CA] font-bold">
                      <th className="py-3 px-3 text-start">شركة الشحن</th>
                      <th className="py-3 px-3 text-end">الطلبيات</th>
                      <th className="py-3 px-3 text-end">نسبة التأكيد</th>
                      <th className="py-3 px-3 text-end">نسبة التسليم</th>
                      <th className="py-3 px-3 text-end">متوسط ساعات التوصيل</th>
                      <th className="py-3 px-3 text-end">استرجاع الكاش COD</th>
                      <th className="py-3 px-3 text-end">كاش معلق (MAD)</th>
                      <th className="py-3 px-3 text-end">محصّل بالبنك (MAD)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#5483B3]/15 font-mono tabular-nums">
                    {snapshot.carriers.map((c) => (
                      <tr
                        key={c.carrierKey}
                        className="hover:bg-[#052659]/40 transition-colors"
                      >
                        <td className="py-3 px-3 font-sans font-black text-white">
                          {c.carrierName}
                        </td>
                        <td className="py-3 px-3 text-end text-white">
                          {c.totalOrders}
                        </td>
                        <td className="py-3 px-3 text-end text-[#C1E8FF]">
                          {c.confirmationRatePct}%
                        </td>
                        <td
                          className={`py-3 px-3 text-end font-black ${
                            c.deliveryRatePct >= 90
                              ? "text-[#10B981]"
                              : c.deliveryRatePct >= 84
                              ? "text-[#F59E0B]"
                              : "text-[#EF4444]"
                          }`}
                        >
                          {c.deliveryRatePct}%
                        </td>
                        <td className="py-3 px-3 text-end text-[#C1E8FF]">
                          {c.avgTransitHours}h
                        </td>
                        <td className="py-3 px-3 text-end text-[#F59E0B]">
                          {c.codRecoveryDays} أيام
                        </td>
                        <td className="py-3 px-3 text-end font-bold text-[#EF4444]">
                          {formatMad(c.pendingCashMad)}
                        </td>
                        <td className="py-3 px-3 text-end font-bold text-[#10B981]">
                          {formatMad(c.settledCashMad)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: 12-Month Retention Cohorts */}
        {activeTab === "cohorts" && (
          <div className="space-y-3">
            <h3 className="text-base font-black text-white">
              تحليل مجموعات الاحتفاظ بالعملاء (Retention Cohorts)
            </h3>
            <div className="overflow-x-auto rounded-2xl border border-[#5483B3]/25 bg-[#021024]/80">
              <table className="w-full text-xs text-center font-mono tabular-nums">
                <thead>
                  <tr className="border-b border-[#5483B3]/25 bg-[#052659]/60 text-[#7DA0CA] font-sans font-bold">
                    <th className="py-3 px-3 text-start">شهر الاستحواذ</th>
                    <th className="py-3 px-3">الزبناء</th>
                    <th className="py-3 px-3">الشهر 0</th>
                    <th className="py-3 px-3">الشهر 1</th>
                    <th className="py-3 px-3">الشهر 2</th>
                    <th className="py-3 px-3">الشهر 3</th>
                    <th className="py-3 px-3">الشهر 6</th>
                    <th className="py-3 px-3 text-end">متوسط LTV (MAD)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#5483B3]/15">
                  {snapshot.cohorts.map((row) => (
                    <tr key={row.cohortMonth} className="hover:bg-[#052659]/35">
                      <td className="py-2.5 px-3 text-start font-bold text-white">
                        {row.cohortMonth}
                      </td>
                      <td className="py-2.5 px-3 text-[#C1E8FF]">
                        {row.customersCount}
                      </td>
                      {[row.m0Pct, row.m1Pct, row.m2Pct, row.m3Pct, row.m6Pct].map(
                        (pct, idx) => (
                          <td key={idx} className="py-2.5 px-2">
                            {pct > 0 ? (
                              <span
                                className="inline-block w-14 rounded-lg py-1 font-bold text-white"
                                style={{
                                  backgroundColor: `rgba(16, 185, 129, ${Math.max(
                                    0.15,
                                    pct / 100
                                  )})`,
                                }}
                              >
                                {pct}%
                              </span>
                            ) : (
                              <span className="text-[#5483B3]/50">—</span>
                            )}
                          </td>
                        )
                      )}
                      <td className="py-2.5 px-3 text-end font-black text-[#10B981]">
                        {formatMad(row.avgLtvMad)} MAD
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </section>

      {/* Security & Architecture Footer Badge */}
      <footer className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#7DA0CA] px-1">
        <span className="flex items-center gap-1.5">
          <ShieldCheck className="h-3.5 w-3.5 text-[#10B981]" />
          <span>
            محرك القرارات يعمل حصراً عبر الخادم (POST /api/ai/bi-advisor) مع تحقق Zod وتخزين مؤقت لمدة 6 ساعات
          </span>
        </span>
        <span className="flex items-center gap-1.5 font-mono tabular-nums">
          <Layers className="h-3.5 w-3.5 text-[#5483B3]" />
          <span>MLAHFNA SARL AU • BI Engine v2.0</span>
        </span>
      </footer>
    </div>
  );
}
