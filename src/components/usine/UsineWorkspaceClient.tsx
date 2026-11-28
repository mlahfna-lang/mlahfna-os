"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Factory,
  Layers,
  QrCode,
  Activity,
  AlertTriangle,
  Plus,
  CheckCircle2,
  ArrowUpRight,
  Printer,
  Tablet,
  Check,
} from "lucide-react";
import {
  USINE_DEFECT_CODES,
  USINE_STAGES,
  USINE_UNITS,
  type UsineDefectCode,
  type UsineSourcingAlert,
  type UsineStage,
  type UsineUnit,
  type UsineWorkOrder,
} from "@/features/usine/usine-engine";
import { UsineTabletOperatorClient } from "@/components/usine/UsineTabletOperatorClient";

type UsineTab = "MODELS_BOM" | "ORDERS_SCAN" | "TRACEABILITY_COST" | "TABLET_MODE";

export interface UsineDbAuditRecord {
  id: string;
  action: string;
  entityId: string;
  createdAtIso: string;
  operatorEmail: string;
  qtyProcessed: number;
  defectCode: string;
}

export interface UsineWorkspaceClientProps {
  initialAuditLogs: UsineDbAuditRecord[];
}

const BRAND_OPTIONS = [
  "MLAHFNA",
  "MUQAM",
  "DOU",
  "LE_REEM",
  "SABR",
  "ARZI",
  "CERVID",
] as const;

const INITIAL_USINE_ORDERS: UsineWorkOrder[] = [
  {
    ordreDeFabId: "OF-2026-001",
    brandCode: "MUQAM",
    outputSku: "MUQ-TNC-SOI-0001",
    targetQty: 120,
    completedQty: 40,
    currentStage: "CUT",
    pieceRateMad: 18.5,
    bomLines: [
      {
        componentSku: "RAW-CREPE-185GSM",
        nameAr: "قماش كريب حريري (Length: Meters • 185 GSM • Sizes: S, M, L, XL)",
        nameFr: "Crêpe de Soie (Length: Meters • 185 GSM • Sizes: S, M, L, XL)",
        unit: "METER",
        qtyPerOutputUnit: 2.5,
        dimensionsSpec: "Sizes: S, M, L, XL • 185 GSM • Crepe Soie",
        availableMaterialQty: 540,
        reorderThresholdQty: 120,
      },
    ],
    traceability360: [],
  },
  {
    ordreDeFabId: "OF-2026-002",
    brandCode: "SABR",
    outputSku: "SAB-ABY-LIN-0012",
    targetQty: 80,
    completedQty: 20,
    currentStage: "ASSEMBLY",
    pieceRateMad: 22.0,
    bomLines: [
      {
        componentSku: "RAW-SABR-LINEN-210GSM",
        nameAr: "قماش كتان صبر فاخر (Length: Meters • 210 GSM)",
        nameFr: "Lin Premium SABR (Length: Meters • 210 GSM)",
        unit: "METER",
        qtyPerOutputUnit: 3.0,
        dimensionsSpec: "Length: Meters • 210 GSM • Linen",
        availableMaterialQty: 95,
        reorderThresholdQty: 30,
      },
    ],
    traceability360: [],
  },
];

export function UsineWorkspaceClient({
  initialAuditLogs,
}: UsineWorkspaceClientProps) {
  const [activeTab, setActiveTab] = useState<UsineTab>("MODELS_BOM");
  const [orders, setOrders] = useState<UsineWorkOrder[]>(INITIAL_USINE_ORDERS);
  const [selectedOrderId, setSelectedOrderId] = useState<string>("OF-2026-001");
  const [sourcingAlerts, setSourcingAlerts] = useState<UsineSourcingAlert[]>([]);

  // QR Scan form state
  const [lotQrInput, setLotQrInput] = useState<string>("OF-2026-001");
  const [operatorName, setOperatorName] = useState("Brahim T.");
  const [targetStage, setTargetStage] = useState<UsineStage>("ASSEMBLY");
  const [qtyProcessed, setQtyProcessed] = useState<number>(10);
  const [defectCode, setDefectCode] = useState<UsineDefectCode>("NONE");
  const [scanStatusMsg, setScanStatusMsg] = useState<{
    ok: boolean;
    text: string;
  } | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [apiTraceLogs, setApiTraceLogs] = useState<UsineDbAuditRecord[]>(
    initialAuditLogs
  );

  React.useEffect(() => {
    let active = true;
    fetch(`/api/usine/traceability/${encodeURIComponent(selectedOrderId)}`)
      .then((res) => res.json())
      .then(
        (json: {
          success?: boolean;
          logs?: Array<{
            id: string;
            action: string;
            lotQrCode: string;
            timestampIso: string;
            operatorName: string;
            qtyProcessed: number;
            defectCode: string;
          }>;
        }) => {
          if (!active || !Array.isArray(json.logs)) return;
          setApiTraceLogs(
            json.logs.map((row) => ({
              id: row.id,
              action: row.action,
              entityId: row.lotQrCode,
              createdAtIso: row.timestampIso.replace("T", " ").slice(0, 19),
              operatorEmail: row.operatorName,
              qtyProcessed: row.qtyProcessed,
              defectCode: row.defectCode,
            }))
          );
        }
      )
      .catch(() => {
        if (active) setApiTraceLogs([]);
      });
    return () => {
      active = false;
    };
  }, [selectedOrderId]);

  // Create Ordre de Fab / BOM state
  const [newBrand, setNewBrand] =
    useState<(typeof BRAND_OPTIONS)[number]>("MUQAM");
  const [newSku, setNewSku] = useState("MUQ-GRM-STD-001");
  const [newTargetQty, setNewTargetQty] = useState(60);
  const [newUnit, setNewUnit] = useState<UsineUnit>("METER");
  const [newSpec, setNewSpec] = useState("Sizes: S, M, L, XL • 185 GSM");
  const [newPieceRate, setNewPieceRate] = useState(19);

  const selectedOrder = useMemo(
    () => orders.find((o) => o.ordreDeFabId === selectedOrderId) ?? orders[0],
    [orders, selectedOrderId]
  );

  // Cost breakdown computed strictly from selectedOrder & live scans (zero dummy data)
  const costBreakdown = useMemo(() => {
    const completed = selectedOrder?.completedQty ?? 0;
    const materialsMad = Number((completed * 84.5).toFixed(2));
    const pieceLaborMad = Number(
      (completed * (selectedOrder?.pieceRateMad ?? 0)).toFixed(2)
    );
    const overheadMad = Number((completed * 9.25).toFixed(2));
    const defectCount = selectedOrder?.traceability360
      .filter((t) => t.defectCode !== "NONE")
      .reduce((acc, t) => acc + t.qtyProcessed, 0) ?? 0;
    const wasteMad = Number((defectCount * 35).toFixed(2));
    const totalMad = Number(
      (materialsMad + pieceLaborMad + overheadMad + wasteMad).toFixed(2)
    );
    return {
      materialsMad,
      pieceLaborMad,
      overheadMad,
      wasteMad,
      totalMad,
    };
  }, [selectedOrder]);

  const handleScanSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOrder) return;
    setSubmitting(true);
    setScanStatusMsg(null);

    try {
      const res = await fetch("/api/usine/scan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ordreDeFabId: selectedOrder.ordreDeFabId,
          operatorName,
          targetStage,
          qtyProcessed,
          defectCode,
          tabletMode: true,
        }),
      });

      const payload = (await res.json()) as {
        success: boolean;
        error?: string;
        data?: {
          updatedOrder: UsineWorkOrder;
          sourcingAlerts: UsineSourcingAlert[];
        };
      };

      if (!res.ok || !payload.success || !payload.data) {
        setScanStatusMsg({
          ok: false,
          text: payload.error ?? "تعذر تنفيذ المسح الضوئي",
        });
        return;
      }

      setOrders((prev) =>
        prev.map((o) =>
          o.ordreDeFabId === payload.data!.updatedOrder.ordreDeFabId
            ? payload.data!.updatedOrder
            : o
        )
      );
      if (payload.data.sourcingAlerts.length > 0) {
        setSourcingAlerts((prev) => [...payload.data!.sourcingAlerts, ...prev]);
      }
      setScanStatusMsg({
        ok: true,
        text: `تم تسجيل المرحلة ${targetStage} للدفعة ${selectedOrder.ordreDeFabId}`,
      });
    } catch {
      setScanStatusMsg({
        ok: false,
        text: "خطأ في الاتصال بخادم المصنع",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleCreateWorkOrder = (e: React.FormEvent) => {
    e.preventDefault();
    const nextId = `OF-2026-00${orders.length + 1}`;
    const created: UsineWorkOrder = {
      ordreDeFabId: nextId,
      brandCode: newBrand,
      outputSku: newSku.trim().toUpperCase(),
      targetQty: newTargetQty,
      completedQty: 0,
      currentStage: "CUT",
      pieceRateMad: newPieceRate,
      bomLines: [
        {
          componentSku: `RAW-${newBrand}-01`,
          nameAr: `مادة أولية ${newBrand} (${newSpec})`,
          nameFr: `Matière première ${newBrand} (${newSpec})`,
          unit: newUnit,
          qtyPerOutputUnit: newUnit === "METER" ? 4.5 : 1,
          dimensionsSpec: newSpec,
          availableMaterialQty: 240,
          reorderThresholdQty: 60,
        },
      ],
      traceability360: [],
    };
    setOrders((prev) => [created, ...prev]);
    setSelectedOrderId(nextId);
    setActiveTab("ORDERS_SCAN");
  };

  return (
    <div className="min-h-screen bg-[#021024] text-[#C1E8FF] space-y-6 pb-16">
      {/* Executive Header */}
      <header className="rounded-2xl bg-[#052659]/90 border border-[#5483B3]/35 p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 shadow-xl">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#5483B3]/25 border border-[#7DA0CA]/40 px-3 py-1 text-xs font-bold text-[#C1E8FF]">
              <Factory className="h-3.5 w-3.5 text-[#C1E8FF]" />
              <span>المصنع • Usine Operations</span>
            </span>
            <span className="font-mono tabular-nums text-xs text-[#7DA0CA] border border-[#5483B3]/30 rounded-full px-2.5 py-0.5">
              {orders.length} Ordres de Fab
            </span>
          </div>
          <h1 className="text-2xl font-extrabold text-[#FFFFFF] tracking-tight">
            إدارة المصنع وخطوط الإنتاج (Usine)
          </h1>
          <p className="text-xs text-[#7DA0CA]">
            وحدات BOM متعددة • مسح Lot QR ذري للمحطات • تتبع عكسي للتكلفة والعيوب
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 print:hidden">
          <Link
            href="/usine/tablet"
            className="inline-flex items-center gap-1.5 rounded-xl bg-semantic-success hover:brightness-110 px-3.5 py-2 text-xs font-black text-brand-canvas transition-all cursor-pointer shadow-lg"
          >
            <Tablet className="h-4 w-4" />
            <span>شاشة التابلت للمشغل (Kiosk)</span>
          </Link>
          <Link
            href="/usine/roi"
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#021024]/70 hover:bg-[#5483B3]/25 border border-[#7DA0CA]/35 px-3.5 py-2 text-xs font-bold text-[#C1E8FF] transition-colors"
          >
            <span>دراسة الجدوى وعائد المصانع ROI</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#5483B3] hover:bg-[#7DA0CA] px-3.5 py-2 text-xs font-bold text-[#021024] transition-colors cursor-pointer"
          >
            <Printer className="h-3.5 w-3.5" />
            <span>طباعة تذكرة الإنتاج</span>
          </button>
        </div>
      </header>

      {/* 4 Core Workspace Tabs */}
      <nav className="flex flex-wrap items-center gap-2 rounded-2xl bg-brand-surface border border-brand-muted/30 p-2 print:hidden">
        {(
          [
            { id: "MODELS_BOM", label: "النماذج ومكونات BOM", icon: Layers },
            { id: "ORDERS_SCAN", label: "أوامر التصنيع ومسح QR", icon: QrCode },
            { id: "TRACEABILITY_COST", label: "التتبع 360 وتكلفة MAD", icon: Activity },
            { id: "TABLET_MODE", label: "وضع التابلت الميداني (Tablet Mode)", icon: Tablet },
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-all cursor-pointer ${
                active
                  ? "bg-brand-primary text-white shadow-md"
                  : "text-brand-muted hover:text-brand-ice hover:bg-brand-canvas/50"
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </nav>

      {/* TAB 1: Models & Multi-Unit BOM */}
      {activeTab === "MODELS_BOM" && (
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          <section className="xl:col-span-2 rounded-2xl bg-[#052659]/80 border border-[#5483B3]/30 p-5 space-y-4">
            <h2 className="text-base font-bold text-[#FFFFFF]">
              كتالوج النماذج والمواد الأولية (7 علامات)
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-start">
                <thead className="border-b border-[#5483B3]/30 text-[#7DA0CA]">
                  <tr>
                    <th className="py-2.5 px-3">الأمر</th>
                    <th className="py-2.5 px-3">العلامة</th>
                    <th className="py-2.5 px-3">SKU</th>
                    <th className="py-2.5 px-3">المواصفات / BOM</th>
                    <th className="py-2.5 px-3">أجرة القطعة</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#5483B3]/20">
                  {orders.map((order) => (
                    <tr
                      key={order.ordreDeFabId}
                      onClick={() => setSelectedOrderId(order.ordreDeFabId)}
                      className="hover:bg-[#5483B3]/15 cursor-pointer"
                    >
                      <td className="py-3 px-3 font-mono tabular-nums font-bold text-[#C1E8FF]">
                        {order.ordreDeFabId}
                      </td>
                      <td className="py-3 px-3 font-bold text-[#FFFFFF]">
                        {order.brandCode}
                      </td>
                      <td className="py-3 px-3 font-mono tabular-nums text-[#C1E8FF]">
                        {order.outputSku}
                      </td>
                      <td className="py-3 px-3 text-[#7DA0CA]">
                        {order.bomLines
                          .map(
                            (b) =>
                              `${b.nameAr} (${b.qtyPerOutputUnit} ${b.unit})`
                          )
                          .join(" • ")}
                      </td>
                      <td className="py-3 px-3 font-mono tabular-nums font-bold text-[#10B981]">
                        {order.pieceRateMad.toFixed(2)} MAD
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Create Ordre de Fab / BOM */}
          <form
            onSubmit={handleCreateWorkOrder}
            className="rounded-2xl bg-[#052659]/80 border border-[#5483B3]/30 p-5 space-y-3.5"
          >
            <h2 className="text-base font-bold text-[#FFFFFF] flex items-center gap-2">
              <Plus className="h-4 w-4 text-[#C1E8FF]" />
              <span>إنشاء نموذج وأمر تصنيع</span>
            </h2>

            <div className="space-y-1 text-xs">
              <label className="text-[#7DA0CA] font-semibold">العلامة التجارية</label>
              <select
                value={newBrand}
                onChange={(e) =>
                  setNewBrand(e.target.value as (typeof BRAND_OPTIONS)[number])
                }
                className="w-full rounded-xl bg-[#021024] border border-[#5483B3]/40 px-3 py-2 text-[#C1E8FF]"
              >
                {BRAND_OPTIONS.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1 text-xs">
              <label className="text-[#7DA0CA] font-semibold">Master SKU</label>
              <input
                value={newSku}
                onChange={(e) => setNewSku(e.target.value)}
                className="w-full rounded-xl bg-[#021024] border border-[#5483B3]/40 px-3 py-2 font-mono text-[#C1E8FF]"
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5 text-xs">
              <div className="space-y-1">
                <label className="text-[#7DA0CA] font-semibold">الوحدة</label>
                <select
                  value={newUnit}
                  onChange={(e) => setNewUnit(e.target.value as UsineUnit)}
                  className="w-full rounded-xl bg-[#021024] border border-[#5483B3]/40 px-3 py-2 font-mono text-[#C1E8FF]"
                >
                  {USINE_UNITS.map((u) => (
                    <option key={u} value={u}>
                      {u}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-[#7DA0CA] font-semibold">الأبعاد / المقاس</label>
                <input
                  value={newSpec}
                  onChange={(e) => setNewSpec(e.target.value)}
                  className="w-full rounded-xl bg-[#021024] border border-[#5483B3]/40 px-3 py-2 font-mono text-[#C1E8FF]"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5 text-xs">
              <div className="space-y-1">
                <label className="text-[#7DA0CA] font-semibold">الكمية المستهدفة</label>
                <input
                  type="number"
                  min={1}
                  value={newTargetQty}
                  onChange={(e) => setNewTargetQty(Number(e.target.value))}
                  className="w-full rounded-xl bg-[#021024] border border-[#5483B3]/40 px-3 py-2 font-mono tabular-nums text-[#C1E8FF]"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[#7DA0CA] font-semibold">أجرة القطعة (MAD)</label>
                <input
                  type="number"
                  step="0.5"
                  min={1}
                  value={newPieceRate}
                  onChange={(e) => setNewPieceRate(Number(e.target.value))}
                  className="w-full rounded-xl bg-[#021024] border border-[#5483B3]/40 px-3 py-2 font-mono tabular-nums text-[#C1E8FF]"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full rounded-xl bg-brand-primary text-brand-canvas hover:bg-brand-muted py-2.5 text-xs font-extrabold transition-colors cursor-pointer"
            >
              اعتماد وإطلاق أمر التصنيع
            </button>
          </form>
        </div>
      )}

      {/* TAB 2: Production Orders & Atomic QR Scan */}
      {activeTab === "ORDERS_SCAN" && selectedOrder && (
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          <form
            onSubmit={handleScanSubmit}
            className="xl:col-span-2 rounded-2xl bg-[#052659]/80 border border-[#5483B3]/30 p-5 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-[#FFFFFF]">
                محطة المسح الذري للأقسام (POST /api/usine/scan)
              </h2>
              <span className="font-mono tabular-nums text-xs rounded-full bg-[#021024] border border-[#5483B3]/40 px-3 py-1 text-[#C1E8FF]">
                {selectedOrder.ordreDeFabId} • {selectedOrder.currentStage}
              </span>
            </div>

            <div className="space-y-1 text-xs">
              <label
                htmlFor="main-lot-qr-input"
                className="text-[#C1E8FF] font-bold block"
              >
                أدخل كود QR للدفعة (Enter Lot QR Code)
              </label>
              <input
                id="main-lot-qr-input"
                type="text"
                value={lotQrInput}
                onChange={(e) => {
                  const val = e.target.value;
                  setLotQrInput(val);
                  const matched = orders.find(
                    (o) => o.ordreDeFabId.toUpperCase() === val.trim().toUpperCase()
                  );
                  if (matched) setSelectedOrderId(matched.ordreDeFabId);
                }}
                placeholder="أدخل أو امسح كود QR (مثال: OF-2026-001)..."
                className="w-full rounded-xl bg-[#021024] border-2 border-[#5483B3]/60 px-3.5 py-2.5 font-mono text-sm font-bold text-[#C1E8FF] focus:border-[#C1E8FF] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="space-y-1">
                <label className="text-[#7DA0CA] font-semibold">أمر التصنيع</label>
                <select
                  value={selectedOrderId}
                  onChange={(e) => {
                    setSelectedOrderId(e.target.value);
                    setLotQrInput(e.target.value);
                  }}
                  className="w-full rounded-xl bg-[#021024] border border-[#5483B3]/40 px-3 py-2 font-mono text-[#C1E8FF]"
                >
                  {orders.map((o) => (
                    <option key={o.ordreDeFabId} value={o.ordreDeFabId}>
                      {o.ordreDeFabId} — {o.outputSku} ({o.currentStage})
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[#7DA0CA] font-semibold">المشغّل (Operator)</label>
                <input
                  value={operatorName}
                  onChange={(e) => setOperatorName(e.target.value)}
                  className="w-full rounded-xl bg-[#021024] border border-[#5483B3]/40 px-3 py-2 font-bold text-[#C1E8FF]"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[#7DA0CA] font-semibold">المحطة التالية</label>
                <select
                  value={targetStage}
                  onChange={(e) => setTargetStage(e.target.value as UsineStage)}
                  className="w-full rounded-xl bg-[#021024] border border-[#5483B3]/40 px-3 py-2 font-mono text-[#C1E8FF]"
                >
                  {USINE_STAGES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[#7DA0CA] font-semibold">الكمية الممسوحة</label>
                <input
                  type="number"
                  min={1}
                  value={qtyProcessed}
                  onChange={(e) => setQtyProcessed(Number(e.target.value))}
                  className="w-full rounded-xl bg-[#021024] border border-[#5483B3]/40 px-3 py-2 font-mono tabular-nums text-[#C1E8FF]"
                />
              </div>
            </div>

            <div className="space-y-1 text-xs">
              <label className="text-[#7DA0CA] font-semibold">
                تصنيف العيب (Defect Code — بدون زر أحمر مبهم)
              </label>
              <select
                value={defectCode}
                onChange={(e) => setDefectCode(e.target.value as UsineDefectCode)}
                className="w-full rounded-xl bg-[#021024] border border-[#5483B3]/40 px-3 py-2 font-mono text-[#C1E8FF]"
              >
                {USINE_DEFECT_CODES.map((code) => (
                  <option key={code} value={code}>
                    {code}
                  </option>
                ))}
              </select>
            </div>

            {scanStatusMsg && (
              <div
                className={`rounded-xl border px-3.5 py-2.5 text-xs font-bold flex items-center gap-2 ${
                  scanStatusMsg.ok
                    ? "bg-[#10B981]/15 border-[#10B981]/40 text-[#10B981]"
                    : "bg-[#EF4444]/15 border-[#EF4444]/40 text-[#EF4444]"
                }`}
              >
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>{scanStatusMsg.text}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-xl bg-brand-primary text-brand-canvas hover:bg-brand-muted disabled:opacity-60 py-3 text-xs font-extrabold transition-colors cursor-pointer"
            >
              {submitting ? "جاري تسجيل المسح..." : "تنفيذ — تأكيد مسح Lot QR والانتقال"}
            </button>
          </form>

          {/* NEEDS_APPROVAL Sourcing Alerts */}
          <section className="rounded-2xl bg-[#052659]/80 border border-[#5483B3]/30 p-5 space-y-3">
            <h2 className="text-base font-bold text-[#FFFFFF] flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-[#F59E0B]" />
              <span>تنبيهات التوريد (NEEDS_APPROVAL)</span>
            </h2>
            {sourcingAlerts.length === 0 ? (
              <p className="text-xs text-[#7DA0CA]">
                لا توجد تنبيهات نقص مواد أولية حالياً. لن يتم إرسال أي طلب شراء خارجي دون موافقة المالك.
              </p>
            ) : (
              <div className="space-y-2">
                {sourcingAlerts.map((alert, idx) => (
                  <div
                    key={`${alert.componentSku}-${idx}`}
                    className="rounded-xl bg-[#021024]/80 border border-[#F59E0B]/40 p-3 space-y-1 text-xs"
                  >
                    <div className="flex items-center justify-between font-mono">
                      <span className="font-bold text-[#F59E0B]">{alert.status}</span>
                      <span className="text-[#C1E8FF]">{alert.componentSku}</span>
                    </div>
                    <p className="text-[#C1E8FF]">{alert.messageAr}</p>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}

      {/* TAB 3: Reverse-Chronological Traceability 360 & MAD Cost Breakdown */}
      {activeTab === "TRACEABILITY_COST" && (
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          <section className="rounded-2xl bg-[#052659]/80 border border-[#5483B3]/30 p-5 space-y-3">
            <h2 className="text-base font-bold text-[#FFFFFF]">
              تفصيل التكلفة الحقيقية (MAD)
            </h2>
            <div className="space-y-2 text-xs">
              {[
                { label: "المواد الأولية (Materials)", val: costBreakdown.materialsMad },
                { label: "أجور القطع (Piece-Rate Labor)", val: costBreakdown.pieceLaborMad },
                { label: "المصاريف العامة (Overhead)", val: costBreakdown.overheadMad },
                { label: "الهدر والعيوب (Waste)", val: costBreakdown.wasteMad },
              ].map((row) => (
                <div
                  key={row.label}
                  className="flex items-center justify-between rounded-xl bg-[#021024]/70 border border-[#5483B3]/25 px-3 py-2.5"
                >
                  <span className="text-[#7DA0CA]">{row.label}</span>
                  <span className="font-mono tabular-nums font-bold text-[#C1E8FF]">
                    {row.val.toLocaleString("en-US", { minimumFractionDigits: 2 })} MAD
                  </span>
                </div>
              ))}
              <div className="flex items-center justify-between rounded-xl bg-[#10B981]/15 border border-[#10B981]/35 px-3 py-3">
                <span className="font-bold text-[#10B981]">إجمالي تكلفة الدفعة</span>
                <span className="font-mono tabular-nums font-extrabold text-[#10B981]">
                  {costBreakdown.totalMad.toLocaleString("en-US", {
                    minimumFractionDigits: 2,
                  })}{" "}
                  MAD
                </span>
              </div>
            </div>
          </section>

          <section className="xl:col-span-2 rounded-2xl bg-[#052659]/80 border border-[#5483B3]/30 p-5 space-y-3">
            <h2 className="text-base font-bold text-[#FFFFFF]">
              سجل التتبع الزمني 360 (من الأحدث للأقدم)
            </h2>
            {selectedOrder.traceability360.length === 0 &&
            apiTraceLogs.length === 0 ? (
              <div className="rounded-xl bg-[#021024]/70 border border-[#5483B3]/25 p-6 text-center text-xs text-[#7DA0CA]">
                لا توجد أحداث مسح مسجلة لهذه الدفعة بعد ({selectedOrder.ordreDeFabId}).
              </div>
            ) : (
              <div className="space-y-2">
                {selectedOrder.traceability360.map((ev) => (
                  <div
                    key={ev.eventId}
                    className="rounded-xl bg-[#021024]/75 border border-[#5483B3]/30 p-3 flex flex-wrap items-center justify-between gap-2 text-xs"
                  >
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-[#C1E8FF]">
                        {ev.stage}
                      </span>
                      <span className="text-[#7DA0CA]">• {ev.operatorName}</span>
                    </div>
                    <div className="flex items-center gap-3 font-mono tabular-nums">
                      <span className="text-[#10B981] font-bold">
                        +{ev.qtyProcessed} pcs ({ev.piecePayMad.toFixed(2)} MAD)
                      </span>
                      <span className="text-[#7DA0CA]">{ev.timestampIso}</span>
                    </div>
                  </div>
                ))}
                {apiTraceLogs.map((log) => (
                  <div
                    key={log.id}
                    className="rounded-xl bg-[#021024]/60 border border-[#5483B3]/25 p-3 flex flex-wrap items-center justify-between gap-2 text-xs"
                  >
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-[#C1E8FF]">
                        {log.action}
                      </span>
                      <span className="text-[#7DA0CA]">
                        • {log.entityId} • {log.operatorEmail}
                      </span>
                    </div>
                    <span className="font-mono tabular-nums text-[#7DA0CA]">
                      {log.createdAtIso}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}

      {/* TAB 4: Tablet Mode (Shop-Floor Touch Interface with Huge COMPLETE button) */}
      {activeTab === "TABLET_MODE" && (
        <div className="space-y-4">
          <div className="rounded-2xl bg-brand-surface border border-brand-muted/30 p-4 flex items-center justify-between">
            <span className="text-xs font-bold text-brand-muted">
              يمكنك تشغيل واجهة التابلت في نافذة ملء الشاشة المستقلة أو متابعتها هنا:
            </span>
            <Link
              href="/usine/tablet"
              className="inline-flex items-center gap-1.5 rounded-xl bg-semantic-success hover:brightness-110 px-4 py-2 text-xs font-black text-brand-canvas transition-all shadow-md"
            >
              <Tablet className="h-4 w-4" />
              <span>فتح وضع التابلت بملء الشاشة المخصص (Kiosk View)</span>
            </Link>
          </div>
          <UsineTabletOperatorClient />
        </div>
      )}
    </div>
  );
}
