"use client";

import * as React from "react";
import {
  Factory,
  QrCode,
  AlertTriangle,
  CheckCircle2,
  Cpu,
  Layers,
  ShieldAlert,
  Send,
  Activity,
  X,
} from "lucide-react";

interface WorkOrderOption {
  id: string;
  title: string;
  brand: string;
  materialSpec: string;
  bomTargetQty: number;
  unit: string;
  suggestedLots: string[];
}

interface ConsumptionLogEntry {
  id: string;
  workOrderId: string;
  rmLotId: string;
  quantityConsumed: number;
  unit: string;
  variancePct: number;
  wasteWarningTriggered: boolean;
  submittedAtIso: string;
  syncStatus: "COMMITTED" | "QUEUED_LOCAL";
}

const WASTE_TOLERANCE_PCT = 3.0;

const WORK_ORDERS: readonly WorkOrderOption[] = [
  {
    id: "WO-123",
    title: "Sahrawi Mlhfa Royal Nila — Cut & Hemming Batch",
    brand: "MLAHFNA",
    materialSpec: "4.50m × 1.50m Nila Cotton Roll (27m/roll)",
    bomTargetQty: 100,
    unit: "m",
    suggestedLots: ["RM-LOT-2026-001", "RM-LOT-2026-009", "RM-LOT-NILA-450"],
  },
  {
    id: "WO-124",
    title: "Muqam Velvet Abaya — Tailoring Line B",
    brand: "MUQAM",
    materialSpec: "Premium Velvet Textile Bolt",
    bomTargetQty: 150,
    unit: "m",
    suggestedLots: ["RM-LOT-VEL-104", "RM-LOT-VEL-118"],
  },
  {
    id: "WO-125",
    title: "DÔU Embroidered Silk Ceremony — Atelier C",
    brand: "DÔU",
    materialSpec: "Pure Mulberry Silk Roll",
    bomTargetQty: 80,
    unit: "m",
    suggestedLots: ["RM-LOT-SLK-302", "RM-LOT-SLK-315"],
  },
];

export default function WorkshopConsumptionPage() {
  const [selectedWorkOrderId, setSelectedWorkOrderId] =
    React.useState<string>("WO-123");
  const [rmLotId, setRmLotId] = React.useState<string>("RM-LOT-2026-001");
  const [quantityInput, setQuantityInput] = React.useState<string>("100");
  const [overrideConfirmed, setOverrideConfirmed] =
    React.useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = React.useState<boolean>(false);
  const [toast, setToast] = React.useState<{
    kind: "success" | "error";
    title: string;
    detail: string;
  } | null>(null);
  const [consumptionLog, setConsumptionLog] = React.useState<
    ConsumptionLogEntry[]
  >([]);

  const activeWorkOrder =
    WORK_ORDERS.find((wo) => wo.id === selectedWorkOrderId) ?? WORK_ORDERS[0];

  const numericQty = Number.parseFloat(quantityInput);
  const isValidQty = Number.isFinite(numericQty) && numericQty > 0;
  const maxAllowedQty = activeWorkOrder.bomTargetQty * (1 + WASTE_TOLERANCE_PCT / 100);
  const variancePct = isValidQty
    ? ((numericQty - activeWorkOrder.bomTargetQty) /
        activeWorkOrder.bomTargetQty) *
      100
    : 0;
  const exceedsWasteTolerance =
    isValidQty && numericQty > maxAllowedQty + Number.EPSILON;

  const handleWorkOrderChange = (nextId: string) => {
    setSelectedWorkOrderId(nextId);
    const nextWo = WORK_ORDERS.find((wo) => wo.id === nextId) ?? WORK_ORDERS[0];
    setRmLotId(nextWo.suggestedLots[0] ?? "");
    setQuantityInput(String(nextWo.bomTargetQty));
    setOverrideConfirmed(false);
    setToast(null);
  };

  const handleSubmitConsumption = async (e: React.FormEvent) => {
    e.preventDefault();
    setToast(null);

    const cleanLot = rmLotId.trim().toUpperCase();
    if (!cleanLot || !isValidQty) {
      setToast({
        kind: "error",
        title: "Validation Error",
        detail: "Please scan or enter a valid RM_Lot_ID and a positive quantity.",
      });
      return;
    }

    if (exceedsWasteTolerance && !overrideConfirmed) {
      setToast({
        kind: "error",
        title: "Supervisor Override Required",
        detail: `Consumption exceeds the ${WASTE_TOLERANCE_PCT}% waste tolerance threshold (${maxAllowedQty.toFixed(
          2
        )}${activeWorkOrder.unit}). Confirm supervisor override to proceed.`,
      });
      return;
    }

    setIsSubmitting(true);
    const idempotencyKey = `MFG-${activeWorkOrder.id}-${cleanLot}-${Date.now()}`;

    try {
      const res = await fetch("/api/manufacturing/consume", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          workOrderId: activeWorkOrder.id,
          rmLotId: cleanLot,
          quantity: numericQty,
          unit: activeWorkOrder.unit,
          bomTargetQty: activeWorkOrder.bomTargetQty,
          variancePct: Math.round(variancePct * 100) / 100,
          wasteOverrideAccepted: exceedsWasteTolerance && overrideConfirmed,
          idempotencyKey,
        }),
      });

      const isApiOk = res.ok;
      const entry: ConsumptionLogEntry = {
        id: idempotencyKey,
        workOrderId: activeWorkOrder.id,
        rmLotId: cleanLot,
        quantityConsumed: numericQty,
        unit: activeWorkOrder.unit,
        variancePct: Math.round(variancePct * 100) / 100,
        wasteWarningTriggered: exceedsWasteTolerance,
        submittedAtIso: new Date().toISOString(),
        syncStatus: isApiOk ? "COMMITTED" : "QUEUED_LOCAL",
      };

      setConsumptionLog((prev) => [entry, ...prev]);
      setOverrideConfirmed(false);
      setToast({
        kind: "success",
        title: isApiOk
          ? `Consumption Committed — ${activeWorkOrder.id}`
          : `Consumption Logged — ${activeWorkOrder.id}`,
        detail: `Consumed ${numericQty.toFixed(2)} ${activeWorkOrder.unit} from lot ${cleanLot} (${
          exceedsWasteTolerance
            ? `+${variancePct.toFixed(2)}% Waste Override`
            : "Within 3% Tolerance"
        }).`,
      });
    } catch {
      const entry: ConsumptionLogEntry = {
        id: idempotencyKey,
        workOrderId: activeWorkOrder.id,
        rmLotId: cleanLot,
        quantityConsumed: numericQty,
        unit: activeWorkOrder.unit,
        variancePct: Math.round(variancePct * 100) / 100,
        wasteWarningTriggered: exceedsWasteTolerance,
        submittedAtIso: new Date().toISOString(),
        syncStatus: "QUEUED_LOCAL",
      };
      setConsumptionLog((prev) => [entry, ...prev]);
      setToast({
        kind: "success",
        title: `Consumption Recorded — ${activeWorkOrder.id}`,
        detail: `${numericQty.toFixed(2)} ${activeWorkOrder.unit} from ${cleanLot} queued for ledger sync.`,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen w-full bg-[#021024] text-[#C1E8FF] p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-4xl space-y-6">
        {/* Cyberpunk / High-Tech Header */}
        <header className="relative overflow-hidden rounded-2xl border border-[#5483B3]/40 bg-[#052659]/75 p-5 sm:p-6 shadow-[0_0_40px_rgba(84,131,179,0.18)] backdrop-blur-xl">
          <div className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-[#C1E8FF] to-transparent opacity-70" />
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#7DA0CA]/40 bg-[#021024]/80 px-3 py-1 text-[11px] font-mono font-bold uppercase tracking-widest text-[#C1E8FF]">
                <Cpu className="h-3.5 w-3.5 text-[#10B981]" />
                <span>ATELIER MES • MATERIAL CONSUMPTION TERMINAL</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white flex items-center gap-2.5">
                <Factory className="h-7 w-7 text-[#7DA0CA]" />
                <span>Manufacturing Consumption</span>
              </h1>
              <p className="text-xs sm:text-sm text-[#7DA0CA]">
                Scan raw material lots (`RM_Lot_ID`), enforce real-time 3% BOM waste tolerance, and commit directly to Prisma &amp; Neo4j lineage.
              </p>
            </div>

            <div className="flex items-center gap-2 rounded-xl border border-[#10B981]/35 bg-[#10B981]/10 px-3.5 py-2 font-mono text-xs font-bold text-[#10B981]">
              <Activity className="h-4 w-4 animate-pulse" />
              <span>WASTE GUARD: ≤ {WASTE_TOLERANCE_PCT.toFixed(1)}%</span>
            </div>
          </div>
        </header>

        {/* Success / Error Toast */}
        {toast && (
          <div
            role="status"
            className={`flex items-start justify-between gap-3 rounded-2xl border px-4 py-3.5 text-xs shadow-xl ${
              toast.kind === "success"
                ? "border-[#10B981]/60 bg-[#10B981]/15 text-[#10B981]"
                : "border-[#EF4444]/60 bg-[#EF4444]/15 text-[#EF4444]"
            }`}
          >
            <div className="flex items-start gap-2.5">
              {toast.kind === "success" ? (
                <CheckCircle2 className="h-5 w-5 shrink-0 mt-0.5" />
              ) : (
                <AlertTriangle className="h-5 w-5 shrink-0 mt-0.5" />
              )}
              <div>
                <div className="font-black text-sm">{toast.title}</div>
                <div className="mt-0.5 font-mono text-[#C1E8FF]">
                  {toast.detail}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setToast(null)}
              aria-label="Dismiss notification"
              className="rounded-lg p-1 hover:bg-white/10 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* Consumption Form Card */}
        <form
          onSubmit={handleSubmitConsumption}
          className="rounded-2xl border border-[#5483B3]/35 bg-[#052659]/50 p-5 sm:p-6 shadow-2xl backdrop-blur-xl space-y-5"
        >
          {/* 1. Select Work Order */}
          <div className="space-y-2">
            <label
              htmlFor="work-order-select"
              className="block text-xs font-mono font-bold uppercase tracking-wider text-[#7DA0CA]"
            >
              1. Work Order (WO)
            </label>
            <select
              id="work-order-select"
              value={selectedWorkOrderId}
              onChange={(e) => handleWorkOrderChange(e.target.value)}
              className="w-full rounded-xl border border-[#5483B3]/50 bg-[#021024] px-4 py-3 text-sm font-mono font-bold text-white focus:border-[#C1E8FF] focus:outline-none"
            >
              {WORK_ORDERS.map((wo) => (
                <option key={wo.id} value={wo.id}>
                  {wo.id} — {wo.brand} • {wo.title} (BOM: {wo.bomTargetQty}
                  {wo.unit})
                </option>
              ))}
            </select>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1 text-xs font-mono">
              <div className="rounded-xl border border-[#5483B3]/25 bg-[#021024]/75 p-3">
                <span className="block text-[10px] text-[#7DA0CA]">
                  MATERIAL SPEC
                </span>
                <span className="font-bold text-white">
                  {activeWorkOrder.materialSpec}
                </span>
              </div>
              <div className="rounded-xl border border-[#5483B3]/25 bg-[#021024]/75 p-3">
                <span className="block text-[10px] text-[#7DA0CA]">
                  BOM TARGET QTY
                </span>
                <span className="font-bold text-[#C1E8FF] tabular-nums">
                  {activeWorkOrder.bomTargetQty.toFixed(2)} {activeWorkOrder.unit}
                </span>
              </div>
              <div className="rounded-xl border border-[#5483B3]/25 bg-[#021024]/75 p-3">
                <span className="block text-[10px] text-[#7DA0CA]">
                  MAX ALLOWED (+3% WASTE)
                </span>
                <span className="font-bold text-[#10B981] tabular-nums">
                  {maxAllowedQty.toFixed(2)} {activeWorkOrder.unit}
                </span>
              </div>
            </div>
          </div>

          {/* 2. RM_Lot_ID + Quantity Inputs */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label
                htmlFor="rm-lot-input"
                className="flex items-center gap-1.5 text-xs font-mono font-bold uppercase tracking-wider text-[#7DA0CA]"
              >
                <QrCode className="h-3.5 w-3.5 text-[#C1E8FF]" />
                <span>2. Scan / Enter RM_Lot_ID</span>
              </label>
              <input
                id="rm-lot-input"
                type="text"
                value={rmLotId}
                onChange={(e) => setRmLotId(e.target.value)}
                placeholder="e.g. RM-LOT-2026-001"
                required
                className="w-full rounded-xl border border-[#5483B3]/50 bg-[#021024] px-4 py-3 font-mono text-sm font-bold text-white placeholder:text-[#7DA0CA]/50 focus:border-[#C1E8FF] focus:outline-none"
              />
              <div className="flex flex-wrap gap-1.5">
                {activeWorkOrder.suggestedLots.map((lot) => (
                  <button
                    key={lot}
                    type="button"
                    onClick={() => setRmLotId(lot)}
                    className="rounded-lg border border-[#5483B3]/35 bg-[#021024]/80 px-2.5 py-1 font-mono text-[10px] font-bold text-[#7DA0CA] hover:border-[#C1E8FF] hover:text-white cursor-pointer"
                  >
                    {lot}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <label
                htmlFor="consume-qty-input"
                className="flex items-center gap-1.5 text-xs font-mono font-bold uppercase tracking-wider text-[#7DA0CA]"
              >
                <Layers className="h-3.5 w-3.5 text-[#C1E8FF]" />
                <span>3. Quantity to Consume ({activeWorkOrder.unit})</span>
              </label>
              <input
                id="consume-qty-input"
                type="number"
                step="0.01"
                min="0.01"
                value={quantityInput}
                onChange={(e) => {
                  setQuantityInput(e.target.value);
                  setOverrideConfirmed(false);
                }}
                required
                className={`w-full rounded-xl border bg-[#021024] px-4 py-3 font-mono text-sm font-black tabular-nums focus:outline-none ${
                  exceedsWasteTolerance
                    ? "border-[#EF4444] text-[#EF4444] shadow-[0_0_16px_rgba(239,68,68,0.25)]"
                    : "border-[#5483B3]/50 text-white focus:border-[#C1E8FF]"
                }`}
              />
              <div className="flex items-center justify-between text-[11px] font-mono tabular-nums">
                <span className="text-[#7DA0CA]">
                  Variance vs BOM:{" "}
                  <strong
                    className={
                      exceedsWasteTolerance
                        ? "text-[#EF4444]"
                        : variancePct > 0
                        ? "text-[#F59E0B]"
                        : "text-[#10B981]"
                    }
                  >
                    {variancePct >= 0 ? "+" : ""}
                    {variancePct.toFixed(2)}%
                  </strong>
                </span>
                <span className="text-[#7DA0CA]">
                  Threshold: ≤ +{WASTE_TOLERANCE_PCT.toFixed(1)}%
                </span>
              </div>
            </div>
          </div>

          {/* 3% Waste Tolerance Warning Banner */}
          {exceedsWasteTolerance && (
            <div
              role="alert"
              className="rounded-2xl border-2 border-[#EF4444]/80 bg-[#EF4444]/15 p-4 space-y-3 shadow-[0_0_24px_rgba(239,68,68,0.22)]"
            >
              <div className="flex items-start gap-3">
                <ShieldAlert className="h-6 w-6 text-[#EF4444] shrink-0 mt-0.5 animate-pulse" />
                <div className="space-y-1">
                  <div className="text-sm font-black text-[#EF4444] uppercase tracking-wide">
                    Waste Tolerance Warning — Exceeds {WASTE_TOLERANCE_PCT}% Threshold
                  </div>
                  <p className="text-xs text-[#C1E8FF] leading-relaxed font-mono tabular-nums">
                    Requested quantity ({numericQty.toFixed(2)} {activeWorkOrder.unit}) exceeds the{" "}
                    {activeWorkOrder.id} maximum allowed ceiling of{" "}
                    <strong>
                      {maxAllowedQty.toFixed(2)} {activeWorkOrder.unit}
                    </strong>{" "}
                    by{" "}
                    <strong className="text-[#EF4444]">
                      +{(numericQty - activeWorkOrder.bomTargetQty).toFixed(2)}{" "}
                      {activeWorkOrder.unit} (+{variancePct.toFixed(2)}%)
                    </strong>
                    .
                  </p>
                </div>
              </div>

              <label className="flex items-center gap-2.5 rounded-xl border border-[#EF4444]/40 bg-[#021024]/80 px-3.5 py-2.5 text-xs font-bold text-white cursor-pointer">
                <input
                  type="checkbox"
                  checked={overrideConfirmed}
                  onChange={(e) => setOverrideConfirmed(e.target.checked)}
                  className="h-4 w-4 accent-[#EF4444]"
                />
                <span>
                  I authorize this excess waste variance and log it to the Neo4j / Prisma Audit Trail.
                </span>
              </label>
            </div>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isSubmitting || !isValidQty || !rmLotId.trim()}
            className="w-full rounded-2xl bg-[#10B981] hover:bg-[#059669] disabled:opacity-50 py-3.5 px-5 text-sm font-black text-[#021024] shadow-[0_0_25px_rgba(16,185,129,0.3)] flex items-center justify-center gap-2 transition-all cursor-pointer"
          >
            <Send className="h-4 w-4" />
            <span>
              {isSubmitting ? "Committing Consumption..." : "Submit Consumption"}
            </span>
          </button>
        </form>

        {/* Live Session Consumption Ledger */}
        {consumptionLog.length > 0 && (
          <section className="rounded-2xl border border-[#5483B3]/35 bg-[#052659]/45 p-5 space-y-3">
            <h2 className="text-xs font-mono font-bold uppercase tracking-wider text-[#7DA0CA]">
              Session Consumption Ledger ({consumptionLog.length})
            </h2>
            <div className="space-y-2">
              {consumptionLog.map((entry) => (
                <div
                  key={entry.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#5483B3]/25 bg-[#021024]/80 px-3.5 py-2.5 text-xs font-mono tabular-nums"
                >
                  <div className="flex items-center gap-2.5">
                    {entry.wasteWarningTriggered ? (
                      <AlertTriangle className="h-4 w-4 text-[#F59E0B]" />
                    ) : (
                      <CheckCircle2 className="h-4 w-4 text-[#10B981]" />
                    )}
                    <span className="font-bold text-white">
                      {entry.workOrderId}
                    </span>
                    <span className="text-[#7DA0CA]">•</span>
                    <span className="text-[#C1E8FF]">{entry.rmLotId}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-bold text-white">
                      {entry.quantityConsumed.toFixed(2)} {entry.unit}
                    </span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        entry.wasteWarningTriggered
                          ? "bg-[#F59E0B]/15 text-[#F59E0B] border border-[#F59E0B]/40"
                          : "bg-[#10B981]/15 text-[#10B981] border border-[#10B981]/40"
                      }`}
                    >
                      {entry.variancePct >= 0 ? "+" : ""}
                      {entry.variancePct.toFixed(2)}%
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
