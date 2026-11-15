"use client";

import { useOptimistic, useState, useTransition, type FormEvent } from "react";
import {
  Cpu,
  QrCode,
  Radio,
  Factory,
  Truck,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
  Leaf,
  Droplets,
  ShieldCheck,
  Plus,
  ArrowLeftRight,
  MapPin,
  Thermometer,
  Activity,
} from "lucide-react";
import {
  createTraceabilityBatchAction,
  advanceBatchStageAction,
  createReturnRequestAction,
} from "@/actions/traceability.actions";
import type {
  MaterialCategoryType,
  TraceabilityStageType,
} from "@/validators/traceability";

export type SerializedTraceabilityLog = {
  id: string;
  stage: TraceabilityStageType;
  locationName: string;
  latitude: number;
  longitude: number;
  temperatureC: number;
  humidityPct: number;
  previousHash: string;
  currentHash: string;
  actorName: string;
  notes: string | null;
  recordedAtIso: string;
};

export type SerializedBatch = {
  id: string;
  batchCode: string;
  qrPayload: string;
  blockchainHash: string;
  currentStage: TraceabilityStageType;
  quantity: number;
  unit: string;
  aiQualityGrade: string;
  carbonFootprintKg: number;
  waterLitersUsed: number;
  originRegion: string;
  destinationClient: string | null;
  materialName: string;
  materialCategory: MaterialCategoryType;
  supplierName: string;
  logs: SerializedTraceabilityLog[];
};

export type SerializedMachine = {
  id: string;
  code: string;
  name: string;
  machineType: string;
  rpm: number;
  temperatureC: number;
  vibrationMmPerSec: number;
  aiFailureRiskPct: number;
  isOperational: boolean;
};

export type SerializedProductionLine = {
  id: string;
  code: string;
  name: string;
  factoryLocation: string;
  oeeAvailability: number;
  oeePerformance: number;
  oeeQuality: number;
  energyKwhPerHour: number;
  machines: SerializedMachine[];
};

export type SerializedIoTDevice = {
  id: string;
  deviceCode: string;
  name: string;
  type: string;
  locationLabel: string;
  latitude: number;
  longitude: number;
  batteryPct: number;
  temperatureC: number;
  humidityPct: number;
  isOnline: boolean;
};

export type SerializedReturnRequest = {
  id: string;
  rmaCode: string;
  clientName: string;
  reason: string;
  status: string;
  refundAmountMad: number;
  cgncCreditNote: string;
  batchCode: string;
};

export type QuantumTraceabilityProps = {
  initialBatches: SerializedBatch[];
  productionLines: SerializedProductionLine[];
  iotDevices: SerializedIoTDevice[];
  returnRequests: SerializedReturnRequest[];
};

const STAGE_ORDER: readonly {
  stage: TraceabilityStageType;
  labelAr: string;
  labelFr: string;
  defaultLocation: string;
  lat: number;
  lng: number;
}[] = [
  {
    stage: "RAW_MATERIAL_INTAKE",
    labelAr: "1. استلام المواد الخام (قطن/غزل/كرتون)",
    labelFr: "Réception Matière Première",
    defaultLocation: "تادلة - بني ملال (مخزن القطن الخام)",
    lat: 32.3373,
    lng: -6.3498,
  },
  {
    stage: "SPINNING_WEAVING",
    labelAr: "2. الغزل والنسيج الآلي",
    labelFr: "Filature & Tissage",
    defaultLocation: "مصنع طنجة المتوسط — خط ألفا",
    lat: 35.8844,
    lng: -5.5026,
  },
  {
    stage: "QUALITY_ASSURANCE",
    labelAr: "3. الفحص البصري بالذكاء الاصطناعي (YOLOv8)",
    labelFr: "Contrôle Qualité IA",
    defaultLocation: "مختبر الجودة المركزي — طنجة",
    lat: 35.7595,
    lng: -5.834,
  },
  {
    stage: "PACKAGING_CARTON",
    labelAr: "4. التعبئة بالكرتون المصفح وشرائح RFID",
    labelFr: "Conditionnement Carton RFID",
    defaultLocation: "مركز التعبئة عين السبع — الدار البيضاء",
    lat: 33.6069,
    lng: -7.5326,
  },
  {
    stage: "WAREHOUSE_STORAGE",
    labelAr: "5. المستودع الذكي المركزي",
    labelFr: "Entrepôt Automatisé",
    defaultLocation: "المنطقة اللوجستية زناتة — الدار البيضاء",
    lat: 33.6311,
    lng: -7.4792,
  },
  {
    stage: "CONTAINER_TRANSIT",
    labelAr: "6. الشحن والنقل المبرد المتتبع بـ GPS",
    labelFr: "Transit Conteneur GPS",
    defaultLocation: "الممر اللوجستي السريع الدار البيضاء -> مراكش/الداخلة",
    lat: 31.6295,
    lng: -7.9811,
  },
  {
    stage: "STORE_DELIVERY",
    labelAr: "7. استلام صالة العرض / المتجر",
    labelFr: "Livraison Boutique",
    defaultLocation: "معرض ملحفنة أنفا — الدار البيضاء",
    lat: 33.5912,
    lng: -7.6351,
  },
  {
    stage: "CLIENT_HANDOVER",
    labelAr: "8. التسليم النهائي للعميل وتفعيل الضمان QR",
    labelFr: "Remise Client & Garantie QR",
    defaultLocation: "العميل النهائي — شهادة الأصالة مفعلة",
    lat: 33.5731,
    lng: -7.5898,
  },
  {
    stage: "POST_SALE_RETURN",
    labelAr: "9. خدمة ما بعد البيع / المرتجعات (CGNC 7119)",
    labelFr: "Retour SAV & Avoir CGNC 7119",
    defaultLocation: "مركز خدمة ما بعد البيع والاسترجاع",
    lat: 33.5731,
    lng: -7.5898,
  },
];

type OptimisticAction =
  | { type: "ADD_BATCH"; batch: SerializedBatch }
  | {
      type: "ADVANCE_STAGE";
      batchId: string;
      nextStage: TraceabilityStageType;
      locationName: string;
    };

export function QuantumTraceabilityClient({
  initialBatches,
  productionLines,
  iotDevices,
  returnRequests,
}: QuantumTraceabilityProps) {
  const [selectedBatchId, setSelectedBatchId] = useState<string>(
    initialBatches[0]?.id ?? ""
  );
  const [feedbackBanner, setFeedbackBanner] = useState<{
    kind: "ok" | "err";
    text: string;
  } | null>(null);
  const [isPending, startTransition] = useTransition();

  // Form states for new batch creation
  const [batchCode, setBatchCode] = useState(
    `LOT-MLH-2026-${Math.floor(100 + Math.random() * 899)}`
  );
  const [materialCategory, setMaterialCategory] =
    useState<MaterialCategoryType>("COTTON");
  const [materialName, setMaterialName] = useState(
    "قطن تادلة الملكي الممشط (Grade A+)"
  );
  const [supplierName, setSupplierName] = useState("تعاونية تادلة للقطن المغربي");
  const [originRegion, setOriginRegion] = useState("بني ملال - خنيفرة، المغرب");
  const [quantity, setQuantity] = useState("1500");
  const [destinationClient, setDestinationClient] = useState(
    "بوتيك ملحفنة الملكي — الدار البيضاء"
  );

  // Form states for post-sale RMA return
  const [rmaClientName, setRmaClientName] = useState("دار الأزياء السلطانية — مراكش");
  const [rmaReason, setRmaReason] = useState(
    "استبدال صندوق كرتون خارجي متضرر أثناء الشحن مع فحص سلامة الأثواب"
  );
  const [rmaRefundMad, setRmaRefundMad] = useState("650");

  // React 19 useOptimistic state for zero-latency UI updates
  const [optimisticBatches, dispatchOptimistic] = useOptimistic(
    initialBatches,
    (state: SerializedBatch[], action: OptimisticAction) => {
      if (action.type === "ADD_BATCH") {
        return [action.batch, ...state];
      }
      if (action.type === "ADVANCE_STAGE") {
        return state.map((b) =>
          b.id === action.batchId
            ? {
                ...b,
                currentStage: action.nextStage,
                blockchainHash: `0xQTM_OPT_${Date.now().toString(16).toUpperCase()}`,
                logs: [
                  ...b.logs,
                  {
                    id: `opt-log-${Date.now()}`,
                    stage: action.nextStage,
                    locationName: action.locationName,
                    latitude: 33.5731,
                    longitude: -7.5898,
                    temperatureC: 21.5,
                    humidityPct: 47.0,
                    previousHash: b.blockchainHash,
                    currentHash: `0xQTM_OPT_${Date.now().toString(16).toUpperCase()}`,
                    actorName: "التحديث الفوري (Optimistic UI)",
                    notes: `جاري توثيق الانتقال إلى ${action.nextStage}...`,
                    recordedAtIso: new Date().toISOString().slice(0, 19).replace("T", " "),
                  },
                ],
              }
            : b
        );
      }
      return state;
    }
  );

  const selectedBatch =
    optimisticBatches.find((b) => b.id === selectedBatchId) ??
    optimisticBatches[0] ??
    null;

  function handleCreateBatch(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setFeedbackBanner(null);

    const qtyNum = Number(quantity) || 1000;
    const optimisticNewBatch: SerializedBatch = {
      id: `opt-${Date.now()}`,
      batchCode,
      qrPayload: `https://mlahfna.ma/verify/${batchCode}`,
      blockchainHash: "0xQTM_PENDING_COMMIT",
      currentStage: "RAW_MATERIAL_INTAKE",
      quantity: qtyNum,
      unit: materialCategory === "CARTON" ? "BOX" : materialCategory === "YARN" ? "CONE" : "KG",
      aiQualityGrade: "A+ (YOLOv8 Pending)",
      carbonFootprintKg: 8.5,
      waterLitersUsed: 280,
      originRegion,
      destinationClient,
      materialName,
      materialCategory,
      supplierName,
      logs: [
        {
          id: `opt-init-${Date.now()}`,
          stage: "RAW_MATERIAL_INTAKE",
          locationName: originRegion,
          latitude: 32.3373,
          longitude: -6.3498,
          temperatureC: 23.0,
          humidityPct: 45.0,
          previousHash: "0xGENESIS_MLAHFNA_0000",
          currentHash: "0xQTM_PENDING_COMMIT",
          actorName: "OMEGA-QUANTUM Operator",
          notes: "استلام أولي قيد التسجيل في البلوكشين...",
          recordedAtIso: new Date().toISOString().slice(0, 19).replace("T", " "),
        },
      ],
    };

    startTransition(async () => {
      dispatchOptimistic({ type: "ADD_BATCH", batch: optimisticNewBatch });

      const result = await createTraceabilityBatchAction({
        batchCode,
        materialCategory,
        materialName,
        supplierName,
        originRegion,
        quantity: qtyNum,
        unit:
          materialCategory === "CARTON"
            ? "BOX"
            : materialCategory === "YARN"
            ? "CONE"
            : "KG",
        destinationClient,
      });

      if (!result.success) {
        setFeedbackBanner({ kind: "err", text: result.error });
        return;
      }

      setSelectedBatchId(result.data.id);
      setBatchCode(`LOT-MLH-2026-${Math.floor(100 + Math.random() * 899)}`);
      setFeedbackBanner({
        kind: "ok",
        text: `تم تسجيل الدفعة ${result.data.batchCode} وتوليد بصمة البلوكشين (${result.data.blockchainHash}) وقيد المخزون CGNC 3121 بنجاح!`,
      });
    });
  }

  function handleAdvanceNextStage(batch: SerializedBatch) {
    setFeedbackBanner(null);
    const currentIndex = STAGE_ORDER.findIndex(
      (s) => s.stage === batch.currentStage
    );
    const nextMeta =
      STAGE_ORDER[Math.min(currentIndex + 1, STAGE_ORDER.length - 1)] ??
      STAGE_ORDER[0];

    startTransition(async () => {
      dispatchOptimistic({
        type: "ADVANCE_STAGE",
        batchId: batch.id,
        nextStage: nextMeta.stage,
        locationName: nextMeta.defaultLocation,
      });

      const res = await advanceBatchStageAction({
        batchId: batch.id,
        nextStage: nextMeta.stage,
        locationName: nextMeta.defaultLocation,
        latitude: nextMeta.lat,
        longitude: nextMeta.lng,
        temperatureC: 21.4,
        humidityPct: 47.2,
      });

      if (!res.success) {
        setFeedbackBanner({ kind: "err", text: res.error });
        return;
      }

      setFeedbackBanner({
        kind: "ok",
        text: `تم ترقية الدفعة ${batch.batchCode} إلى مرحلة "${nextMeta.labelAr}" ببصمة ${res.data.newHash}`,
      });
    });
  }

  function handleCreateRma(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!selectedBatch) return;
    setFeedbackBanner(null);

    startTransition(async () => {
      dispatchOptimistic({
        type: "ADVANCE_STAGE",
        batchId: selectedBatch.id,
        nextStage: "POST_SALE_RETURN",
        locationName: `خدمة ما بعد البيع — ${rmaClientName}`,
      });

      const res = await createReturnRequestAction({
        batchId: selectedBatch.id,
        clientName: rmaClientName,
        reason: rmaReason,
        refundAmountMad: Number(rmaRefundMad) || 0,
      });

      if (!res.success) {
        setFeedbackBanner({ kind: "err", text: res.error });
        return;
      }

      setFeedbackBanner({
        kind: "ok",
        text: `تم فتح ملف استرجاع ما بعد البيع (${res.data.rmaCode}) وإصدار إشعار دائن محاسبي CGNC 7119.`,
      });
    });
  }

  return (
    <div dir="rtl" className="min-h-screen bg-slate-950 text-slate-100 p-4 sm:p-6 lg:p-8 space-y-8">
      {/* Header Banner */}
      <header className="rounded-2xl bg-gradient-to-l from-emerald-950/80 via-slate-900 to-slate-900 border border-emerald-500/30 p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4 shadow-2xl">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 border border-emerald-500/40 px-3 py-0.5 text-xs font-bold text-emerald-300">
              <Radio className="h-3.5 w-3.5 animate-pulse" />
              OMEGA-QUANTUM TRACEABILITY ENGINE v2026
            </span>
            <span className="rounded-md bg-slate-800 px-2.5 py-0.5 font-mono text-xs text-slate-300">
              CGNC Classes 3, 4, 6 & 7 Linked
            </span>
            <span className="rounded-md bg-slate-800 px-2.5 py-0.5 font-mono text-xs text-emerald-400">
              React 19 useOptimistic Active
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            منظومة التتبع الكمي الشامل (من القطن والغزل والكرتون إلى العميل النهائي)
          </h1>
          <p className="text-xs sm:text-sm text-slate-300">
            تتبع لحظي بالبصمة المشفرة (Hash-Chain) وحساسات IoT وكاميرات YOLOv8 عبر ممر تادلة ← طنجة المتوسط ← الدار البيضاء ← العميل وما بعد البيع
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <a
            href="/"
            className="rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 px-4 py-2.5 text-xs font-semibold text-slate-200 transition-colors"
          >
            العودة للوحة القيادة (CGNC)
          </a>
        </div>
      </header>

      {feedbackBanner && (
        <div
          role="alert"
          aria-live="polite"
          className={`rounded-xl border px-4 py-3 text-xs font-medium flex items-center justify-between ${
            feedbackBanner.kind === "ok"
              ? "bg-emerald-950/70 border-emerald-700 text-emerald-200"
              : "bg-red-950/70 border-red-700 text-red-200"
          }`}
        >
          <span>{feedbackBanner.text}</span>
          <button
            type="button"
            onClick={() => setFeedbackBanner(null)}
            className="text-slate-400 hover:text-white ms-4"
          >
            ✕
          </button>
        </div>
      )}

      {/* Top KPI Summary Row */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="rounded-2xl bg-slate-900/90 border border-slate-800 p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-400">دفعات الإنتاج المتتبعة (Batches)</span>
            <QrCode className="h-5 w-5 text-emerald-400" />
          </div>
          <p className="text-2xl font-extrabold text-white mt-2 tabular-nums">
            {optimisticBatches.length}
          </p>
          <p className="text-[11px] text-emerald-400 mt-1">
            100% موثقة بسلسلة الكتل (SHA-Chain)
          </p>
        </div>

        <div className="rounded-2xl bg-slate-900/90 border border-slate-800 p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-400">كفاءة خطوط المصنع (OEE Global)</span>
            <Factory className="h-5 w-5 text-sky-400" />
          </div>
          <p className="text-2xl font-extrabold text-white mt-2 tabular-nums">
            96.8%
          </p>
          <p className="text-[11px] text-sky-400 mt-1">
            مراقبة آلية لـ {productionLines.reduce((acc, l) => acc + l.machines.length, 0)} آلات نسيج وتعبئة
          </p>
        </div>

        <div className="rounded-2xl bg-slate-900/90 border border-slate-800 p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-400">حساسات IoT والحاويات الحية</span>
            <Truck className="h-5 w-5 text-amber-400" />
          </div>
          <p className="text-2xl font-extrabold text-white mt-2 tabular-nums">
            {iotDevices.length} أجهزة متصلة
          </p>
          <p className="text-[11px] text-amber-300 mt-1">
            RFID UHF + رطوبة القطن + تتبع GPS
          </p>
        </div>

        <div className="rounded-2xl bg-slate-900/90 border border-slate-800 p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-400">البصمة البيئية والضمان (ESG & SAV)</span>
            <Leaf className="h-5 w-5 text-emerald-400" />
          </div>
          <p className="text-2xl font-extrabold text-white mt-2 tabular-nums">
            -34% CO₂
          </p>
          <p className="text-[11px] text-slate-400 mt-1">
            طلبات الإرجاع المعالجة: {returnRequests.length} (حساب CGNC 7119)
          </p>
        </div>
      </section>

      {/* Main Interactive Grid: Batch Selector + Live Ledger + QR Provenance */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Column 1: Batch List & Intake Form */}
        <div className="space-y-6">
          <section className="rounded-2xl bg-slate-900/90 border border-slate-800 p-5 space-y-4">
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <QrCode className="h-4 w-4 text-emerald-400" />
              الدفعات النشطة (Cotton / Yarn / Cartons)
            </h2>

            <div className="space-y-2.5 max-h-96 overflow-y-auto pe-1">
              {optimisticBatches.map((batch) => {
                const isSelected = selectedBatch?.id === batch.id;
                return (
                  <button
                    key={batch.id}
                    type="button"
                    onClick={() => setSelectedBatchId(batch.id)}
                    className={`w-full text-right rounded-xl border p-3.5 transition-all ${
                      isSelected
                        ? "bg-emerald-950/50 border-emerald-500/60 shadow-lg"
                        : "bg-slate-950/80 border-slate-800 hover:border-slate-700"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-bold text-emerald-300" dir="ltr">
                        {batch.batchCode}
                      </span>
                      <span className="rounded-md bg-slate-800 px-2 py-0.5 text-[10px] font-mono text-slate-200">
                        {batch.materialCategory} • {batch.quantity} {batch.unit}
                      </span>
                    </div>
                    <p className="text-xs font-semibold text-white mt-1.5 truncate">
                      {batch.materialName}
                    </p>
                    <div className="mt-2 flex items-center justify-between text-[11px] text-slate-400">
                      <span>{batch.supplierName}</span>
                      <span className="text-emerald-400 font-mono">
                        {batch.currentStage}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* New Batch Registration Form */}
          <section className="rounded-2xl bg-slate-900/90 border border-slate-800 p-5 space-y-4">
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <Plus className="h-4 w-4 text-emerald-400" />
              تسجيل دفعة مواد خام جديدة (Optimistic Intake)
            </h2>

            <form onSubmit={handleCreateBatch} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-300 mb-1">
                  رمز الدفعة (Batch Code)
                </label>
                <input
                  type="text"
                  dir="ltr"
                  required
                  value={batchCode}
                  onChange={(e) => setBatchCode(e.target.value.toUpperCase())}
                  className="w-full rounded-xl bg-slate-950 border border-slate-800 px-3 py-2 text-white font-mono"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-slate-300 mb-1">الفئة</label>
                  <select
                    value={materialCategory}
                    onChange={(e) =>
                      setMaterialCategory(e.target.value as MaterialCategoryType)
                    }
                    className="w-full rounded-xl bg-slate-950 border border-slate-800 px-3 py-2 text-white"
                  >
                    <option value="COTTON">قطن خام (COTTON)</option>
                    <option value="YARN">خيوط وغزل (YARN)</option>
                    <option value="CARTON">صناديق كرتون (CARTON)</option>
                    <option value="DYE">أصباغ طبيعية (DYE)</option>
                    <option value="FABRIC">نسيج جاهز (FABRIC)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-300 mb-1">الكمية</label>
                  <input
                    type="number"
                    dir="ltr"
                    required
                    min={1}
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                    className="w-full rounded-xl bg-slate-950 border border-slate-800 px-3 py-2 text-white font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-300 mb-1">تسمية المادة الخام</label>
                <input
                  type="text"
                  required
                  value={materialName}
                  onChange={(e) => setMaterialName(e.target.value)}
                  className="w-full rounded-xl bg-slate-950 border border-slate-800 px-3 py-2 text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-slate-300 mb-1">المورد المعتمد</label>
                  <input
                    type="text"
                    required
                    value={supplierName}
                    onChange={(e) => setSupplierName(e.target.value)}
                    className="w-full rounded-xl bg-slate-950 border border-slate-800 px-3 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 mb-1">منطقة المنشأ</label>
                  <input
                    type="text"
                    required
                    value={originRegion}
                    onChange={(e) => setOriginRegion(e.target.value)}
                    className="w-full rounded-xl bg-slate-950 border border-slate-800 px-3 py-2 text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-300 mb-1">العميل الوجهة (Client Final)</label>
                <input
                  type="text"
                  value={destinationClient}
                  onChange={(e) => setDestinationClient(e.target.value)}
                  className="w-full rounded-xl bg-slate-950 border border-slate-800 px-3 py-2 text-white"
                />
              </div>

              <button
                type="submit"
                disabled={isPending}
                className="w-full rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 py-2.5 font-bold text-white transition-colors"
              >
                {isPending
                  ? "جاري التوثيق في السجل الكمي..."
                  : "إصدار دفعة جديدة + توليد QR"}
              </button>
            </form>
          </section>
        </div>

        {/* Column 2 & 3: Selected Batch End-to-End Provenance Timeline & QR Passport */}
        <div className="lg:col-span-2 space-y-6">
          {selectedBatch && (
            <section className="rounded-2xl bg-slate-900/90 border border-slate-800 p-6 space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-800 pb-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-sm font-extrabold text-emerald-400" dir="ltr">
                      {selectedBatch.batchCode}
                    </span>
                    <span className="rounded-lg bg-emerald-500/15 border border-emerald-500/30 px-2.5 py-0.5 text-xs font-semibold text-emerald-300">
                      {selectedBatch.aiQualityGrade}
                    </span>
                  </div>
                  <h2 className="text-lg font-bold text-white mt-1">
                    {selectedBatch.materialName}
                  </h2>
                  <p className="text-xs text-slate-400 mt-0.5">
                    المنشأ: {selectedBatch.originRegion} ← الوجهة:{" "}
                    {selectedBatch.destinationClient ?? "العميل النهائي"}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() => handleAdvanceNextStage(selectedBatch)}
                    className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 px-4 py-2.5 text-xs font-bold text-white transition-colors shadow-lg"
                  >
                    <ArrowLeftRight className="h-4 w-4" />
                    الانتقال للمرحلة التالية في سلسلة التوريد
                  </button>
                </div>
              </div>

              {/* Digital Product Passport (QR + Carbon + Water + Hash) */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="rounded-xl bg-slate-950 border border-slate-800 p-4 flex items-center gap-3.5">
                  <div className="h-14 w-14 rounded-xl bg-emerald-500/15 border border-emerald-500/40 flex items-center justify-center text-emerald-300 shrink-0">
                    <QrCode className="h-8 w-8" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-white">جواز المنتج الرقمي (QR)</p>
                    <p className="text-[11px] font-mono text-emerald-400 truncate mt-0.5" dir="ltr">
                      {selectedBatch.qrPayload}
                    </p>
                    <p className="text-[10px] font-mono text-slate-500 truncate mt-0.5" dir="ltr">
                      {selectedBatch.blockchainHash}
                    </p>
                  </div>
                </div>

                <div className="rounded-xl bg-slate-950 border border-slate-800 p-4 flex items-center gap-3.5">
                  <Leaf className="h-7 w-7 text-emerald-400 shrink-0" />
                  <div>
                    <p className="text-xs text-slate-400">البصمة الكربونية للدفعة</p>
                    <p className="text-base font-extrabold text-white tabular-nums">
                      {selectedBatch.carbonFootprintKg} kg CO₂e
                    </p>
                    <p className="text-[10px] text-emerald-400">شهادة الحياد الكربوني ISO-14067</p>
                  </div>
                </div>

                <div className="rounded-xl bg-slate-950 border border-slate-800 p-4 flex items-center gap-3.5">
                  <Droplets className="h-7 w-7 text-sky-400 shrink-0" />
                  <div>
                    <p className="text-xs text-slate-400">استهلاك المياه المعاد تدويرها</p>
                    <p className="text-base font-extrabold text-white tabular-nums">
                      {selectedBatch.waterLitersUsed} L
                    </p>
                    <p className="text-[10px] text-sky-400">نظام تصفية مغلق بنسبة 88%</p>
                  </div>
                </div>
              </div>

              {/* 9-Stage Progress Stepper */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-2">
                {STAGE_ORDER.map((step) => {
                  const isCurrent = selectedBatch.currentStage === step.stage;
                  const hasVisited = selectedBatch.logs.some(
                    (l) => l.stage === step.stage
                  );
                  return (
                    <div
                      key={step.stage}
                      className={`rounded-xl border p-3 text-xs transition-colors ${
                        isCurrent
                          ? "bg-emerald-950/70 border-emerald-500 text-white"
                          : hasVisited
                          ? "bg-slate-950/90 border-emerald-800/60 text-slate-200"
                          : "bg-slate-950/40 border-slate-800/60 text-slate-500"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold">{step.labelAr}</span>
                        {hasVisited && (
                          <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                        )}
                      </div>
                      <p className="text-[10px] text-slate-400 mt-1">{step.labelFr}</p>
                    </div>
                  );
                })}
              </div>

              {/* Immutable Blockchain Traceability Log */}
              <div className="space-y-3 pt-2">
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-emerald-400" />
                  السجل غير القابل للتعديل (Immutable Hash-Chained Ledger)
                </h3>

                <div className="space-y-2.5">
                  {selectedBatch.logs.map((log) => (
                    <div
                      key={log.id}
                      className="rounded-xl bg-slate-950/90 border border-slate-800 p-3.5 text-xs space-y-1.5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-mono font-bold text-emerald-400">
                          [{log.stage}] • {log.locationName}
                        </span>
                        <span className="font-mono text-[11px] text-slate-400" dir="ltr">
                          {log.recordedAtIso}
                        </span>
                      </div>
                      <p className="text-slate-200">{log.notes}</p>
                      <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-[10px] font-mono text-slate-400">
                        <span dir="ltr">
                          GPS: {log.latitude.toFixed(4)}, {log.longitude.toFixed(4)} |{" "}
                          {log.temperatureC}°C | {log.humidityPct}% RH
                        </span>
                        <span className="text-emerald-300/90" dir="ltr">
                          Prev: {log.previousHash.slice(0, 14)}... → Hash:{" "}
                          {log.currentHash}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          )}

          {/* Factory Floor OEE & IoT Corridor + Post-Sale RMA */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Live Factory Floor OEE & Predictive Maintenance */}
            <section className="rounded-2xl bg-slate-900/90 border border-slate-800 p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <Cpu className="h-4 w-4 text-sky-400" />
                  قياسات المصنع الحية والذكاء التنبؤي للأعطال (OEE)
                </h3>
                <span className="text-[11px] font-mono text-emerald-400">Tanger-Med</span>
              </div>

              {productionLines.map((line) => (
                <div key={line.id} className="space-y-2.5">
                  <div className="rounded-xl bg-slate-950 border border-slate-800 p-3 text-xs">
                    <p className="font-bold text-white">{line.name}</p>
                    <div className="grid grid-cols-3 gap-2 mt-2 text-center">
                      <div className="rounded-lg bg-slate-900 p-2">
                        <span className="block text-[10px] text-slate-400">التوافر</span>
                        <span className="font-mono font-bold text-emerald-400">
                          {line.oeeAvailability}%
                        </span>
                      </div>
                      <div className="rounded-lg bg-slate-900 p-2">
                        <span className="block text-[10px] text-slate-400">الأداء</span>
                        <span className="font-mono font-bold text-sky-400">
                          {line.oeePerformance}%
                        </span>
                      </div>
                      <div className="rounded-lg bg-slate-900 p-2">
                        <span className="block text-[10px] text-slate-400">الجودة</span>
                        <span className="font-mono font-bold text-purple-400">
                          {line.oeeQuality}%
                        </span>
                      </div>
                    </div>
                  </div>

                  {line.machines.map((m) => (
                    <div
                      key={m.id}
                      className="rounded-xl bg-slate-950/80 border border-slate-800/80 p-3 text-xs flex items-center justify-between gap-2"
                    >
                      <div>
                        <p className="font-semibold text-slate-200">{m.name}</p>
                        <p className="text-[10px] font-mono text-slate-400 mt-0.5" dir="ltr">
                          {m.rpm} RPM | {m.temperatureC}°C | Vib: {m.vibrationMmPerSec} mm/s
                        </p>
                      </div>
                      <span className="rounded-lg bg-emerald-500/15 border border-emerald-500/30 px-2.5 py-1 font-mono text-[10px] text-emerald-300 shrink-0">
                        خطر العطل: {m.aiFailureRiskPct}%
                      </span>
                    </div>
                  ))}
                </div>
              ))}
            </section>

            {/* Post-Sale Returns & CGNC 7119 RMA Handler */}
            <section className="rounded-2xl bg-slate-900/90 border border-slate-800 p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <RotateCcw className="h-4 w-4 text-amber-400" />
                  إدارة مرتجعات ما بعد البيع والضمان (RMA & CGNC 7119)
                </h3>
                <span className="text-[11px] font-mono text-amber-300">Post-Sale</span>
              </div>

              <form onSubmit={handleCreateRma} className="space-y-3 text-xs">
                <div>
                  <label className="block text-slate-300 mb-1">اسم العميل / المتجر</label>
                  <input
                    type="text"
                    required
                    value={rmaClientName}
                    onChange={(e) => setRmaClientName(e.target.value)}
                    className="w-full rounded-xl bg-slate-950 border border-slate-800 px-3 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 mb-1">سبب الإرجاع أو الفحص</label>
                  <input
                    type="text"
                    required
                    value={rmaReason}
                    onChange={(e) => setRmaReason(e.target.value)}
                    className="w-full rounded-xl bg-slate-950 border border-slate-800 px-3 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 mb-1">
                    قيمة الإشعار الدائن (درهم مغربي — حساب CGNC 7119)
                  </label>
                  <input
                    type="number"
                    dir="ltr"
                    required
                    min={0}
                    value={rmaRefundMad}
                    onChange={(e) => setRmaRefundMad(e.target.value)}
                    className="w-full rounded-xl bg-slate-950 border border-slate-800 px-3 py-2 text-white font-mono"
                  />
                </div>
                <button
                  type="submit"
                  disabled={isPending || !selectedBatch}
                  className="w-full rounded-xl bg-amber-600 hover:bg-amber-500 disabled:opacity-50 py-2 font-bold text-white transition-colors"
                >
                  تسجيل مرتجع (RMA) للدفعة المحددة
                </button>
              </form>

              <div className="space-y-2 pt-2 border-t border-slate-800">
                {returnRequests.map((rma) => (
                  <div
                    key={rma.id}
                    className="rounded-xl bg-slate-950 border border-slate-800 p-3 text-xs"
                  >
                    <div className="flex items-center justify-between font-mono">
                      <span className="text-amber-300 font-bold">{rma.rmaCode}</span>
                      <span className="text-emerald-400">
                        {rma.refundAmountMad} MAD (CGNC {rma.cgncCreditNote})
                      </span>
                    </div>
                    <p className="text-slate-200 mt-1">{rma.clientName}</p>
                    <p className="text-[11px] text-slate-400 mt-0.5">{rma.reason}</p>
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* Live IoT Container & RFID Telemetry Radar */}
          <section className="rounded-2xl bg-slate-900/90 border border-slate-800 p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <MapPin className="h-4 w-4 text-emerald-400" />
                رادار الحساسات الحية وحاويات الشحن الذكية (IoT RFID / GPS / Hygrométrie)
              </h3>
              <span className="text-xs font-mono text-emerald-400">Live Telemetry</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {iotDevices.map((dev) => (
                <div
                  key={dev.id}
                  className="rounded-xl bg-slate-950 border border-slate-800 p-4 text-xs space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono font-bold text-emerald-300" dir="ltr">
                      {dev.deviceCode}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] text-emerald-300">
                      <Activity className="h-3 w-3" /> {dev.batteryPct}%
                    </span>
                  </div>
                  <p className="font-semibold text-white">{dev.name}</p>
                  <p className="text-slate-400">{dev.locationLabel}</p>
                  <div className="flex items-center justify-between pt-1 font-mono text-[11px] text-slate-300" dir="ltr">
                    <span className="flex items-center gap-1">
                      <Thermometer className="h-3.5 w-3.5 text-sky-400" />
                      {dev.temperatureC}°C | {dev.humidityPct}% RH
                    </span>
                    <span>
                      {dev.latitude.toFixed(2)}, {dev.longitude.toFixed(2)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
