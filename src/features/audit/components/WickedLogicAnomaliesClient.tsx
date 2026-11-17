"use client";

import { useState, useTransition } from "react";
import {
  AlertTriangle,
  ShieldAlert,
  Sparkles,
  MessageSquare,
  Tag,
  Lock,
  CheckCircle2,
  RefreshCw,
  Send,
  Flame,
  TrendingDown,
  Truck,
  UserCheck,
  KeyRound,
} from "lucide-react";
import { AppShell } from "@/components/shared/layout/AppShell";
import {
  runPredictiveReplenishmentAction,
  confirmBranchOrderDispatchAction,
  applyDynamicPricing,
  runRedTeamAnomalyDetectionCron,
  acknowledgeAnomalyAction,
  initiateDualAuthRequestAction,
  executeDualAuthCheckerAction,
  processWhatsAppCLevelMessage,
} from "@/features/audit/actions";
import {
  MOROCCAN_SEASON_LABELS,
  type MoroccanSeasonType,
} from "@/features/audit/schemas";

export interface SerializedAnomaly {
  id: string;
  anomalyCode: string;
  type:
    | "CASHIER_RETURN_SPIKE"
    | "MASSIVE_CASH_DIFFERENCE"
    | "UNJUSTIFIED_STOCK_ADJUSTMENT";
  severity: "HIGH" | "CRITICAL";
  subjectLabel: string;
  branchName: string;
  titleAr: string;
  titleFr: string;
  descriptionAr: string;
  descriptionFr: string;
  observedValue: number;
  normalBaseline: number;
  unit: string;
  isAcknowledged: boolean;
  detectedAtIso: string;
}

export interface SerializedBranchOrder {
  id: string;
  orderCode: string;
  branchName: string;
  productName: string;
  requestedQty: number;
  daysUntilStockout: number;
  seasonContext: MoroccanSeasonType;
  seasonMultiplier: number;
  status: string;
  darijaAlertMessage: string;
}

export interface SerializedProductPricing {
  id: string;
  sku: string;
  name: string;
  nameAr: string;
  basePosPriceMad: number;
  currentPosPriceMad: number;
  discountPct: number;
  isDynamicDiscountActive: boolean;
  totalStock: number;
  highStockThreshold: number;
  lowStockThreshold: number;
  daysSinceLastSale: number;
}

export interface SerializedPurchaseOrder {
  id: string;
  poNumber: string;
  supplierName: string;
  description: string;
  totalAmountMad: number;
  status: string;
  approvedBy: string | null;
  approvedVia: string | null;
  approvedAtIso: string | null;
}

export interface SerializedWhatsAppLog {
  id: string;
  senderPhone: string;
  incomingMessage: string;
  replyMessage: string;
  commandType: string;
  createdAtIso: string;
}

export interface SerializedDualAuthRequest {
  id: string;
  requestCode: string;
  actionType: "DESTROY_STOCK" | "EDIT_CLOSED_INVOICE";
  targetCode: string;
  targetTitle: string;
  reason: string;
  impactAmountMad: number;
  impactQty: number;
  status: "PENDING_DUAL_AUTH" | "EXECUTED" | "REJECTED";
  makerEmail: string;
  makerName: string;
  checkerEmail: string | null;
  checkerName: string | null;
  executedAtIso: string | null;
}

export interface WickedLogicAnomaliesClientProps {
  anomalies: SerializedAnomaly[];
  branchOrders: SerializedBranchOrder[];
  products: SerializedProductPricing[];
  purchaseOrders: SerializedPurchaseOrder[];
  whatsappLogs: SerializedWhatsAppLog[];
  dualAuthRequests: SerializedDualAuthRequest[];
  todaySalesTotalMad: number;
}

export function WickedLogicAnomaliesClient({
  anomalies,
  branchOrders,
  products,
  purchaseOrders,
  whatsappLogs,
  dualAuthRequests,
  todaySalesTotalMad,
}: WickedLogicAnomaliesClientProps) {
  const [isPending, startTransition] = useTransition();
  const [bannerNotice, setBannerNotice] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  // 1. Predictive Replenishment State
  const [selectedSeason, setSelectedSeason] =
    useState<MoroccanSeasonType>("RAMADAN");

  // 2. WhatsApp C-Level Bot State
  const [waMessage, setWaMessage] = useState("مبيعات اليوم");
  const waPhone = "+212600000001";

  // 5. Dual-Auth Maker & Checker State
  const [makerActionType, setMakerActionType] = useState<
    "DESTROY_STOCK" | "EDIT_CLOSED_INVOICE"
  >("DESTROY_STOCK");
  const [makerTargetCode, setMakerTargetCode] = useState("LOT-DAMAGED-204");
  const [makerTargetTitle, setMakerTargetTitle] = useState(
    "إتلاف مخزون تالف بقسم النسيج (30 وحدة)"
  );
  const [makerReason, setMakerReason] = useState(
    "تلف موثق بتقرير الفحص المخبري رقم QC-908"
  );
  const [checkerEmailById, setCheckerEmailById] = useState<
    Record<string, string>
  >({});
  const [checkerPassById, setCheckerPassById] = useState<
    Record<string, string>
  >({});

  function handleRunAnomalyCron() {
    startTransition(async () => {
      const res = await runRedTeamAnomalyDetectionCron();
      if (res.success) {
        setBannerNotice({
          type: "success",
          text: `تم تشغيل فحص الفريق الأحمر (Red Team Anti-Fraud): تم رصد ${res.data.anomaliesDetected} حالات شذوذ حرجة.`,
        });
      } else {
        setBannerNotice({ type: "error", text: res.error });
      }
    });
  }

  function handleAcknowledgeAnomaly(anomalyId: string) {
    startTransition(async () => {
      const res = await acknowledgeAnomalyAction({ anomalyId });
      if (res.success) {
        setBannerNotice({
          type: "success",
          text: "تم توثيق المراجعة الأمنية للتنبيه في سجل التدقيق.",
        });
      } else {
        setBannerNotice({ type: "error", text: res.error });
      }
    });
  }

  function handleRunReplenishment() {
    startTransition(async () => {
      const res = await runPredictiveReplenishmentAction({
        season: selectedSeason,
        stockoutWarningDays: 7,
      });
      if (res.success) {
        setBannerNotice({
          type: "success",
          text: `تم تشغيل الذكاء التنبؤي للمخزون (${MOROCCAN_SEASON_LABELS[selectedSeason].ar}) — تم توليد/تحديث ${res.data.draftOrdersCreated} طلبية فرع مسودة (Draft BranchOrder).`,
        });
      } else {
        setBannerNotice({ type: "error", text: res.error });
      }
    });
  }

  function handleDispatchBranchOrder(orderId: string) {
    startTransition(async () => {
      const res = await confirmBranchOrderDispatchAction({ orderId });
      if (res.success) {
        setBannerNotice({
          type: "success",
          text: `تم إرسال الطلبية ${res.data.orderCode} إلى المخزن المركزي بنجاح!`,
        });
      } else {
        setBannerNotice({ type: "error", text: res.error });
      }
    });
  }

  function handleApplyDynamicPricing() {
    startTransition(async () => {
      const res = await applyDynamicPricing({
        inactivityDaysThreshold: 60,
        discountRatePct: 15,
      });
      if (res.success) {
        setBannerNotice({
          type: "success",
          text: `تم تنفيذ محرك التسعير الديناميكي: تطبيق تخفيض 15% على ${res.data.discountsAppliedCount} منتج راكد، وإلغاء التخفيض عن ${res.data.discountsRemovedCount} منتج منخفض المخزون.`,
        });
      } else {
        setBannerNotice({ type: "error", text: res.error });
      }
    });
  }

  function handleSendWhatsAppCommand(presetMessage?: string) {
    const textToSend = presetMessage ?? waMessage;
    startTransition(async () => {
      const res = await processWhatsAppCLevelMessage({
        from: waPhone,
        message: textToSend,
        senderRole: "SUPER_ADMIN",
      });
      if (res.success) {
        setBannerNotice({
          type: "success",
          text: `رد بوت واتساب القيادة العليا: ${res.data.reply.replace(/\n/g, " | ")}`,
        });
      } else {
        setBannerNotice({ type: "error", text: res.error });
      }
    });
  }

  function handleCreateDualAuth() {
    startTransition(async () => {
      const res = await initiateDualAuthRequestAction({
        actionType: makerActionType,
        targetCode: makerTargetCode,
        targetTitle: makerTargetTitle,
        reason: makerReason,
        impactAmountMad: 38500,
        impactQty: 30,
        makerEmail: "manager.a@mlahfna.ma",
        makerName: "المدير الأول: مولاي هشام العلوي (Maker)",
        makerRole: "MANAGER",
      });
      if (res.success) {
        setBannerNotice({
          type: "success",
          text: `تم تعليق العملية برمز ${res.data.requestCode} في حالة PENDING_DUAL_AUTH بانتظار مصادقة المدير الثاني (User B).`,
        });
      } else {
        setBannerNotice({ type: "error", text: res.error });
      }
    });
  }

  function handleApproveDualAuth(requestId: string) {
    const checkerEmail =
      checkerEmailById[requestId] ?? "manager.b@mlahfna.ma";
    const checkerPassword =
      checkerPassById[requestId] ?? "ManagerB#2026";

    startTransition(async () => {
      const res = await executeDualAuthCheckerAction({
        requestId,
        checkerEmail,
        checkerPassword,
      });
      if (res.success) {
        setBannerNotice({
          type: "success",
          text: `تم التحقق من بيانات اعتماد المدير الثاني (${res.data.checkerName}) وتنفيذ العملية ${res.data.requestCode} بنجاح!`,
        });
      } else {
        setBannerNotice({ type: "error", text: res.error });
      }
    });
  }

  return (
    <AppShell>
      <div className="space-y-8" dir="rtl">
        {/* Top Flashing Red Team War Room Header */}
        <section className="relative overflow-hidden rounded-2xl border-2 border-red-500/80 bg-gradient-to-l from-red-950/90 via-slate-950 to-slate-900 p-6 shadow-2xl shadow-red-950/50">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 rounded-full bg-red-500/20 border border-red-400/50 px-3.5 py-1 text-xs font-bold text-red-200 animate-pulse">
                <span className="h-2.5 w-2.5 rounded-full bg-red-500 animate-ping" />
                <Flame className="h-4 w-4 text-red-400" />
                OMEGA-1 WICKED LOGIC & RED TEAM ANTI-FRAUD COMMAND CENTER
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                غرفة عمليات الذكاء الخارق ومكافحة الاحتيال (Phase 8: Wicked Logic)
              </h1>
              <p className="text-sm text-slate-300 max-w-3xl">
                رصد فوري للشذوذ المالي والاختلاسات (Red Team)، التنبؤ الذكي بالمخزون حسب المواسم المغربية (رمضان، الأعياد، الصيف)، التسعير الديناميكي التلقائي، بوت واتساب القيادة العليا، والمصادقة الثنائية الصارمة (Maker-Checker).
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                disabled={isPending}
                onClick={handleRunAnomalyCron}
                className="inline-flex items-center gap-2 rounded-xl bg-red-600 hover:bg-red-500 disabled:opacity-50 px-4 py-2.5 text-xs font-bold text-white shadow-lg shadow-red-600/30 transition-all cursor-pointer"
              >
                <RefreshCw
                  className={`h-4 w-4 ${isPending ? "animate-spin" : ""}`}
                />
                تشغيل فحص الفريق الأحمر (Red Team Scan)
              </button>
            </div>
          </div>

          {bannerNotice && (
            <div
              className={`mt-4 rounded-xl border px-4 py-3 text-xs font-semibold flex items-center justify-between ${
                bannerNotice.type === "success"
                  ? "bg-emerald-950/90 border-emerald-500/50 text-emerald-200"
                  : "bg-red-950/90 border-red-500/60 text-red-200"
              }`}
            >
              <span>{bannerNotice.text}</span>
              <button
                type="button"
                onClick={() => setBannerNotice(null)}
                className="text-slate-400 hover:text-white ms-4"
              >
                ✕
              </button>
            </div>
          )}
        </section>

        {/* =====================================================================
            SECTION 4: RED TEAM ANOMALY DETECTION (FLASHING RED ALERTS)
           ===================================================================== */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <ShieldAlert className="h-6 w-6 text-red-400 animate-bounce" />
              <h2 className="text-lg font-bold text-white">
                تنبيهات الفريق الأحمر لكشف الاحتيال والتلاعب (Red Team Anomaly Detection)
              </h2>
            </div>
            <span className="rounded-full bg-red-500/20 border border-red-500/40 px-3 py-1 text-xs font-bold text-red-300 animate-pulse">
              {anomalies.length} تنبيهات حمراء حرجة نشطة
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {anomalies.map((anomaly) => (
              <div
                key={anomaly.id}
                className="relative rounded-2xl border-2 border-red-500/70 bg-red-950/35 p-5 shadow-xl shadow-red-950/40 flex flex-col justify-between"
              >
                {/* Flashing Red Indicator */}
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div className="inline-flex items-center gap-2 rounded-lg bg-red-600/30 border border-red-400/50 px-2.5 py-1 text-[11px] font-extrabold text-red-200 animate-pulse">
                    <span className="h-2 w-2 rounded-full bg-red-400 animate-ping" />
                    ALERT: {anomaly.type}
                  </div>
                  <span className="font-mono text-[11px] text-red-300 bg-red-950/80 px-2 py-0.5 rounded border border-red-800">
                    {anomaly.anomalyCode}
                  </span>
                </div>

                <div className="space-y-2">
                  <h3 className="text-base font-extrabold text-white flex items-center gap-2">
                    <AlertTriangle className="h-4 w-4 text-red-400 shrink-0" />
                    {anomaly.titleAr}
                  </h3>
                  <p className="text-xs text-red-100/90 leading-relaxed">
                    {anomaly.descriptionAr}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-red-800/50 space-y-2 text-xs">
                  <div className="flex items-center justify-between text-slate-300">
                    <span>الفرع / النقطة:</span>
                    <span className="font-bold text-white">
                      {anomaly.branchName}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-slate-300">
                    <span>القيمة المرصودة مقابل الطبيعي:</span>
                    <span className="font-mono font-bold text-red-300">
                      {anomaly.observedValue} {anomaly.unit} (الطبيعي &lt;{" "}
                      {anomaly.normalBaseline} {anomaly.unit})
                    </span>
                  </div>
                  <div className="pt-2 flex items-center justify-between">
                    <span className="text-[11px] text-slate-400">
                      {anomaly.detectedAtIso}
                    </span>
                    <button
                      type="button"
                      disabled={isPending || anomaly.isAcknowledged}
                      onClick={() => handleAcknowledgeAnomaly(anomaly.id)}
                      className="rounded-lg bg-red-500/20 hover:bg-red-500/40 border border-red-400/40 px-3 py-1 text-[11px] font-bold text-red-200 disabled:opacity-50 cursor-pointer"
                    >
                      {anomaly.isAcknowledged
                        ? "تمت المراجعة الأمنية ✓"
                        : "تجميد الجلسة وتوثيق التحقيق"}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* =====================================================================
            SECTION 1: PREDICTIVE REPLENISHMENT AI (MOROCCAN CONTEXT)
           ===================================================================== */}
        <section className="rounded-2xl border border-slate-800 bg-slate-900/80 p-6 space-y-5">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-emerald-400 text-xs font-bold">
                <Sparkles className="h-4 w-4" />
                1. PREDICTIVE REPLENISHMENT AI (MOROCCAN SEASONAL CONTEXT)
              </div>
              <h2 className="text-lg font-bold text-white">
                الذكاء الاصطناعي للتزويد التنبؤي للفروع (رمضان، الأعياد، الصيف)
              </h2>
              <p className="text-xs text-slate-400">
                يحلل سرعة المبيعات التاريخية للفرع مع معاملات المواسم المغربية ويولد تلقائياً طلبية مسودة (Draft BranchOrder) مع تنبيه بالدارجة المغربية لمدير الفرع.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <select
                value={selectedSeason}
                onChange={(e) =>
                  setSelectedSeason(e.target.value as MoroccanSeasonType)
                }
                aria-label="الموسم المغربي"
                className="rounded-xl bg-slate-950 border border-slate-700 px-3 py-2 text-xs text-white"
              >
                <option value="RAMADAN">شهر رمضان المبارك (×1.85)</option>
                <option value="EID_AL_FITR">عيد الفطر السعيد (×2.20)</option>
                <option value="EID_AL_ADHA">عيد الأضحى المبارك (×1.75)</option>
                <option value="SUMMER">موسم الصيف والأعراس (×1.60)</option>
                <option value="REGULAR">الأيام العادية (×1.00)</option>
              </select>

              <button
                type="button"
                disabled={isPending}
                onClick={handleRunReplenishment}
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 px-4 py-2 text-xs font-bold text-white cursor-pointer"
              >
                <Sparkles className="h-4 w-4" />
                تشغيل التنبؤ وتوليد الطلبيات
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {branchOrders.map((bo) => (
              <div
                key={bo.id}
                className="rounded-xl border border-[#EF4444]/40 bg-[#EF4444]/20 p-4 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold text-[#EF4444]">
                    {bo.orderCode} — {bo.branchName}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                      bo.status === "DRAFT"
                        ? "bg-[#EF4444]/20 text-[#EF4444] border border-[#EF4444]/40"
                        : "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40"
                    }`}
                  >
                    {bo.status === "DRAFT"
                      ? "Draft BranchOrder"
                      : "أُرسلت للمخزن المركزي ✓"}
                  </span>
                </div>

                {/* Exact Moroccan Darija Alert */}
                <div className="rounded-lg bg-slate-950/90 border border-[#EF4444]/30 p-3 text-sm font-bold text-[#EF4444] leading-relaxed">
                  &ldquo;{bo.darijaAlertMessage}&rdquo;
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-300">
                  <span>
                    الكمية المقترحة:{" "}
                    <strong className="text-white">{bo.requestedQty} وحدة</strong>{" "}
                    | معامل الموسم:{" "}
                    <strong className="text-emerald-400">
                      ×{bo.seasonMultiplier}
                    </strong>
                  </span>

                  {bo.status === "DRAFT" && (
                    <button
                      type="button"
                      disabled={isPending}
                      onClick={() => handleDispatchBranchOrder(bo.id)}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#EF4444] hover:bg-[#EF4444]/15 px-3 py-1.5 text-xs font-bold text-slate-950 cursor-pointer"
                    >
                      <Truck className="h-3.5 w-3.5" />
                      نعم، صيفط الطلبية للمخزن المركزي
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* =====================================================================
            SECTION 2 & 3: WHATSAPP C-LEVEL BOT & DYNAMIC PRICING ENGINE
           ===================================================================== */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* 2. WhatsApp C-Level Bot */}
          <section className="rounded-2xl border border-slate-800 bg-slate-900/80 p-6 space-y-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-emerald-400 text-xs font-bold">
                <MessageSquare className="h-4 w-4" />
                2. WHATSAPP C-LEVEL BOT (/api/webhooks/whatsapp)
              </div>
              <h2 className="text-lg font-bold text-white">
                بوت واتساب القيادة العليا (Super Admin WhatsApp Webhook)
              </h2>
              <p className="text-xs text-slate-400">
                أرسل &ldquo;مبيعات اليوم&rdquo; للحصول على إجمالي مبيعات الفروع ({todaySalesTotalMad.toLocaleString("en-US")} MAD)، أو &ldquo;وافق على PO-123&rdquo; للمصادقة الفورية على أمر الشراء.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                disabled={isPending}
                onClick={() => {
                  setWaMessage("مبيعات اليوم");
                  handleSendWhatsAppCommand("مبيعات اليوم");
                }}
                className="rounded-lg bg-emerald-950 hover:bg-emerald-900 border border-emerald-500/40 px-3 py-1.5 text-xs font-bold text-emerald-300 cursor-pointer"
              >
                إرسال سريع: &ldquo;مبيعات اليوم&rdquo;
              </button>
              <button
                type="button"
                disabled={isPending}
                onClick={() => {
                  setWaMessage("وافق على PO-123");
                  handleSendWhatsAppCommand("وافق على PO-123");
                }}
                className="rounded-lg bg-emerald-950 hover:bg-emerald-900 border border-emerald-500/40 px-3 py-1.5 text-xs font-bold text-emerald-300 cursor-pointer"
              >
                إرسال سريع: &ldquo;وافق على PO-123&rdquo;
              </button>
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                value={waMessage}
                onChange={(e) => setWaMessage(e.target.value)}
                placeholder="اكتب أمر واتساب (مثال: مبيعات اليوم أو وافق على PO-123)"
                className="flex-1 rounded-xl bg-slate-950 border border-slate-700 px-3.5 py-2 text-xs text-white"
              />
              <button
                type="button"
                disabled={isPending}
                onClick={() => handleSendWhatsAppCommand()}
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 px-4 py-2 text-xs font-bold text-white cursor-pointer"
              >
                <Send className="h-3.5 w-3.5" />
                إرسال
              </button>
            </div>

            {/* Purchase Orders Status */}
            <div className="space-y-2 pt-2">
              <p className="text-xs font-semibold text-slate-300">
                أوامر الشراء المرتبطة بالبوت (Purchase Orders):
              </p>
              {purchaseOrders.map((po) => (
                <div
                  key={po.id}
                  className="flex items-center justify-between rounded-xl bg-slate-950/80 border border-slate-800 px-3.5 py-2.5 text-xs"
                >
                  <div>
                    <span className="font-mono font-bold text-white">
                      {po.poNumber}
                    </span>{" "}
                    — <span className="text-slate-300">{po.supplierName}</span>
                    <p className="text-[11px] text-slate-400">
                      {po.description} ({po.totalAmountMad.toLocaleString("en-US")}{" "}
                      MAD)
                    </p>
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                      po.status === "APPROVED"
                        ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40"
                        : "bg-[#EF4444]/20 text-[#EF4444] border border-[#EF4444]/40"
                    }`}
                  >
                    {po.status}
                  </span>
                </div>
              ))}
            </div>

            {/* Recent WhatsApp Webhook Logs */}
            {whatsappLogs.length > 0 && (
              <div className="space-y-2 pt-2">
                <p className="text-xs font-semibold text-slate-300">
                  سجل رسائل الويبهوك الأخيرة:
                </p>
                {whatsappLogs.slice(0, 2).map((log) => (
                  <div
                    key={log.id}
                    className="rounded-xl bg-slate-950 border border-slate-800 p-3 text-xs space-y-1"
                  >
                    <div className="flex justify-between text-[11px] text-slate-400">
                      <span>من: {log.senderPhone}</span>
                      <span>الأمر: {log.incomingMessage}</span>
                    </div>
                    <p className="text-emerald-300 whitespace-pre-line text-[11px]">
                      {log.replyMessage}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* 3. Dynamic Pricing Engine */}
          <section className="rounded-2xl border border-slate-800 bg-slate-900/80 p-6 space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-[#EF4444] text-xs font-bold">
                  <Tag className="h-4 w-4" />
                  3. DYNAMIC PRICING ENGINE — applyDynamicPricing()
                </div>
                <h2 className="text-lg font-bold text-white">
                  محرك التسعير الديناميكي التلقائي لنقطة البيع (POS)
                </h2>
                <p className="text-xs text-slate-400">
                  إذا كان المخزون مرتفعاً ولم يُبع المنتج منذ 60 يوماً يتم تطبيق تخفيض 15% تلقائياً. وإذا انخفض المخزون يتم إلغاء التخفيض فوراً.
                </p>
              </div>

              <button
                type="button"
                disabled={isPending}
                onClick={handleApplyDynamicPricing}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#EF4444] hover:bg-[#EF4444] px-3.5 py-2 text-xs font-bold text-white shrink-0 cursor-pointer"
              >
                <TrendingDown className="h-4 w-4" />
                تشغيل applyDynamicPricing()
              </button>
            </div>

            <div className="space-y-3">
              {products.map((prd) => (
                <div
                  key={prd.id}
                  className="rounded-xl bg-slate-950/90 border border-slate-800 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs text-[#EF4444]">
                        {prd.sku}
                      </span>
                      <span className="text-sm font-bold text-white">
                        {prd.nameAr}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400">
                      إجمالي المخزون:{" "}
                      <strong className="text-white">{prd.totalStock} وحدة</strong>{" "}
                      | آخر بيع منذ:{" "}
                      <strong className="text-white">
                        {prd.daysSinceLastSale} يوماً
                      </strong>
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="text-left">
                      <div className="text-sm font-extrabold text-white">
                        {prd.currentPosPriceMad.toLocaleString("en-US")} MAD
                      </div>
                      {prd.isDynamicDiscountActive ? (
                        <span className="inline-flex items-center rounded-md bg-emerald-500/20 border border-emerald-500/40 px-2 py-0.5 text-[10px] font-bold text-emerald-300">
                          تخفيض ذكي -{prd.discountPct}% (الأصلي{" "}
                          {prd.basePosPriceMad} MAD)
                        </span>
                      ) : (
                        <span className="text-[11px] text-slate-400">
                          السعر الأساسي بدون تخفيض
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* =====================================================================
            SECTION 5: DUAL-AUTHORIZATION (MAKER-CHECKER)
           ===================================================================== */}
        <section className="rounded-2xl border border-slate-800 bg-slate-900/80 p-6 space-y-5">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-[#EF4444] text-xs font-bold">
              <Lock className="h-4 w-4" />
              5. DUAL-AUTHORIZATION (MAKER-CHECKER) — TWO MANAGERS REQUIRED
            </div>
            <h2 className="text-lg font-bold text-white">
              نظام المصادقة الثنائية للعمليات الحساسة (إتلاف المخزون / تعديل الفواتير المغلقة)
            </h2>
            <p className="text-xs text-slate-400">
              يمنع النظام أي مدير منفرد من تنفيذ عملية حساسة. يقوم المدير الأول (User A - Maker) بطلب الحذف/الإتلاف فتتحول الحالة إلى{" "}
              <code className="text-[#EF4444]">PENDING_DUAL_AUTH</code>، ويجب على مدير ثانٍ مختلف (User B - Checker) إدخال بيانات اعتماده لتنفيذها.
            </p>
          </div>

          {/* Maker Form (User A initiates critical action) */}
          <div className="rounded-xl bg-slate-950/90 border border-slate-800 p-4 space-y-3">
            <p className="text-xs font-bold text-[#EF4444] flex items-center gap-1.5">
              <UserCheck className="h-4 w-4" />
              الخطوة 1 (User A — المدير المنشئ Maker): إنشاء طلب عملية حساسة جديدة
            </p>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
              <select
                value={makerActionType}
                onChange={(e) =>
                  setMakerActionType(
                    e.target.value as "DESTROY_STOCK" | "EDIT_CLOSED_INVOICE"
                  )
                }
                aria-label="نوع العملية الحساسة"
                className="rounded-xl bg-slate-900 border border-slate-700 px-3 py-2 text-xs text-white"
              >
                <option value="DESTROY_STOCK">إتلاف مخزون (DESTROY_STOCK)</option>
                <option value="EDIT_CLOSED_INVOICE">
                  تعديل فاتورة مغلقة (EDIT_CLOSED_INVOICE)
                </option>
              </select>
              <input
                type="text"
                value={makerTargetCode}
                onChange={(e) => setMakerTargetCode(e.target.value)}
                placeholder="رمز الدفعة أو الفاتورة"
                className="rounded-xl bg-slate-900 border border-slate-700 px-3 py-2 text-xs text-white"
              />
              <input
                type="text"
                value={makerTargetTitle}
                onChange={(e) => setMakerTargetTitle(e.target.value)}
                placeholder="عنوان العملية"
                className="rounded-xl bg-slate-900 border border-slate-700 px-3 py-2 text-xs text-white"
              />
              <input
                type="text"
                value={makerReason}
                onChange={(e) => setMakerReason(e.target.value)}
                placeholder="سبب وتبرير العملية الحساسة"
                className="rounded-xl bg-slate-900 border border-slate-700 px-3 py-2 text-xs text-white"
              />
              <button
                type="button"
                disabled={isPending}
                onClick={handleCreateDualAuth}
                className="rounded-xl bg-[#EF4444] hover:bg-[#EF4444] px-4 py-2 text-xs font-bold text-white cursor-pointer"
              >
                Delete / Destroy (تحويل إلى PENDING_DUAL_AUTH)
              </button>
            </div>
          </div>

          {/* Pending & Executed Dual-Auth Requests (User B Checker verification) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {dualAuthRequests.map((req) => (
              <div
                key={req.id}
                className={`rounded-xl border p-4 space-y-3 ${
                  req.status === "PENDING_DUAL_AUTH"
                    ? "border-[#EF4444]/50 bg-[#EF4444]/15"
                    : "border-emerald-500/40 bg-emerald-950/15"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold text-white">
                    {req.requestCode} ({req.actionType})
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                      req.status === "PENDING_DUAL_AUTH"
                        ? "bg-[#EF4444]/20 text-[#EF4444] border border-[#EF4444]/40 animate-pulse"
                        : "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40"
                    }`}
                  >
                    {req.status}
                  </span>
                </div>

                <div>
                  <h3 className="text-sm font-bold text-white">
                    {req.targetTitle} ({req.targetCode})
                  </h3>
                  <p className="text-xs text-slate-300 mt-1">{req.reason}</p>
                  <p className="text-[11px] text-slate-400 mt-1">
                    المدير الأول (User A):{" "}
                    <strong className="text-slate-200">{req.makerEmail}</strong>{" "}
                    | الأثر المالي:{" "}
                    <strong className="text-[#EF4444]">
                      {req.impactAmountMad.toLocaleString("en-US")} MAD
                    </strong>
                  </p>
                </div>

                {req.status === "PENDING_DUAL_AUTH" ? (
                  <div className="pt-2 border-t border-slate-800 space-y-2">
                    <p className="text-[11px] font-semibold text-[#EF4444] flex items-center gap-1">
                      <KeyRound className="h-3.5 w-3.5" />
                      مصادقة المدير الثاني (User B — Checker Credentials):
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <input
                        type="email"
                        value={
                          checkerEmailById[req.id] ?? "manager.b@mlahfna.ma"
                        }
                        onChange={(e) =>
                          setCheckerEmailById((prev) => ({
                            ...prev,
                            [req.id]: e.target.value,
                          }))
                        }
                        placeholder="بريد المدير الثاني (User B)"
                        className="rounded-lg bg-slate-950 border border-slate-700 px-2.5 py-1.5 text-xs text-white"
                      />
                      <input
                        type="password"
                        value={checkerPassById[req.id] ?? "ManagerB#2026"}
                        onChange={(e) =>
                          setCheckerPassById((prev) => ({
                            ...prev,
                            [req.id]: e.target.value,
                          }))
                        }
                        placeholder="كلمة مرور المدير الثاني"
                        className="rounded-lg bg-slate-950 border border-slate-700 px-2.5 py-1.5 text-xs text-white"
                      />
                    </div>
                    <button
                      type="button"
                      disabled={isPending}
                      onClick={() => handleApproveDualAuth(req.id)}
                      className="w-full rounded-lg bg-emerald-600 hover:bg-emerald-500 px-3 py-2 text-xs font-bold text-white cursor-pointer"
                    >
                      تأكيد بيانات المدير الثاني (User B) وتنفيذ العملية نهائياً
                    </button>
                  </div>
                ) : (
                  <div className="pt-2 border-t border-emerald-800/40 flex items-center justify-between text-xs text-emerald-300">
                    <span className="flex items-center gap-1">
                      <CheckCircle2 className="h-4 w-4" />
                      تمت المصادقة والتنفيذ بواسطة: {req.checkerEmail}
                    </span>
                    <span className="font-mono text-[11px]">
                      {req.executedAtIso}
                    </span>
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>
      </div>
    </AppShell>
  );
}
