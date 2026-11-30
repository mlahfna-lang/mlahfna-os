"use client";

import React, { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import {
  Layers,
  Package,
  QrCode,
  Ship,
  AlertTriangle,
  History,
  Coins,
  CheckCircle2,
  Printer,
  ArrowUpLeft,
  ShieldCheck,
  Factory,
  Send,
  ArrowRightLeft,
} from "lucide-react";
import { HOLDING_BRAND_NAMES } from "@/features/carriers/types";
import {
  computeInventoryAssetValuation,
  getDaysToStockout,
  INITIAL_CONTAINER_SKUS,
  INITIAL_STOCK_LEDGER,
  processDepotageReception,
  reconcileFourBucketStockWithColis,
  type ContainerBornSkuRecord,
  type StockMovementAuditEntry,
} from "@/features/inventory-catalog/inventory-catalog-engine";
import {
  finalizePackedOrderFifoDeduction,
  INITIAL_FIFO_BATCHES,
  INITIAL_SCAN_TO_PACK_SESSIONS,
  INITIAL_SMART_CARTONS,
  INITIAL_STOCK_BALANCES,
  processRetourScan,
  receiveSmartCartonScan,
  verifyOrderPackScan,
  type FifoBatchRecord,
  type ScanToPackOrderSession,
  type ScanVerificationOutcome,
  type SmartCartonRecord,
  type StockBalanceRecord,
} from "@/features/inventory-catalog/master-wms-catalog-engine";
import { DashboardTelemetryCard } from "@/components/dashboard/DashboardTelemetryCard";
import {
  DashboardMetricReportModal,
  type UnifiedMetricReportData,
} from "@/components/dashboard/DashboardMetricReportModal";
import { CompactProductSticker } from "@/components/shared/CompactProductSticker";

const STORAGE_KEY = "mlahfna_inventory_4bucket_v1";
const emptySubscribe = () => () => {};

type InventoryTab =
  | "BUCKETS"
  | "SMART_CARTONS"
  | "SCAN_TO_PACK"
  | "DEPOTAGE"
  | "FACTORY"
  | "LEDGER"
  | "RADAR_ACCOUNTING";

interface FactoryProductionBatch {
  batchId: string;
  sku: string;
  modelNameAr: string;
  brand: (typeof HOLDING_BRAND_NAMES)[number];
  dimensions: string;
  producedQty: number;
  unitCostMad: number;
  status: "READY_FOR_TRANSFER" | "IN_PRODUCTION" | "TRANSFERRED_TO_STOCK";
  createdAtDisplay: string;
}

const INITIAL_FACTORY_BATCHES: FactoryProductionBatch[] = [
  {
    batchId: "FAC-2026-901",
    sku: "MLH-MHJ-450",
    modelNameAr: "ملحفة المهجر حرير ملكي",
    brand: "MLAHFNA",
    dimensions: "4.50m × 1.50m",
    producedQty: 65,
    unitCostMad: 68,
    status: "READY_FOR_TRANSFER",
    createdAtDisplay: "اليوم • 09:40",
  },
  {
    batchId: "FAC-2026-902",
    sku: "MLH-TRK-3D",
    modelNameAr: "ملحفة تركي 3D مطرزة",
    brand: "MLAHFNA",
    dimensions: "4.50m × 1.50m",
    producedQty: 45,
    unitCostMad: 62,
    status: "READY_FOR_TRANSFER",
    createdAtDisplay: "اليوم • 10:15",
  },
  {
    batchId: "FAC-2026-903",
    sku: "MUQ-TNC-SOI-0001",
    modelNameAr: "طقم مقام كريب فاخر",
    brand: "MUQAM",
    dimensions: "4.50m × 1.50m",
    producedQty: 50,
    unitCostMad: 85,
    status: "IN_PRODUCTION",
    createdAtDisplay: "اليوم • 11:05",
  },
];

export function InventoryHubClient() {
  const isMounted = useSyncExternalStore(emptySubscribe, () => true, () => false);
  const [skus, setSkus] = useState<ContainerBornSkuRecord[]>(() =>
    reconcileFourBucketStockWithColis(INITIAL_CONTAINER_SKUS)
  );
  const [ledger, setLedger] = useState<StockMovementAuditEntry[]>(INITIAL_STOCK_LEDGER);
  const [hydrated, setHydrated] = useState(false);

  const [activeTab, setActiveTab] = useState<InventoryTab>("BUCKETS");
  const [brandFilter, setBrandFilter] = useState("ALL");
  const [selectedReport, setSelectedReport] =
    useState<UnifiedMetricReportData | null>(null);

  // Dépotage QR Reception state
  const [depSkuCode, setDepSkuCode] = useState("MLH-MHJ-450");
  const [expectedQty, setExpectedQty] = useState(50);
  const [scannedGoodQty, setScannedGoodQty] = useState(48);
  const [damagedQty, setDamagedQty] = useState(1);
  const [lastStickerBatch, setLastStickerBatch] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  // Smart Cartons (MONO / MIXED) & FIFO Batches state
  const [smartCartons, setSmartCartons] =
    useState<SmartCartonRecord[]>(INITIAL_SMART_CARTONS);
  const [fifoBatches, setFifoBatches] =
    useState<FifoBatchRecord[]>(INITIAL_FIFO_BATCHES);
  const [masterBalances, setMasterBalances] =
    useState<StockBalanceRecord[]>(INITIAL_STOCK_BALANCES);
  const [selectedCartonCode, setSelectedCartonCode] = useState("CTN-00008");
  const [cartonDamagedOverride, setCartonDamagedOverride] = useState(0);

  // Strict Scan-to-Pack & Retour Loop state
  const [packSessions, setPackSessions] = useState<ScanToPackOrderSession[]>(
    INITIAL_SCAN_TO_PACK_SESSIONS
  );
  const [activePackOrderNum, setActivePackOrderNum] = useState("MLH-2026-4101");
  const [packScanInput, setPackScanInput] = useState("");
  const [lastScanOutcome, setLastScanOutcome] =
    useState<ScanVerificationOutcome | null>(null);
  const [lastFifoDeductions, setLastFifoDeductions] = useState<
    Array<{
      sku: string;
      batchCode: string;
      fifoRackCode: string;
      qtyDeducted: number;
      unitLandedCostMad: number;
    }>
  >([]);
  const [retourSku, setRetourSku] = useState("MLH-MHJ-450");
  const [retourQty, setRetourQty] = useState(1);
  const [retourDisposition, setRetourDisposition] = useState<
    "RESTOCK_AVAILABLE" | "QUARANTINE_DAMAGED"
  >("RESTOCK_AVAILABLE");

  // Factory ("المصنع") Sub-Tab state
  const [factoryBatches, setFactoryBatches] = useState<FactoryProductionBatch[]>(
    INITIAL_FACTORY_BATCHES
  );
  const [factoryQrOrSku, setFactoryQrOrSku] = useState("MLH-MHJ-450");
  const [factoryModelName, setFactoryModelName] = useState("ملحفة المهجر حرير ملكي");
  const [factoryDimensions, setFactoryDimensions] = useState("4.50m × 1.50m");
  const [factoryProducedQty, setFactoryProducedQty] = useState(30);
  const [factoryUnitCostMad, setFactoryUnitCostMad] = useState(68);
  const [factorySubmitting, setFactorySubmitting] = useState(false);

  // Sync sub-tab with ?tab=factory query param if present
  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const tabParam = params.get("tab")?.toUpperCase();
      if (tabParam === "FACTORY") {
        setActiveTab("FACTORY");
      }
    } catch {
      // Ignore URLSearchParams errors
    }
  }, []);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as {
          skus?: ContainerBornSkuRecord[];
          ledger?: StockMovementAuditEntry[];
        };
        if (parsed.skus && parsed.skus.length > 0) {
          setSkus(reconcileFourBucketStockWithColis(parsed.skus));
        }
        if (parsed.ledger && parsed.ledger.length > 0) {
          setLedger(parsed.ledger);
        }
      }
    } catch {
      // Keep default reconciled state
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ skus, ledger }));
    } catch {
      // Ignore quota errors
    }
  }, [skus, ledger, hydrated]);

  const valuation = useMemo(() => computeInventoryAssetValuation(skus), [skus]);

  const filteredSkus = useMemo(
    () =>
      brandFilter === "ALL"
        ? skus
        : skus.filter((s) => s.brand === brandFilter),
    [skus, brandFilter]
  );

  const totalDisponible = skus.reduce((s, i) => s + i.buckets.stockDisponible, 0);
  const totalReserve = skus.reduce((s, i) => s + i.buckets.stockReserve, 0);
  const totalFiAlGhayeb = skus.reduce((s, i) => s + i.buckets.stockFiAlGhayeb, 0);
  const totalRetoursBloques = skus.reduce(
    (s, i) => s + i.buckets.stockRetoursBloques,
    0
  );

  const selectedDepSku =
    skus.find((s) => s.sku === depSkuCode) ?? skus[0];

  const activeCarton =
    smartCartons.find((c) => c.cartonCode === selectedCartonCode) ??
    smartCartons[0];

  const activePackSession =
    packSessions.find((s) => s.orderNumber === activePackOrderNum) ??
    packSessions[0];

  const handleReceiveSmartCarton = () => {
    if (!activeCarton) return;
    const overrides: Record<string, { receivedGoodQty: number; damagedQty: number }> =
      {};
    for (const item of activeCarton.items) {
      overrides[item.sku] = {
        receivedGoodQty: Math.max(0, item.expectedQty - cartonDamagedOverride),
        damagedQty: cartonDamagedOverride,
      };
    }

    const res = receiveSmartCartonScan({
      carton: activeCarton,
      scannedCountsBySku: overrides,
      balances: masterBalances,
      fifoBatches,
      processedIdempotencyKeys: new Set<string>(),
      idempotencyKey: `ui-ctn-${activeCarton.cartonCode}-${Date.now()}`,
      actorId: "Responsable Dépôt Casa",
    });

    setSmartCartons((prev) =>
      prev.map((c) =>
        c.cartonCode === activeCarton.cartonCode ? res.updatedCarton : c
      )
    );
    setMasterBalances(res.updatedBalances);
    if (res.newFifoBatches.length > 0) {
      setFifoBatches((prev) => [...res.newFifoBatches, ...prev]);
    }
    setToast(res.messageAr);
    window.setTimeout(() => setToast(null), 5000);
  };

  const handlePackBarcodeScan = (codeToScan?: string) => {
    if (!activePackSession) return;
    const raw = (codeToScan ?? packScanInput).trim();
    if (!raw) return;

    const outcome = verifyOrderPackScan({
      session: activePackSession,
      scannedCodeRaw: raw,
      catalogBalances: masterBalances,
    });
    setLastScanOutcome(outcome);
    setPackScanInput("");

    setPackSessions((prev) =>
      prev.map((s) =>
        s.orderNumber === activePackSession.orderNumber
          ? outcome.updatedSession
          : s
      )
    );

    if (outcome.canGenerateWaybill) {
      const fifo = finalizePackedOrderFifoDeduction({
        session: outcome.updatedSession,
        balances: masterBalances,
        fifoBatches,
      });
      if (fifo.success) {
        setMasterBalances(fifo.updatedBalances);
        setFifoBatches(fifo.updatedFifoBatches);
        setLastFifoDeductions(fifo.deductedSlices);
      }
    }
  };

  const handleProcessRetour = () => {
    const res = processRetourScan({
      orderNumber: activePackSession?.orderNumber ?? "MLH-2026-4101",
      waybillRef: `WB-${activePackSession?.orderNumber ?? "MLH-2026-4101"}`,
      courierName: activePackSession?.courierName ?? "Ozon Express",
      sku: retourSku,
      qty: retourQty,
      disposition: retourDisposition,
      notes:
        retourDisposition === "RESTOCK_AVAILABLE"
          ? "فحص بصري سليم — إعادة للمخزون المتاح"
          : "تلف مصنعي/نقل — تحويل للحجر والفحص",
      actorId: "Widad Belaaissoui / WMS",
      idempotencyKey: `ui-ret-${Date.now()}`,
      processedIdempotencyKeys: new Set<string>(),
      balances: masterBalances,
      fifoBatches,
    });
    setMasterBalances(res.updatedBalances);
    setFifoBatches(res.updatedFifoBatches);
    setToast(res.messageAr);
    window.setTimeout(() => setToast(null), 5000);
  };

  const handleConfirmDepotage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDepSku) return;
    const res = processDepotageReception(
      selectedDepSku,
      expectedQty,
      scannedGoodQty,
      damagedQty
    );

    setSkus((prev) =>
      prev.map((item) => (item.sku === selectedDepSku.sku ? res.updatedSku : item))
    );
    setLedger((prev) => [...res.auditEntries, ...prev]);
    setLastStickerBatch(res.qrStickerBatchCode);
    setToast(
      res.ecartShortageUnits + res.damagedUnits > 0
        ? `✅ تم تفريغ +${res.verifiedUnitsAdded} وحدة (${res.qrStickerBatchCode}) مع تسجيل Écart Dépotage بقيمة -${res.ecartFinancialImpactMad.toLocaleString("en-US")} MAD للمحاسبة.`
        : `✅ تفريغ Dépotage مطابق 100% (+${res.verifiedUnitsAdded} وحدة) — ملصقات ${res.qrStickerBatchCode} جاهزة للطباعة.`
    );
    window.setTimeout(() => setToast(null), 5000);
  };

  const kpiCards = [
    {
      id: "inv-asset-value",
      tone: "green" as const,
      icon: Coins,
      titleAr: "قيمة الأصل المخزني",
      subtitle: "Inventory Asset (Accounting)",
      value: valuation.totalAssetValueMad.toLocaleString("en-US"),
      currency: "MAD",
      badgeText: `${skus.length} SKU`,
      timeframeText: "Disponible + Réservé + في الغايب",
      goalPercent: 95,
      sparkline: [
        { period: "W1", value: 132000 },
        { period: "W2", value: 141000 },
        { period: "W3", value: 146000 },
        { period: "Now", value: valuation.totalAssetValueMad },
      ],
      analysis: `القيمة المحاسبية الحقيقية للأصل المخزني بناءً على التكلفة الفعلية من الحاوية (Unit Landed Cost) مع استثناء التالف (Déclassé: ${valuation.totalDeclasseLossMad.toLocaleString("en-US")} MAD).`,
    },
    {
      id: "inv-disponible",
      tone: "green" as const,
      icon: Package,
      titleAr: "المتوفر للبيع",
      subtitle: "Stock Disponible (Live)",
      value: String(totalDisponible),
      currency: "قطعة",
      badgeText: `${valuation.totalDisponibleValueMad.toLocaleString("en-US")} MAD`,
      timeframeText: "مكشوف لـ COLIS والذكاء الاصطناعي",
      goalPercent: 88,
      sparkline: [
        { period: "W1", value: 520 },
        { period: "W2", value: 545 },
        { period: "W3", value: 560 },
        { period: "Now", value: totalDisponible },
      ],
      analysis: `الرصيد الحي المتاح للبيع الفوري يمنع البيع على المكشوف عبر جميع البراندات الـ 7.`,
    },
    {
      id: "inv-custody",
      tone: "amber" as const,
      icon: Ship,
      titleAr: "محجوز + عهدة في الغايب",
      subtitle: "Réservé & En Transit",
      value: `${totalReserve} / ${totalFiAlGhayeb}`,
      currency: "قطعة",
      badgeText: `${(valuation.totalReserveValueMad + valuation.totalFiAlGhayebValueMad).toLocaleString("en-US")} MAD`,
      timeframeText: "متزامن حياً مع COLIS",
      goalPercent: 72,
      sparkline: [
        { period: "W1", value: 24 },
        { period: "W2", value: 22 },
        { period: "W3", value: 20 },
        { period: "Now", value: totalReserve + totalFiAlGhayeb },
      ],
      analysis: `محجوز للتجهيز (COLIS → في الانتظار): ${totalReserve} قطعة • في عهدة شركات التوصيل (في الغايب): ${totalFiAlGhayeb} قطعة.`,
    },
    {
      id: "inv-retours",
      tone: totalRetoursBloques > 0 ? ("red" as const) : ("green" as const),
      icon: AlertTriangle,
      titleAr: "مرتجعات بانتظار الفحص",
      subtitle: "Retours Bloqués / QR",
      value: String(totalRetoursBloques),
      currency: "قطعة",
      badgeText: totalRetoursBloques > 0 ? "تحقق بصري مطلوب" : "نظيف",
      timeframeText: "مرتبط بـ COLIS Retour QR",
      goalPercent: totalRetoursBloques > 0 ? 40 : 100,
      sparkline: [
        { period: "W1", value: 5 },
        { period: "W2", value: 4 },
        { period: "W3", value: 3 },
        { period: "Now", value: totalRetoursBloques },
      ],
      analysis: `المرتجعات تبقى محجوزة تحت Retours Bloqués ولا تعود إلى Stock Disponible إلا بعد المسح البصري QR ومطابقة الصورة المرجعية.`,
    },
  ];

  const stockoutRadar = useMemo(
    () =>
      [...skus]
        .map((s) => ({ sku: s, days: getDaysToStockout(s) }))
        .sort((a, b) => a.days - b.days),
    [skus]
  );

  return (
    <div className="min-h-screen w-full bg-[#121418] text-white p-4 sm:p-6 space-y-5">
      {/* Clean 2-Tier Executive Header */}
      <div className="rounded-2xl bg-[#1A1D24] border border-[#262A34] p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-[#021024] to-[#052659] border border-[#7DA0CA]/30 flex items-center justify-center text-[#7DA0CA]">
            <Layers className="h-6 w-6" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl font-semibold text-white">
                جرد المستودعات
              </h1>
              <span
                dir="ltr"
                className="rounded-full bg-[#021024]/50 border border-[#052659]/50 px-2.5 py-0.5 text-[11px] font-mono font-semibold text-[#7DA0CA] tabular-nums"
              >
                FIFO • QR • WMS
              </span>
            </div>
            <p className="text-xs text-white/65 mt-0.5">
              جرد الأرصدة الأربعة، استلام الكراتين الذكية (`MONO / MIXED`)، بوابة التحضير `Scan-to-Pack`، وسجل الحركات
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/products"
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#121418] border border-[#262A34] hover:border-[#7DA0CA] px-3.5 py-2 text-xs font-bold text-[#7DA0CA]"
          >
            <span>قسم الكتالوج والتسعير</span>
            <ArrowUpLeft className="h-3.5 w-3.5" />
          </Link>
          <Link
            href="/supply-chain"
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#052659] hover:bg-[#021024] px-3.5 py-2 text-xs font-bold text-white"
          >
            <Ship className="h-3.5 w-3.5" />
            <span>إطلاق حاوية / دفعة جديدة</span>
          </Link>
        </div>
      </div>

      {/* 4 KPI Cards (Click -> Drill-Down Modal ONLY, Never PDF Blob) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpiCards.map((card, idx) => (
          <DashboardTelemetryCard
            key={card.id}
            id={card.id}
            index={idx}
            tone={card.tone}
            icon={card.icon}
            titleAr={card.titleAr}
            subtitle={card.subtitle}
            value={card.value}
            currency={card.currency}
            badgeText={card.badgeText}
            timeframeText={card.timeframeText}
            goalPercent={card.goalPercent}
            isPositiveTrend={card.tone !== "red"}
            sparkline={card.sparkline}
            isMounted={isMounted}
            onClick={() =>
              setSelectedReport({
                id: card.id,
                category: "INVENTORY & ACCOUNTING BRIDGE",
                title: card.subtitle,
                titleAr: card.titleAr,
                value: card.value,
                currency: card.currency,
                achievementRate: `${card.goalPercent}%`,
                goalPercent: card.goalPercent,
                tone: card.tone,
                analysis: card.analysis,
                segments: valuation.byContainer.map((c) => ({
                  name: c.containerId,
                  nameAr: `حاوية ${c.containerId}`,
                  value: `${c.assetValueMad.toLocaleString("en-US")} MAD`,
                  badge: `${c.totalUnitsInAsset} pcs`,
                })),
                geography: valuation.byBrand.map((b) => ({
                  label: `${b.brand} (${b.totalUnitsInAsset} pcs)`,
                  amount: `${b.assetValueMad.toLocaleString("en-US")} MAD`,
                  numericAmount: b.assetValueMad,
                })),
                sparkline: card.sparkline,
              })
            }
          />
        ))}
      </div>

      {toast && (
        <div className="rounded-xl bg-emerald-500/15 border border-emerald-500/40 px-4 py-2.5 text-xs font-bold text-emerald-300">
          {toast}
        </div>
      )}

      {/* 6 Section Tabs */}
      <div className="flex flex-wrap items-center gap-2 rounded-2xl bg-[#1A1D24] border border-[#262A34] p-2">
        {[
          { id: "BUCKETS", label: "الأرصدة الأربعة (4-Bucket Stock)", icon: Layers },
          { id: "SMART_CARTONS", label: "كراتين الشحن الذكية (MONO / MIXED & FIFO)", icon: Ship },
          { id: "SCAN_TO_PACK", label: "بوابة Scan-to-Pack الصارمة والمرتجعات", icon: QrCode },
          { id: "DEPOTAGE", label: "تفريغ الحاويات (Dépotage QR)", icon: Package },
          { id: "FACTORY", label: "المصنع", icon: Factory },
          { id: "LEDGER", label: `سجل حركات المخزون (${ledger.length})`, icon: History },
          { id: "RADAR_ACCOUNTING", label: "رادار النفاد والتقييم المحاسبي", icon: ShieldCheck },
        ].map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id as InventoryTab)}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold cursor-pointer ${
                activeTab === t.id
                  ? "bg-[#052659] text-white"
                  : "text-slate-300 hover:text-white hover:bg-[#121418]"
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: 4-BUCKET LIVE STOCK MATRIX */}
      {activeTab === "BUCKETS" && (
        <div className="rounded-2xl bg-[#1A1D24] border border-[#262A34] p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-sm font-bold text-white">
              الأرصدة الأربعة لكل SKU (مرتبطة بالحاوية الأم و COLIS)
            </h2>
            <select
              value={brandFilter}
              onChange={(e) => setBrandFilter(e.target.value)}
              className="rounded-xl bg-[#121418] border border-[#262A34] px-3 py-2 text-xs text-white"
            >
              <option value="ALL">جميع البراندات (7)</option>
              {HOLDING_BRAND_NAMES.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-start border-collapse">
              <thead>
                <tr className="border-b border-[#262A34] text-[#94A3B8] font-mono">
                  <th className="py-2.5 px-3 text-start">المنتج / SKU / الحاوية الأم</th>
                  <th className="py-2.5 px-3 text-end">المتوفر للبيع</th>
                  <th className="py-2.5 px-3 text-end">محجوز للتجهيز</th>
                  <th className="py-2.5 px-3 text-end">عهدة «في الغايب»</th>
                  <th className="py-2.5 px-3 text-end">مرتجعات بانتظار الفحص</th>
                  <th className="py-2.5 px-3 text-end">تكلفة الوحدة (COGS)</th>
                  <th className="py-2.5 px-3 text-end">قيمة الأصل (MAD)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#262A34] font-mono tabular-nums">
                {filteredSkus.map((s) => {
                  const assetUnits =
                    s.buckets.stockDisponible +
                    s.buckets.stockReserve +
                    s.buckets.stockFiAlGhayeb;
                  const assetVal = assetUnits * s.unitLandedCostMad;
                  return (
                    <tr key={s.sku} className="hover:bg-white/[0.02]">
                      <td className="py-3 px-3 font-sans">
                        <div className="flex items-center gap-3">
                          <div
                            className="h-9 w-9 rounded-lg border border-white/15 flex items-center justify-center font-mono text-[9px] font-black shrink-0"
                            style={{
                              backgroundColor: s.thumbnailBg,
                              color: s.thumbnailAccent,
                            }}
                          >
                            {s.brand.slice(0, 3)}
                          </div>
                          <div>
                            <p className="font-bold text-white">{s.titleAr}</p>
                            <p dir="ltr" className="text-[10px] font-mono text-[#94A3B8]">
                              {s.sku} • <span className="text-[#7DA0CA]">{s.originContainerId}</span> • {s.variantSpec}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td dir="ltr" className="py-3 px-3 text-end font-black text-[#10B981]">
                        {s.buckets.stockDisponible}
                      </td>
                      <td dir="ltr" className="py-3 px-3 text-end text-amber-300">
                        {s.buckets.stockReserve}
                      </td>
                      <td dir="ltr" className="py-3 px-3 text-end text-[#7DA0CA]">
                        {s.buckets.stockFiAlGhayeb}
                      </td>
                      <td dir="ltr" className="py-3 px-3 text-end text-[#EF4444]">
                        {s.buckets.stockRetoursBloques}
                      </td>
                      <td dir="ltr" className="py-3 px-3 text-end text-slate-300">
                        {s.unitLandedCostMad} MAD
                      </td>
                      <td dir="ltr" className="py-3 px-3 text-end font-bold text-white">
                        {assetVal.toLocaleString("en-US")} MAD
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB: PRE-SHIP CONTAINER & SMART CARTONS (MONO / MIXED & FIFO BATCHES) */}
      {activeTab === "SMART_CARTONS" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-6 rounded-2xl bg-[#1A1D24] border border-[#262A34] p-5 space-y-4 text-xs">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                <Ship className="h-4 w-4 text-[#7DA0CA]" />
                <span>استلام الكراتين الذكية (Pre-Ship Smart Cartons MONO / MIXED)</span>
              </h3>
              <span
                dir="ltr"
                className="rounded-full bg-[#10B981]/15 border border-[#10B981]/35 px-2.5 py-0.5 text-[10px] font-mono text-[#10B981] tabular-nums"
              >
                Idempotency Lock ✓
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-white/70 mb-1">اختر الكرتونة الممسوحة (Carton QR)</label>
                <select
                  value={selectedCartonCode}
                  onChange={(e) => setSelectedCartonCode(e.target.value)}
                  className="w-full rounded-xl bg-[#121418] border border-[#262A34] px-3 py-2 font-mono text-white"
                >
                  {smartCartons.map((c) => (
                    <option key={c.cartonCode} value={c.cartonCode}>
                      {c.cartonCode} ({c.cartonType}) — {c.containerRef} [{c.status}]
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-white/70 mb-1">
                  تالف مكتشف أثناء الفحص (Damaged Qty)
                </label>
                <input
                  type="number"
                  min={0}
                  dir="ltr"
                  value={cartonDamagedOverride}
                  onChange={(e) =>
                    setCartonDamagedOverride(Math.max(0, Number(e.target.value)))
                  }
                  className="w-full rounded-xl bg-[#121418] border border-[#262A34] px-3 py-2 font-mono text-[#EF4444] tabular-nums"
                />
              </div>
            </div>

            {activeCarton && (
              <div className="rounded-xl bg-[#121418] border border-[#262A34] p-3.5 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#262A34] pb-2">
                  <CompactProductSticker
                    sku={activeCarton.cartonCode}
                    barcodeValue={activeCarton.barcodeValue}
                    qrPayload={activeCarton.qrPayload}
                    brand={activeCarton.items[0]?.brand ?? "MLAHFNA"}
                    subtitle={`${activeCarton.cartonType} • ${activeCarton.containerRef}`}
                    size="sm"
                    showPrintButton
                  />
                  <span
                    dir="ltr"
                    className="rounded-full bg-white/10 px-2.5 py-0.5 text-[10px] font-mono text-white/80"
                  >
                    {activeCarton.transportMode} • Cost Alloc: {activeCarton.costAllocationMethod}
                  </span>
                </div>

                <div className="space-y-2">
                  {activeCarton.items.map((item) => (
                    <div
                      key={item.sku}
                      className="rounded-lg bg-[#1A1D24] border border-white/[0.06] p-2.5 flex items-center justify-between gap-3"
                    >
                      <div>
                        <p className="font-semibold text-white">{item.productName}</p>
                        <p dir="ltr" className="text-[11px] font-mono text-white/70">
                          {item.sku} • {item.dimensions} • Rack: {item.suggestedFifoRack}
                        </p>
                      </div>
                      <div dir="ltr" className="text-end font-mono tabular-nums">
                        <span className="font-bold text-[#10B981]">
                          Expected: {item.expectedQty} pcs
                        </span>
                        <span className="block text-[10px] text-white/65">
                          Base: {item.baseUnitCostMad} MAD
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleReceiveSmartCarton}
                className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#10B981] hover:bg-emerald-500 px-4 py-2.5 font-semibold text-[#0B0B0C] cursor-pointer"
              >
                <CheckCircle2 className="h-4 w-4" />
                <span>تأكيد استلام الكرتونة ➔ رفوف FIFO + تثبيت Landed Cost</span>
              </button>
              <button
                type="button"
                onClick={() => typeof window !== "undefined" && window.print()}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#121418] border border-[#262A34] px-3.5 py-2.5 font-medium text-[#7DA0CA] cursor-pointer"
              >
                <Printer className="h-4 w-4" />
                <span>طباعة ملصق الكرتونة</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-6 rounded-2xl bg-[#1A1D24] border border-[#262A34] p-5 space-y-3 text-xs">
            <h3 className="text-sm font-semibold text-white">
              دفعات ورفوف FIFO النشطة (`fifo_batches` — الأقدم يُخصم أولاً مع تثبيت Landed Cost)
            </h3>
            <div className="space-y-2 font-mono tabular-nums">
              {fifoBatches.map((b) => (
                <div
                  key={b.id}
                  className="rounded-xl bg-[#121418] border border-[#262A34] p-3 flex items-center justify-between gap-3"
                >
                  <div>
                    <p dir="ltr" className="font-bold text-white">
                      {b.batchCode}
                    </p>
                    <p dir="ltr" className="text-[11px] text-white/70">
                      SKU: {b.sku} • Rack:{" "}
                      <span className="text-[#7DA0CA] font-semibold">{b.fifoRackCode}</span>{" "}
                      • Landed: {b.unitLandedCostMad} MAD
                    </p>
                  </div>
                  <div dir="ltr" className="text-end">
                    <span className="rounded-full bg-[#10B981]/15 border border-[#10B981]/35 px-2.5 py-0.5 text-xs font-bold text-[#10B981]">
                      {b.remainingQty} / {b.initialQty} pcs
                    </span>
                    <span className="block text-[10px] text-white/60 mt-1">
                      {b.receivedAt.slice(0, 10)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB: STRICT SCAN-TO-PACK VERIFICATION GATE & RETOUR LOOP */}
      {activeTab === "SCAN_TO_PACK" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-7 rounded-2xl bg-[#1A1D24] border border-[#262A34] p-5 space-y-4 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                <QrCode className="h-4 w-4 text-[#10B981]" />
                <span>بوابة Scan-to-Pack الصارمة (قفل البوليصة حتى تطابق `scanned_qty === ordered_qty`)</span>
              </h3>
              <select
                value={activePackOrderNum}
                onChange={(e) => {
                  setActivePackOrderNum(e.target.value);
                  setLastScanOutcome(null);
                }}
                className="rounded-xl bg-[#121418] border border-[#262A34] px-3 py-1.5 font-mono text-white"
              >
                {packSessions.map((s) => (
                  <option key={s.orderNumber} value={s.orderNumber}>
                    {s.orderNumber} — {s.customerName} ({s.brand}) [{s.fulfillmentStatus}]
                  </option>
                ))}
              </select>
            </div>

            {/* Barcode Scan Input + Quick Simulation Buttons */}
            <div className="flex flex-wrap items-center gap-2">
              <input
                type="text"
                dir="ltr"
                value={packScanInput}
                onChange={(e) => setPackScanInput(e.target.value)}
                placeholder="امسح باركود Code 128 أو QR للمنتج..."
                className="flex-1 min-w-[200px] rounded-xl bg-[#121418] border border-[#262A34] px-3 py-2 font-mono text-white tabular-nums"
              />
              <button
                type="button"
                onClick={() => handlePackBarcodeScan()}
                className="rounded-xl bg-[#052659] px-4 py-2 font-semibold text-white cursor-pointer"
              >
                مسح وتحقق
              </button>
              <button
                type="button"
                onClick={() =>
                  handlePackBarcodeScan(
                    activePackSession?.items[0]?.barcodeValue ?? "C128-MLHMHJ450"
                  )
                }
                className="rounded-xl bg-[#10B981]/15 border border-[#10B981]/40 px-3 py-2 font-mono text-[#10B981] cursor-pointer"
              >
                تجربة تطابق ✓ ({activePackSession?.items[0]?.sku})
              </button>
              <button
                type="button"
                onClick={() => handlePackBarcodeScan("C128-DOUSLK450")}
                className="rounded-xl bg-[#EF4444]/15 border border-[#EF4444]/40 px-3 py-2 font-mono text-[#EF4444] cursor-pointer"
              >
                تجربة خطأ 🚨 (DOU-SLK-450)
              </button>
            </div>

            {/* Order Items Progress & Waybill Gate */}
            {activePackSession && (
              <div className="space-y-2.5">
                {activePackSession.items.map((item) => (
                  <div
                    key={item.sku}
                    className={`rounded-xl border p-3.5 flex items-center justify-between gap-3 ${
                      item.isVerified
                        ? "bg-[#10B981]/10 border-[#10B981]/40"
                        : "bg-[#121418] border-[#262A34]"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className="h-11 w-11 rounded-xl border border-white/15 flex items-center justify-center font-mono text-[10px] font-bold"
                        style={{
                          backgroundColor: item.thumbnailBg,
                          color: item.thumbnailAccent,
                        }}
                      >
                        {item.brand.slice(0, 3)}
                      </div>
                      <div>
                        <p className="font-semibold text-white">{item.productName}</p>
                        <p dir="ltr" className="text-[11px] font-mono text-white/70">
                          {item.sku} • {item.barcodeValue} • {item.dimensions}
                        </p>
                      </div>
                    </div>
                    <div dir="ltr" className="text-end font-mono tabular-nums">
                      <span
                        className={`text-sm font-bold ${
                          item.isVerified ? "text-[#10B981]" : "text-[#F59E0B]"
                        }`}
                      >
                        {item.scannedQty} / {item.orderedQty} pcs
                      </span>
                      <span className="block text-[10px] text-white/65">
                        {item.isVerified ? "VERIFIED ✓" : "LOCKED 🔒"}
                      </span>
                    </div>
                  </div>
                ))}

                <div className="rounded-xl bg-[#121418] border border-[#262A34] p-3 flex items-center justify-between">
                  <span className="text-white/75">حالة بوليصة الشحن (Waybill Gate):</span>
                  {activePackSession.fulfillmentStatus === "PACKED_VERIFIED" ? (
                    <span
                      dir="ltr"
                      className="rounded-full bg-[#10B981]/15 border border-[#10B981]/40 px-3 py-1 font-mono font-bold text-[#10B981]"
                    >
                      UNLOCKED • {activePackSession.waybillRef}
                    </span>
                  ) : (
                    <span className="rounded-full bg-[#F59E0B]/15 border border-[#F59E0B]/40 px-3 py-1 font-medium text-[#F59E0B]">
                      مقفلة حتى اكتمال المسح الضوئي 🔒
                    </span>
                  )}
                </div>
              </div>
            )}

            {/* Match (#10B981) or Side-by-Side Mismatch (#EF4444) Alert */}
            {lastScanOutcome && (
              <div
                className="rounded-xl border p-3.5 space-y-2.5"
                style={{
                  borderColor: `${lastScanOutcome.tone}66`,
                  backgroundColor: `${lastScanOutcome.tone}18`,
                }}
              >
                <p
                  className="font-semibold"
                  style={{ color: lastScanOutcome.tone }}
                >
                  {lastScanOutcome.messageAr}
                </p>

                {lastScanOutcome.result === "MISMATCH" &&
                  lastScanOutcome.expectedItem &&
                  lastScanOutcome.scannedProductPreview && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                      <div className="rounded-lg bg-[#0B0B0C]/90 border border-[#10B981]/40 p-2.5">
                        <span className="text-[10px] font-semibold text-[#10B981]">
                          المنتج المتوقع في الطلبية (Expected):
                        </span>
                        <p className="font-semibold text-white mt-0.5">
                          {lastScanOutcome.expectedItem.productName}
                        </p>
                        <p dir="ltr" className="font-mono text-[11px] text-[#7DA0CA]">
                          {lastScanOutcome.expectedItem.sku} •{" "}
                          {lastScanOutcome.expectedItem.dimensions}
                        </p>
                      </div>
                      <div className="rounded-lg bg-[#0B0B0C]/90 border border-[#EF4444]/40 p-2.5">
                        <span className="text-[10px] font-semibold text-[#EF4444]">
                          المنتج الممسوح بالخطأ (Scanned):
                        </span>
                        <p className="font-semibold text-white mt-0.5">
                          {lastScanOutcome.scannedProductPreview.productName}
                        </p>
                        <p dir="ltr" className="font-mono text-[11px] text-[#EF4444]">
                          {lastScanOutcome.scannedProductPreview.sku} •{" "}
                          {lastScanOutcome.scannedProductPreview.dimensions}
                        </p>
                      </div>
                    </div>
                  )}
              </div>
            )}

            {lastFifoDeductions.length > 0 && (
              <div className="rounded-xl bg-[#10B981]/10 border border-[#10B981]/30 p-3 space-y-1">
                <p className="font-semibold text-[#10B981]">
                  خصم تلقائي من أقدم دفعات FIFO (`ORDER_PACK_DEDUCT`):
                </p>
                {lastFifoDeductions.map((d, i) => (
                  <p key={`${d.batchCode}-${i}`} dir="ltr" className="font-mono text-[11px] text-white">
                    -{d.qtyDeducted} pcs from {d.batchCode} ({d.fifoRackCode}) @ {d.unitLandedCostMad} MAD
                  </p>
                ))}
              </div>
            )}
          </div>

          {/* Retour QR Scan & Disposition Loop */}
          <div className="lg:col-span-5 rounded-2xl bg-[#1A1D24] border border-[#262A34] p-5 space-y-4 text-xs">
            <h3 className="text-sm font-semibold text-white">
              معالجة المرتجعات بالباركود (`Retour` Loop: المتاح vs الحجر التالف)
            </h3>
            <p className="text-white/65">
              توجيه المرتجع السليم مباشرة إلى `available_qty` أو عزل التالف في `quarantine_damaged_qty` مع قفل منع الازدواجية `idempotency_key`.
            </p>

            <div className="space-y-3">
              <div>
                <label className="block text-white/70 mb-1">المنتج المرتجع (SKU)</label>
                <select
                  value={retourSku}
                  onChange={(e) => setRetourSku(e.target.value)}
                  className="w-full rounded-xl bg-[#121418] border border-[#262A34] px-3 py-2 font-mono text-white"
                >
                  {masterBalances.map((b) => (
                    <option key={b.sku} value={b.sku}>
                      {b.sku} — {b.productName} (Available: {b.availableQty} | Quarantine: {b.quarantineDamagedQty})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-white/70 mb-1">الكمية (Qty)</label>
                  <input
                    type="number"
                    min={1}
                    dir="ltr"
                    value={retourQty}
                    onChange={(e) => setRetourQty(Math.max(1, Number(e.target.value)))}
                    className="w-full rounded-xl bg-[#121418] border border-[#262A34] px-3 py-2 font-mono text-white tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-white/70 mb-1">قرار الفحص (Disposition)</label>
                  <select
                    value={retourDisposition}
                    onChange={(e) =>
                      setRetourDisposition(
                        e.target.value as "RESTOCK_AVAILABLE" | "QUARANTINE_DAMAGED"
                      )
                    }
                    className="w-full rounded-xl bg-[#121418] border border-[#262A34] px-3 py-2 text-white"
                  >
                    <option value="RESTOCK_AVAILABLE">سليم ➔ إعادة للمتاح للبيع</option>
                    <option value="QUARANTINE_DAMAGED">تالف ➔ حجر وفحص (Quarantine)</option>
                  </select>
                </div>
              </div>

              <button
                type="button"
                onClick={handleProcessRetour}
                className="w-full rounded-xl bg-gradient-to-l from-[#052659] to-[#021024] px-4 py-2.5 font-semibold text-white cursor-pointer"
              >
                اعتماد مسح المرتجع وتحديث الأرصدة
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: STAGE 5 CONTAINER UNLOADING (DÉPOTAGE QR RECEPTION) */}
      {activeTab === "DEPOTAGE" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <form
            onSubmit={handleConfirmDepotage}
            className="rounded-2xl bg-[#1A1D24] border border-[#262A34] p-5 space-y-4 text-xs"
          >
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <QrCode className="h-4 w-4 text-[#7DA0CA]" />
              <span>محطة تفريغ الحاوية — المرحلة 5 (Dépotage QR Reception)</span>
            </h3>
            <p className="text-[#94A3B8]">
              مسح الكراتين/الوحدات الواردة مقابل Packing List PDF، زيادة Stock Disponible، توليد ملصقات QR، وتوثيق أي Écart Dépotage تلقائياً للمحاسبة.
            </p>

            <div>
              <label className="block text-slate-300 mb-1">اختر الـ SKU والحاوية الأم</label>
              <select
                value={depSkuCode}
                onChange={(e) => setDepSkuCode(e.target.value)}
                className="w-full rounded-xl bg-[#121418] border border-[#262A34] px-3 py-2 text-white"
              >
                {skus.map((s) => (
                  <option key={s.sku} value={s.sku}>
                    {s.sku} — {s.titleAr} ({s.originContainerId} • Landed Cost: {s.unitLandedCostMad} MAD)
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-slate-300 mb-1">كمية Packing List</label>
                <input
                  type="number"
                  min={1}
                  value={expectedQty}
                  onChange={(e) => setExpectedQty(Math.max(1, Number(e.target.value) || 1))}
                  dir="ltr"
                  className="w-full rounded-xl bg-[#121418] border border-[#262A34] px-3 py-2 font-mono text-white tabular-nums"
                />
              </div>
              <div>
                <label className="block text-slate-300 mb-1">سليمة ممسوحة QR</label>
                <input
                  type="number"
                  min={0}
                  value={scannedGoodQty}
                  onChange={(e) => setScannedGoodQty(Math.max(0, Number(e.target.value) || 0))}
                  dir="ltr"
                  className="w-full rounded-xl bg-[#121418] border border-[#262A34] px-3 py-2 font-mono text-[#10B981] font-bold tabular-nums"
                />
              </div>
              <div>
                <label className="block text-slate-300 mb-1">تالف (Déclassé)</label>
                <input
                  type="number"
                  min={0}
                  value={damagedQty}
                  onChange={(e) => setDamagedQty(Math.max(0, Number(e.target.value) || 0))}
                  dir="ltr"
                  className="w-full rounded-xl bg-[#121418] border border-[#262A34] px-3 py-2 font-mono text-[#EF4444] font-bold tabular-nums"
                />
              </div>
            </div>

            <div className="rounded-xl bg-[#121418] border border-[#262A34] p-3 flex items-center justify-between">
              <span className="text-[#94A3B8]">النقص المحسوب (Écart Dépotage):</span>
              <span dir="ltr" className="font-mono font-bold text-[#EF4444] tabular-nums">
                {Math.max(0, expectedQty - scannedGoodQty - damagedQty)} نقص + {damagedQty} تالف
              </span>
            </div>

            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#10B981] hover:bg-emerald-500 px-4 py-2.5 font-bold text-[#0B0B0C] cursor-pointer"
            >
              <CheckCircle2 className="h-4 w-4" />
              <span>اعتماد التفريغ + تحديث Stock Disponible + توليد ملصقات QR</span>
            </button>
          </form>

          <div className="rounded-2xl bg-[#1A1D24] border border-[#262A34] p-5 space-y-4 text-xs">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Printer className="h-4 w-4 text-[#7DA0CA]" />
              <span>ملصقات QR المولّدة للوحدات / الدفعة (Unit &amp; Batch QR Stickers)</span>
            </h3>
            <div className="rounded-2xl bg-[#121418] border border-[#262A34] p-5 space-y-3 flex flex-col items-center text-center">
              <CompactProductSticker
                sku={selectedDepSku.sku}
                barcodeValue={`C128-${selectedDepSku.sku.replace(/-/g, "")}`}
                brand={selectedDepSku.brand}
                subtitle={selectedDepSku.variantSpec}
                priceMad={selectedDepSku.retailPriceMad}
                size="md"
                showPrintButton
              />
              <p dir="ltr" className="font-mono font-black text-sm text-white">
                {lastStickerBatch ?? `QR-DEP-${selectedDepSku.originContainerId}-${selectedDepSku.sku}`}
              </p>
              <p className="text-[#94A3B8]">
                {selectedDepSku.titleAr} • {selectedDepSku.brand} • {selectedDepSku.variantSpec}
              </p>
              <button
                type="button"
                onClick={() => typeof window !== "undefined" && window.print()}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#052659] hover:bg-[#021024] px-4 py-2 font-bold text-white cursor-pointer"
              >
                <Printer className="h-4 w-4" />
                <span>طباعة ملصقات QR للدفعة (50×30mm)</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TAB: FACTORY ("المصنع") — PRODUCTION SUMMARY, QUICK QR/SKU INPUT & STOCK TRANSFER */}
      {activeTab === "FACTORY" && (() => {
        const readyToTransferUnits = factoryBatches
          .filter((b) => b.status === "READY_FOR_TRANSFER")
          .reduce((acc, b) => acc + b.producedQty, 0);
        const inProductionUnits = factoryBatches
          .filter((b) => b.status === "IN_PRODUCTION")
          .reduce((acc, b) => acc + b.producedQty, 0);
        const totalProductionCostMad = factoryBatches.reduce(
          (acc, b) => acc + b.producedQty * b.unitCostMad,
          0
        );

        const handleFactorySubmit = async (e: React.FormEvent) => {
          e.preventDefault();
          const cleanedSku = factoryQrOrSku.trim().toUpperCase();
          if (!cleanedSku || factoryProducedQty <= 0) return;

          setFactorySubmitting(true);
          try {
            await fetch("/api/usine/scan", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                ordreDeFabId: "OF-2026-001",
                operatorName: "ورشة المصنع",
                targetStage: "WMS_READY",
                qtyProcessed: factoryProducedQty,
                defectCode: "NONE",
                tabletMode: false,
              }),
            });
          } catch {
            // Continue local state update even if offline
          } finally {
            setFactorySubmitting(false);
          }

          const matchedSku = skus.find((s) => s.sku.toUpperCase() === cleanedSku);
          const newBatch: FactoryProductionBatch = {
            batchId: `FAC-2026-${900 + factoryBatches.length + 1}`,
            sku: cleanedSku,
            modelNameAr: matchedSku?.titleAr ?? (factoryModelName.trim() || cleanedSku),
            brand: matchedSku?.brand ?? "MLAHFNA",
            dimensions: factoryDimensions.trim() || "4.50m × 1.50m",
            producedQty: factoryProducedQty,
            unitCostMad: factoryUnitCostMad,
            status: "READY_FOR_TRANSFER",
            createdAtDisplay: "الآن • مسح QR",
          };

          setFactoryBatches((prev) => [newBatch, ...prev]);
          setToast(
            `✅ تم تسجيل دفعة المصنع ${newBatch.batchId} (${newBatch.sku} • +${newBatch.producedQty} وحدة) وإرسالها إلى API المصنع.`
          );
          window.setTimeout(() => setToast(null), 5000);
        };

        const handleTransferBatchToStock = (batch: FactoryProductionBatch) => {
          if (batch.status === "TRANSFERRED_TO_STOCK") return;

          setFactoryBatches((prev) =>
            prev.map((item) =>
              item.batchId === batch.batchId
                ? { ...item, status: "TRANSFERRED_TO_STOCK" }
                : item
            )
          );

          setSkus((prev) => {
            const exists = prev.some((s) => s.sku === batch.sku);
            if (!exists) return prev;
            return prev.map((s) =>
              s.sku === batch.sku
                ? {
                    ...s,
                    buckets: {
                      ...s.buckets,
                      stockDisponible:
                        s.buckets.stockDisponible + batch.producedQty,
                    },
                  }
                : s
            );
          });

          const nowIso = new Date().toISOString();
          const auditEntry: StockMovementAuditEntry = {
            id: `LED-FAC-${Date.now()}`,
            timestampIso: nowIso,
            displayTime: nowIso.replace("T", " ").slice(0, 19),
            type: "DEPOTAGE_IN",
            sku: batch.sku,
            brand: batch.brand,
            referenceCode: batch.batchId,
            deltaUnits: batch.producedQty,
            bucketAffected: "stockDisponible",
            operator: "مسؤول المصنع",
            reasonAr: `ترحيل دفعة إنتاج المصنع (${batch.modelNameAr} • ${batch.dimensions}) إلى المخزون المتاح`,
            accountingImpactMad: batch.producedQty * batch.unitCostMad,
          };
          setLedger((prev) => [auditEntry, ...prev]);

          setToast(
            `✅ تم ترحيل دفعة المصنع ${batch.batchId} (+${batch.producedQty} وحدة من ${batch.sku}) إلى المخزون المتاح (Stock Disponible).`
          );
          window.setTimeout(() => setToast(null), 5000);
        };

        return (
          <div className="space-y-4">
            {/* 1. بطاقات ملخص سريعة للإنتاج */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="rounded-2xl bg-[#1A1D24] border border-[#262A34] p-5 space-y-1.5">
                <div className="flex items-center justify-between text-xs text-slate-300">
                  <span className="font-bold">إنتاج اليوم الجاهز للتحويل</span>
                  <CheckCircle2 className="h-4 w-4 text-[#10B981]" />
                </div>
                <p
                  dir="ltr"
                  className="text-2xl font-black font-mono tabular-nums text-[#10B981]"
                >
                  {readyToTransferUnits.toLocaleString("en-US")} pcs
                </p>
                <p className="text-[11px] text-[#94A3B8]">
                  دفعات مكتملة الفحص وجاهزة للترحيل إلى المخزون المتاح
                </p>
              </div>

              <div className="rounded-2xl bg-[#1A1D24] border border-[#262A34] p-5 space-y-1.5">
                <div className="flex items-center justify-between text-xs text-slate-300">
                  <span className="font-bold">قيد التصنيع</span>
                  <Factory className="h-4 w-4 text-[#7DA0CA]" />
                </div>
                <p
                  dir="ltr"
                  className="text-2xl font-black font-mono tabular-nums text-white"
                >
                  {inProductionUnits.toLocaleString("en-US")} pcs
                </p>
                <p className="text-[11px] text-[#94A3B8]">
                  وحدات جارية على خطوط الإنتاج والتفصيل حالياً
                </p>
              </div>

              <div className="rounded-2xl bg-[#1A1D24] border border-[#262A34] p-5 space-y-1.5">
                <div className="flex items-center justify-between text-xs text-slate-300">
                  <span className="font-bold">تكلفة الإنتاج (MAD)</span>
                  <Coins className="h-4 w-4 text-[#F59E0B]" />
                </div>
                <p
                  dir="ltr"
                  className="text-2xl font-black font-mono tabular-nums text-[#C1E8FF]"
                >
                  {totalProductionCostMad.toLocaleString("en-US")} MAD
                </p>
                <p className="text-[11px] text-[#94A3B8]">
                  إجمالي تكلفة المواد والتشغيل لدفعات الإنتاج المسجلة
                </p>
              </div>
            </div>

            {/* 2. نموذج إدخال سريع لمسح QR / رمز SKU وإدخال الكمية المنتجة */}
            <form
              onSubmit={handleFactorySubmit}
              className="rounded-2xl bg-[#1A1D24] border border-[#262A34] p-5 space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <QrCode className="h-4 w-4 text-[#7DA0CA]" />
                  <span>إدخال سريع لدفعة إنتاج جديدة (مسح QR / رمز SKU)</span>
                </h3>
                <span className="text-[11px] font-mono text-[#7DA0CA]">
                  POST /api/usine/scan
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 text-xs">
                <div>
                  <label className="text-[#94A3B8] block mb-1">
                    مسح QR / رمز SKU
                  </label>
                  <input
                    type="text"
                    value={factoryQrOrSku}
                    onChange={(e) => {
                      const val = e.target.value;
                      setFactoryQrOrSku(val);
                      const found = skus.find(
                        (s) => s.sku.toUpperCase() === val.trim().toUpperCase()
                      );
                      if (found) setFactoryModelName(found.titleAr);
                    }}
                    placeholder="مثال: MLH-MHJ-450"
                    className="w-full rounded-xl bg-[#121418] border border-[#262A34] px-3 py-2 font-mono text-white"
                  />
                </div>

                <div>
                  <label className="text-[#94A3B8] block mb-1">
                    اسم الموديل
                  </label>
                  <input
                    type="text"
                    value={factoryModelName}
                    onChange={(e) => setFactoryModelName(e.target.value)}
                    placeholder="ملحفة المهجر حرير ملكي"
                    className="w-full rounded-xl bg-[#121418] border border-[#262A34] px-3 py-2 text-white"
                  />
                </div>

                <div>
                  <label className="text-[#94A3B8] block mb-1">
                    المقاس
                  </label>
                  <input
                    type="text"
                    value={factoryDimensions}
                    onChange={(e) => setFactoryDimensions(e.target.value)}
                    placeholder="4.50m × 1.50m"
                    className="w-full rounded-xl bg-[#121418] border border-[#262A34] px-3 py-2 font-mono text-white"
                  />
                </div>

                <div>
                  <label className="text-[#94A3B8] block mb-1">
                    الكمية المنتجة
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={factoryProducedQty}
                    onChange={(e) =>
                      setFactoryProducedQty(Number(e.target.value) || 0)
                    }
                    className="w-full rounded-xl bg-[#121418] border border-[#262A34] px-3 py-2 font-mono tabular-nums text-[#10B981]"
                  />
                </div>

                <div>
                  <label className="text-[#94A3B8] block mb-1">
                    تكلفة الوحدة (MAD)
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={factoryUnitCostMad}
                    onChange={(e) =>
                      setFactoryUnitCostMad(Number(e.target.value) || 0)
                    }
                    className="w-full rounded-xl bg-[#121418] border border-[#262A34] px-3 py-2 font-mono tabular-nums text-white"
                  />
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={factorySubmitting}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#052659] hover:bg-[#5483B3] disabled:opacity-50 px-5 py-2.5 text-xs font-black text-white transition-colors cursor-pointer"
                >
                  <Send className="h-3.5 w-3.5" />
                  <span>
                    {factorySubmitting
                      ? "جاري الحفظ والإرسال..."
                      : "حفظ وإرسال للـ API الخاص بالمصنع"}
                  </span>
                </button>
              </div>
            </form>

            {/* 3. جدول دفعات الإنتاج مع زر ترحيل / تحويل للمخزون */}
            <div className="rounded-2xl bg-[#1A1D24] border border-[#262A34] p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-white">
                  جدول دفعات الإنتاج والترحيل للمخزون ({factoryBatches.length})
                </h3>
                <span className="text-xs text-[#94A3B8]">
                  ترحيل مباشر إلى رصيد المخزون المتاح (Stock Disponible)
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-xs text-right border-collapse">
                  <thead>
                    <tr className="border-b border-[#262A34] text-[#94A3B8]">
                      <th className="py-2.5 px-3">رقم الدفعة</th>
                      <th className="py-2.5 px-3">الموديل / SKU</th>
                      <th className="py-2.5 px-3">المقاس</th>
                      <th className="py-2.5 px-3">الكمية المنتجة</th>
                      <th className="py-2.5 px-3">التكلفة (MAD)</th>
                      <th className="py-2.5 px-3">الحالة</th>
                      <th className="py-2.5 px-3 text-left">الإجراء</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#262A34]">
                    {factoryBatches.map((batch) => {
                      const batchCost = batch.producedQty * batch.unitCostMad;
                      return (
                        <tr
                          key={batch.batchId}
                          className="hover:bg-[#121418]/70 transition-colors"
                        >
                          <td className="py-3 px-3 font-mono font-bold text-[#C1E8FF]">
                            {batch.batchId}
                            <div className="text-[10px] font-sans text-[#94A3B8]">
                              {batch.createdAtDisplay}
                            </div>
                          </td>
                          <td className="py-3 px-3">
                            <div className="font-bold text-white">
                              {batch.modelNameAr}
                            </div>
                            <div
                              dir="ltr"
                              className="text-[11px] font-mono text-[#7DA0CA]"
                            >
                              {batch.sku} • {batch.brand}
                            </div>
                          </td>
                          <td
                            dir="ltr"
                            className="py-3 px-3 font-mono text-slate-200"
                          >
                            {batch.dimensions}
                          </td>
                          <td
                            dir="ltr"
                            className="py-3 px-3 font-mono tabular-nums font-black text-[#10B981]"
                          >
                            +{batch.producedQty} pcs
                          </td>
                          <td
                            dir="ltr"
                            className="py-3 px-3 font-mono tabular-nums text-white"
                          >
                            {batchCost.toLocaleString("en-US")} MAD
                          </td>
                          <td className="py-3 px-3">
                            {batch.status === "TRANSFERRED_TO_STOCK" ? (
                              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 border border-emerald-500/40 px-2.5 py-0.5 text-[11px] font-bold text-[#10B981]">
                                تم الترحيل للمخزون ✓
                              </span>
                            ) : batch.status === "READY_FOR_TRANSFER" ? (
                              <span className="inline-flex items-center gap-1 rounded-full bg-[#052659] border border-[#5483B3]/50 px-2.5 py-0.5 text-[11px] font-bold text-[#C1E8FF]">
                                جاهز للتحويل
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 border border-amber-500/40 px-2.5 py-0.5 text-[11px] font-bold text-[#F59E0B]">
                                قيد التصنيع
                              </span>
                            )}
                          </td>
                          <td className="py-3 px-3 text-left">
                            <button
                              type="button"
                              disabled={batch.status === "TRANSFERRED_TO_STOCK"}
                              onClick={() => handleTransferBatchToStock(batch)}
                              className="inline-flex items-center gap-1.5 rounded-xl bg-[#052659] hover:bg-[#5483B3] disabled:opacity-40 px-3 py-1.5 text-[11px] font-bold text-white transition-colors cursor-pointer"
                            >
                              <ArrowRightLeft className="h-3.5 w-3.5" />
                              <span>
                                {batch.status === "TRANSFERRED_TO_STOCK"
                                  ? "تم التحويل"
                                  : "ترحيل للمخزون"}
                              </span>
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        );
      })()}

      {/* TAB 3: IMMUTABLE STOCK MOVEMENT AUDIT LEDGER */}
      {activeTab === "LEDGER" && (
        <div className="rounded-2xl bg-[#1A1D24] border border-[#262A34] p-5 space-y-3">
          <h3 className="text-sm font-bold text-white">
            سجل حركات المخزون غير القابل للتعديل (Immutable Stock Audit Ledger)
          </h3>
          <div className="space-y-2">
            {ledger.map((ev) => (
              <div
                key={ev.id}
                className="rounded-xl bg-[#121418] border border-[#262A34] p-3.5 flex flex-wrap items-center justify-between gap-3 text-xs"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-mono font-bold ${
                        ev.type === "DEPOTAGE_IN" || ev.type === "RETURN_VISUAL_RESTOCK_IN"
                          ? "bg-emerald-500/15 text-[#10B981]"
                          : ev.type === "DEPOTAGE_ECART" || ev.type === "DAMAGED_DECLASSE"
                          ? "bg-[#EF4444]/15 text-[#EF4444]"
                          : "bg-amber-500/15 text-amber-300"
                      }`}
                    >
                      {ev.type}
                    </span>
                    <span dir="ltr" className="font-mono font-bold text-white">
                      {ev.sku}
                    </span>
                    <span dir="ltr" className="font-mono text-[#7DA0CA]">
                      Ref: {ev.referenceCode}
                    </span>
                  </div>
                  <p className="text-slate-300">{ev.reasonAr}</p>
                  <p className="text-[10px] text-[#94A3B8]">المشغّل: {ev.operator}</p>
                </div>

                <div dir="ltr" className="text-end font-mono tabular-nums">
                  <p
                    className={`font-black ${
                      ev.deltaUnits >= 0 ? "text-[#10B981]" : "text-[#EF4444]"
                    }`}
                  >
                    {ev.deltaUnits >= 0 ? `+${ev.deltaUnits}` : ev.deltaUnits} pcs
                  </p>
                  <p className="text-[10px] text-[#94A3B8]">{ev.displayTime}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: SMART REORDER RADAR & ACCOUNTING VALUATION BRIDGE */}
      {activeTab === "RADAR_ACCOUNTING" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="rounded-2xl bg-[#1A1D24] border border-[#262A34] p-5 space-y-3">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-[#EF4444]" />
              <span>رادار النفاد وإعادة الطلب (&lt; 14 يوم)</span>
            </h3>
            <div className="space-y-2 text-xs">
              {stockoutRadar.map(({ sku, days }) => (
                <div
                  key={sku.sku}
                  className={`rounded-xl border p-3 flex items-center justify-between gap-3 ${
                    days < 14
                      ? "bg-[#EF4444]/10 border-[#EF4444]/40"
                      : "bg-[#121418] border-[#262A34]"
                  }`}
                >
                  <div>
                    <p className="font-bold text-white">
                      {sku.titleAr} ({sku.brand})
                    </p>
                    <p dir="ltr" className="text-[11px] font-mono text-[#94A3B8]">
                      {sku.sku} • Stock: {sku.buckets.stockDisponible} • {sku.weeklyDeliveryVelocity} Livré/sem
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span
                      dir="ltr"
                      className={`rounded-full px-2.5 py-0.5 font-mono font-black ${
                        days < 14
                          ? "bg-[#EF4444] text-white"
                          : "bg-emerald-500/15 text-[#10B981]"
                      }`}
                    >
                      {days}d
                    </span>
                    {days < 14 && (
                      <Link
                        href="/supply-chain"
                        className="rounded-lg bg-[#052659] px-2.5 py-1 text-[10px] font-bold text-white"
                      >
                        طلب حاوية
                      </Link>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl bg-[#1A1D24] border border-[#262A34] p-5 space-y-3">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Coins className="h-4 w-4 text-[#10B981]" />
              <span>تقييم الأصل المخزني للمحاسبة (By Brand &amp; Container)</span>
            </h3>
            <div className="space-y-2 text-xs font-mono tabular-nums">
              {valuation.byBrand.map((b) => (
                <div
                  key={b.brand}
                  className="rounded-xl bg-[#121418] border border-[#262A34] px-3.5 py-2.5 flex items-center justify-between"
                >
                  <span className="font-bold text-[#7DA0CA]">{b.brand}</span>
                  <span className="text-[#94A3B8]">{b.totalUnitsInAsset} pcs</span>
                  <span className="font-bold text-white">
                    {b.assetValueMad.toLocaleString("en-US")} MAD
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      <DashboardMetricReportModal
        report={selectedReport}
        onClose={() => setSelectedReport(null)}
      />
    </div>
  );
}
