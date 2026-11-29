"use client";

import React, { useState, useMemo } from "react";
import {
  Search,
  ArrowRight,
  Plus,
  PackagePlus,
  ShoppingBag,
  CheckCircle2,
  Truck,
  PackageCheck,
  RotateCcw,
  X,
} from "lucide-react";

interface PipelineStage {
  id: string;
  label: string;
  sublabel: string;
  count: number;
  amountMad: number;
  icon: React.ComponentType<{ className?: string }>;
}

const PIPELINE_STAGES: PipelineStage[] = [
  {
    id: "NEW",
    label: "Nouveau",
    sublabel: "Leads & Paniers",
    count: 128,
    amountMad: 61440,
    icon: ShoppingBag,
  },
  {
    id: "CONFIRMED",
    label: "Confirmé",
    sublabel: "Centre d'Appel",
    count: 314,
    amountMad: 150720,
    icon: CheckCircle2,
  },
  {
    id: "IN_TRANSIT",
    label: "En Transit",
    sublabel: "Ozon / Digylog",
    count: 246,
    amountMad: 118080,
    icon: Truck,
  },
  {
    id: "DELIVERED",
    label: "Livré",
    sublabel: "COD Encaissé",
    count: 892,
    amountMad: 428160,
    icon: PackageCheck,
  },
  {
    id: "RETURNED",
    label: "Retourné",
    sublabel: "Quarantaine WMS",
    count: 43,
    amountMad: 20640,
    icon: RotateCcw,
  },
];

interface SearchRecord {
  id: string;
  type: "ORDER" | "SKU" | "CITY";
  title: string;
  subtitle: string;
  value: string;
}

const SEARCH_INDEX: SearchRecord[] = [
  { id: "MLH-8492", type: "ORDER", title: "MLH-8492 • Fatima Zahra", subtitle: "Laayoune • Mlahfa Al-Mahjar", value: "480 MAD" },
  { id: "MLH-8495", type: "ORDER", title: "MLH-8495 • Youssef Amrani", subtitle: "Casablanca • Jacquard 5-Pack", value: "1,750 MAD" },
  { id: "MLH-8499", type: "ORDER", title: "MLH-8499 • Nadia Benali", subtitle: "Kenitra • Turkish 3D (4.50m×1.50m)", value: "520 MAD" },
  { id: "MLH-MHJ-450", type: "SKU", title: "MLH-MHJ-450 • Al-Mahjar", subtitle: "Tissu Saharien 4.50m × 1.50m", value: "148 pcs" },
  { id: "MLH-TRK-3D", type: "SKU", title: "MLH-TRK-3D • Turkish 3D", subtitle: "Tissu 4.50m × 1.50m • Ghaz Ghlid", value: "96 pcs" },
  { id: "MLH-JQD-5PK", type: "SKU", title: "MLH-JQD-5PK • Jacquard 5-Pack", subtitle: "Lot 5 Pulls Hiver • Dépôt Casa", value: "42 packs" },
  { id: "CTY-LAY", type: "CITY", title: "Laayoune Hub", subtitle: "364 Commandes • Ozon Express (50 MAD)", value: "94.2% Livré" },
  { id: "CTY-CAS", type: "CITY", title: "Casablanca Crossdock", subtitle: "482 Commandes • Digylog (50 MAD)", value: "89.4% Livré" },
  { id: "CTY-RAK", type: "CITY", title: "Marrakesh Atelier", subtitle: "295 Commandes • Ozon Express (50 MAD)", value: "86.1% Livré" },
  { id: "CTY-TNG", type: "CITY", title: "Tangier Port Hub", subtitle: "218 Commandes • Digylog (50 MAD)", value: "85.0% Livré" },
  { id: "CTY-KNT", type: "CITY", title: "Kenitra Relais", subtitle: "184 Commandes • Ozon Express (50 MAD)", value: "87.8% Livré" },
];

export function OrderPipelineControlBar() {
  const [unifiedQuery, setUnifiedQuery] = useState("");
  const [selectedStage, setSelectedStage] = useState<string>("IN_TRANSIT");
  const [quickIntakeOpen, setQuickIntakeOpen] = useState(false);
  const [intakeSupplier, setIntakeSupplier] = useState("Ait Fkir Ali Ayoub");
  const [intakeSku, setIntakeSku] = useState("MLH-MHJ-450 (Al-Mahjar 4.50m×1.50m)");
  const [intakeQty, setIntakeQty] = useState(50);
  const [intakeToast, setIntakeToast] = useState<string | null>(null);

  const searchResults = useMemo(() => {
    const q = unifiedQuery.trim().toLowerCase();
    if (!q) return [];
    return SEARCH_INDEX.filter(
      (r) =>
        r.id.toLowerCase().includes(q) ||
        r.title.toLowerCase().includes(q) ||
        r.subtitle.toLowerCase().includes(q)
    );
  }, [unifiedQuery]);

  const handleConfirmIntake = (e: React.FormEvent) => {
    e.preventDefault();
    setIntakeToast(`Réception validée : +${intakeQty} pcs (${intakeSku}) • Fournisseur ${intakeSupplier}`);
    setQuickIntakeOpen(false);
  };

  return (
    <div className="space-y-4">
      {/* Global Unified Search Bar */}
      <div className="relative rounded-2xl bg-[#052659]/80 border border-[#5483B3]/25 p-4 shadow-xl backdrop-blur-xl">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#7DA0CA]" />
            <input
              type="text"
              value={unifiedQuery}
              onChange={(e) => setUnifiedQuery(e.target.value)}
              placeholder="Recherche Globale Unifiée : N° Commande (MLH-8492), SKU (MLH-MHJ-450), ou Ville (Laayoune, Casablanca, Marrakesh, Tangier, Kenitra)..."
              className="w-full rounded-xl bg-[#021024]/80 border border-[#5483B3]/30 pl-10 pr-9 py-2.5 text-xs font-mono text-white placeholder:text-[#7DA0CA] focus:border-[#5483B3] focus:outline-none"
            />
            {unifiedQuery && (
              <button
                type="button"
                onClick={() => setUnifiedQuery("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#7DA0CA] hover:text-white"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setQuickIntakeOpen(true)}
              className="inline-flex items-center gap-2 rounded-xl bg-[#021024]/70 border border-[#5483B3]/30 hover:border-[#5483B3]/60 px-3.5 py-2.5 text-xs font-bold text-[#C1E8FF] transition-colors cursor-pointer"
            >
              <PackagePlus className="h-4 w-4 text-[#5483B3]" />
              <span>Entrée Stock (Ait Fkir Ali Ayoub)</span>
            </button>
          </div>
        </div>

        {/* Live Unified Search Dropdown */}
        {searchResults.length > 0 && (
          <div className="mt-3 rounded-xl border border-[#5483B3]/30 bg-[#021024] divide-y divide-[#5483B3]/20 overflow-hidden">
            {searchResults.map((res) => (
              <div
                key={res.id}
                className="flex items-center justify-between gap-3 px-4 py-2.5 text-xs hover:bg-[#5483B3]/15 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <span className="rounded-md bg-[#5483B3]/20 border border-[#5483B3]/40 px-2 py-0.5 font-mono text-[10px] font-bold text-[#C1E8FF]">
                    {res.type}
                  </span>
                  <div>
                    <p className="font-bold text-[#C1E8FF]">{res.title}</p>
                    <p className="text-[11px] text-[#7DA0CA]">{res.subtitle}</p>
                  </div>
                </div>
                <span dir="ltr" className="font-mono font-bold text-white tabular-nums">
                  {res.value}
                </span>
              </div>
            ))}
          </div>
        )}

        {intakeToast && (
          <div className="mt-3 flex items-center justify-between rounded-xl border border-[#5483B3]/40 bg-[#5483B3]/20 px-4 py-2 text-xs font-mono text-[#C1E8FF]">
            <span>{intakeToast}</span>
            <button
              type="button"
              onClick={() => setIntakeToast(null)}
              className="text-[#7DA0CA] hover:text-white"
            >
              Fermer
            </button>
          </div>
        )}
      </div>

      {/* Dynamic 5-Stage Order Pipeline Funnel */}
      <div className="rounded-2xl bg-[#052659]/80 border border-[#5483B3]/25 p-5 shadow-xl backdrop-blur-xl">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-sm font-bold text-[#C1E8FF] tracking-tight">
              Pipeline Dynamique des Commandes COD (Temps Réel)
            </h3>
            <p className="text-[11px] text-[#7DA0CA] mt-0.5">
              Nouveau ➔ Confirmé ➔ En Transit (Ozon Express / Digylog) ➔ Livré ➔ Retourné
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#5483B3]/20 border border-[#5483B3]/40 px-2.5 py-1 text-[10px] font-mono font-bold text-[#C1E8FF]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#5483B3] animate-ping" />
            LIVE FUNNEL
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {PIPELINE_STAGES.map((stage, idx) => {
            const Icon = stage.icon;
            const isSelected = selectedStage === stage.id;
            const stageTone =
              stage.id === "RETURNED"
                ? { hex: "#EF4444", textCls: "text-[#EF4444]", borderCls: "border-[#5483B3]/20 hover:border-[#EF4444]/60" }
                : stage.id === "CONFIRMED" || stage.id === "DELIVERED"
                ? { hex: "#10B981", textCls: "text-[#10B981]", borderCls: "border-[#5483B3]/20 hover:border-[#10B981]/60" }
                : { hex: "#F59E0B", textCls: "text-[#F59E0B]", borderCls: "border-[#5483B3]/20 hover:border-[#F59E0B]/60" };

            return (
              <div key={stage.id} className="relative flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedStage(stage.id)}
                  className={`group relative overflow-hidden w-full text-left rounded-2xl p-4 border bg-[#021024]/70 backdrop-blur-xl transition-all duration-300 hover:-translate-y-0.5 cursor-pointer ${
                    isSelected
                      ? "border-[#5483B3] shadow-[0_0_22px_rgba(84,131,179,0.3)] bg-[#5483B3]/15"
                      : stageTone.borderCls
                  }`}
                >
                  <div
                    aria-hidden="true"
                    className="kpi-shimmer-sweep pointer-events-none absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-white/[0.05] to-transparent"
                    style={{ animationDelay: `${idx * 0.6}s` }}
                  />
                  <div className="relative z-10 flex items-center justify-between">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="relative flex h-2 w-2 shrink-0">
                        <span
                          className="kpi-beacon-ping absolute inline-flex h-full w-full rounded-full"
                          style={{ backgroundColor: stageTone.hex }}
                        />
                        <span
                          className="relative inline-flex rounded-full h-2 w-2"
                          style={{ backgroundColor: stageTone.hex }}
                        />
                      </span>
                      <span className="text-xs font-bold text-white truncate">{stage.label}</span>
                    </div>
                    <div
                      className="flex h-7 w-7 items-center justify-center rounded-lg border shrink-0"
                      style={{
                        backgroundColor: `${stageTone.hex}18`,
                        borderColor: `${stageTone.hex}40`,
                        color: stageTone.hex,
                      }}
                    >
                      <Icon className="h-3.5 w-3.5" />
                    </div>
                  </div>
                  <p dir="ltr" className="relative z-10 text-xl font-bold text-white tabular-nums mt-2 font-mono">
                    {stage.count}
                  </p>
                  <div className="relative z-10 mt-1 flex items-center justify-between text-[10px] font-mono">
                    <span className="text-[#94A3B8] truncate">{stage.sublabel}</span>
                    <span dir="ltr" className={`${stageTone.textCls} font-bold tabular-nums shrink-0`}>
                      {stage.amountMad.toLocaleString("fr-FR")} MAD
                    </span>
                  </div>
                </button>
                {idx < PIPELINE_STAGES.length - 1 && (
                  <ArrowRight className="hidden lg:block h-4 w-4 text-[#5483B3] shrink-0" />
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Quick Action Floating Bar */}
      <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-40 flex items-center gap-2 rounded-2xl bg-[#052659]/95 backdrop-blur-xl border border-[#5483B3]/40 px-3 py-2 shadow-2xl">
        <a
          href="/orders"
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#5483B3] hover:bg-[#021024] px-3.5 py-2 text-xs font-bold text-white transition-colors"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>Nouvelle Commande COD</span>
        </a>
        <button
          type="button"
          onClick={() => setQuickIntakeOpen(true)}
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#021024]/80 border border-[#5483B3]/30 hover:border-[#5483B3]/60 px-3.5 py-2 text-xs font-bold text-[#C1E8FF] transition-colors cursor-pointer"
        >
          <PackagePlus className="h-3.5 w-3.5 text-[#5483B3]" />
          <span>Réception Fournisseur</span>
        </button>
      </div>

      {/* Quick Supplier Stock Intake Modal */}
      {quickIntakeOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
          <form
            onSubmit={handleConfirmIntake}
            className="w-full max-w-md rounded-2xl bg-[#052659] border border-[#5483B3]/40 p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between border-b border-[#5483B3]/25 pb-3">
              <h4 className="text-sm font-bold text-[#C1E8FF]">
                Réception Stock Fournisseur (WMS)
              </h4>
              <button
                type="button"
                onClick={() => setQuickIntakeOpen(false)}
                className="text-[#7DA0CA] hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-[#7DA0CA] mb-1">Fournisseur</label>
                <input
                  type="text"
                  value={intakeSupplier}
                  onChange={(e) => setIntakeSupplier(e.target.value)}
                  className="w-full rounded-xl bg-[#021024]/80 border border-[#5483B3]/30 px-3 py-2 text-white focus:border-[#5483B3] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[#7DA0CA] mb-1">Référence / Lot</label>
                <select
                  value={intakeSku}
                  onChange={(e) => setIntakeSku(e.target.value)}
                  className="w-full rounded-xl bg-[#021024]/80 border border-[#5483B3]/30 px-3 py-2 text-white focus:border-[#5483B3] focus:outline-none"
                >
                  <option className="bg-[#021024]">MLH-MHJ-450 (Al-Mahjar 4.50m×1.50m)</option>
                  <option className="bg-[#021024]">MLH-TRK-3D (Turkish 3D 4.50m×1.50m)</option>
                  <option className="bg-[#021024]">MLH-GHZ-50 (Ghaz Ghlid 4.50m×1.50m)</option>
                  <option className="bg-[#021024]">MLH-JQD-5PK (Jacquard Sweater 5-Pack)</option>
                  <option className="bg-[#021024]">DOU-SDE-WNT (Suede Winter Cloaks)</option>
                </select>
              </div>
              <div>
                <label className="block text-[#7DA0CA] mb-1">Quantité reçue</label>
                <input
                  type="number"
                  min={1}
                  value={intakeQty}
                  onChange={(e) => setIntakeQty(Number(e.target.value) || 1)}
                  className="w-full rounded-xl bg-[#021024]/80 border border-[#5483B3]/30 px-3 py-2 font-mono text-white focus:border-[#5483B3] focus:outline-none"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setQuickIntakeOpen(false)}
                className="px-4 py-2 rounded-xl border border-[#5483B3]/30 text-xs text-[#7DA0CA] hover:text-white"
              >
                Annuler
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-[#5483B3] hover:bg-[#021024] text-xs font-bold text-white transition-colors cursor-pointer"
              >
                Valider Entrée FIFO
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
