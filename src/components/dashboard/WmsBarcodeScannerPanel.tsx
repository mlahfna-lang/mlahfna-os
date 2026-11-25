"use client";

import React, { useState } from "react";
import { ScanBarcode, Boxes, Plus, Minus, Search, CheckCircle2, AlertTriangle } from "lucide-react";

interface WmsInventoryItem {
  sku: string;
  barcode: string;
  brand: "MLAHFNA" | "MUQAM" | "DÔU" | "SABR";
  name: string;
  warehouse: string;
  stockQty: number;
  reorderPoint: number;
  unitPriceMad: number;
}

const INITIAL_WMS_ITEMS: WmsInventoryItem[] = [
  {
    sku: "MLH-MHJ-450",
    barcode: "6111234500012",
    brand: "MLAHFNA",
    name: "Mlahfa Al-Mahjar Traditionnelle (4.50m × 1.50m)",
    warehouse: "Laâyoune Dépôt Central • Ait Fkir Ali Ayoub",
    stockQty: 148,
    reorderPoint: 30,
    unitPriceMad: 450,
  },
  {
    sku: "MLH-TRK-3D",
    barcode: "6111234500067",
    brand: "MLAHFNA",
    name: "Mlahfa Turkish 3D Jacquard (4.50m × 1.50m)",
    warehouse: "Laâyoune Dépôt Central",
    stockQty: 96,
    reorderPoint: 25,
    unitPriceMad: 520,
  },
  {
    sku: "MLH-GHZ-50",
    barcode: "6111234500074",
    brand: "MLAHFNA",
    name: "Mlahfa Ghaz Ghlid Indigo (4.50m × 1.50m)",
    warehouse: "Laâyoune Dépôt Central",
    stockQty: 112,
    reorderPoint: 30,
    unitPriceMad: 425,
  },
  {
    sku: "MLH-JQD-5PK",
    barcode: "6111234500029",
    brand: "MLAHFNA",
    name: "Jacquard Sweater 5-Pack Bundle (Édition Hiver)",
    warehouse: "Casablanca Crossdock",
    stockQty: 19,
    reorderPoint: 25,
    unitPriceMad: 1750,
  },
  {
    sku: "DOU-SDE-WNT",
    barcode: "6111234500043",
    brand: "DÔU",
    name: "Suede Winter Cloaks (Manteaux Hiver DÔU)",
    warehouse: "Casablanca Crossdock",
    stockQty: 12,
    reorderPoint: 20,
    unitPriceMad: 680,
  },
  {
    sku: "MQM-SLH-550",
    barcode: "6111234500036",
    brand: "MUQAM",
    name: "Selham Royal Muqam Laine Fine",
    warehouse: "Marrakech Atelier",
    stockQty: 64,
    reorderPoint: 15,
    unitPriceMad: 600,
  },
];

export function WmsBarcodeScannerPanel() {
  const [items, setItems] = useState<WmsInventoryItem[]>(INITIAL_WMS_ITEMS);
  const [scanInput, setScanInput] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [lastScanMessage, setLastScanMessage] = useState<{
    sku: string;
    ok: boolean;
    text: string;
  } | null>(null);

  const handleAdjustStock = (sku: string, delta: number) => {
    setItems((prev) =>
      prev.map((item) =>
        item.sku === sku
          ? { ...item, stockQty: Math.max(0, item.stockQty + delta) }
          : item
      )
    );
  };

  const handleBarcodeScan = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = scanInput.trim().toUpperCase();
    if (!clean) return;

    const matched = items.find(
      (item) => item.sku.toUpperCase() === clean || item.barcode === clean
    );

    if (matched) {
      handleAdjustStock(matched.sku, -1);
      setLastScanMessage({
        sku: matched.sku,
        ok: true,
        text: `Scan validé : ${matched.sku} (${matched.name}) • -1 unité sortie WMS`,
      });
    } else {
      setLastScanMessage({
        sku: clean,
        ok: false,
        text: `Code-barres ou SKU "${clean}" introuvable dans le dépôt WMS.`,
      });
    }
    setScanInput("");
  };

  const filteredItems = items.filter((item) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      item.sku.toLowerCase().includes(q) ||
      item.name.toLowerCase().includes(q) ||
      item.brand.toLowerCase().includes(q) ||
      item.barcode.includes(q)
    );
  });

  const totalUnits = items.reduce((sum, i) => sum + i.stockQty, 0);
  const lowStockCount = items.filter((i) => i.stockQty <= i.reorderPoint).length;

  return (
    <div className="rounded-2xl bg-[#121418] border border-white/10 p-6 shadow-xl space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#A4C639]/15 border border-[#A4C639]/30 text-[#A4C639]">
            <Boxes className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-white tracking-tight">
              WMS Inventaire &amp; Scanner Code-Barres
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Gestion FIFO des robes Mlahfna, Pulls Jacquard, Muqam &amp; DÔU
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 text-xs font-mono">
          <span className="rounded-full bg-[#121418] border border-white/10 px-3 py-1 text-white font-bold tabular-nums">
            {totalUnits} Unités Total
          </span>
          <span className="rounded-full bg-[#A4C639]/15 border border-[#A4C639]/30 px-3 py-1 text-[#A4C639] font-bold tabular-nums">
            {lowStockCount} Alertes Stock
          </span>
        </div>
      </div>

      {/* Barcode Scanner & Search Bar */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
        <form onSubmit={handleBarcodeScan} className="flex items-center gap-2">
          <div className="relative flex-1">
            <ScanBarcode className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#A4C639]" />
            <input
              type="text"
              value={scanInput}
              onChange={(e) => setScanInput(e.target.value)}
              placeholder="Scanner Code-Barres ou SKU (ex: MLH-JQD-88)..."
              className="w-full rounded-xl bg-[#121418] border border-white/15 pl-9 pr-3 py-2.5 text-xs font-mono text-white placeholder:text-slate-500 focus:border-[#A4C639] focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="px-4 py-2.5 rounded-xl bg-[#A4C639] hover:bg-[#4C621A] text-white text-xs font-bold transition-colors shrink-0 cursor-pointer"
          >
            Scanner Sortie
          </button>
        </form>

        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filtrer par SKU, marque (MLAHFNA, MUQAM, DÔU) ou produit..."
            className="w-full rounded-xl bg-[#121418] border border-white/15 pl-9 pr-3 py-2.5 text-xs text-white placeholder:text-slate-500 focus:border-[#A4C639] focus:outline-none"
          />
        </div>
      </div>

      {/* Scan Feedback Banner */}
      {lastScanMessage && (
        <div
          className={`flex items-center justify-between gap-3 rounded-xl px-4 py-2.5 text-xs font-mono border ${
            lastScanMessage.ok
              ? "bg-[#121418] border-[#A4C639]/40 text-white"
              : "bg-[#A4C639]/15 border-[#A4C639] text-[#A4C639]"
          }`}
        >
          <span className="flex items-center gap-2">
            {lastScanMessage.ok ? (
              <CheckCircle2 className="h-4 w-4 text-[#A4C639] shrink-0" />
            ) : (
              <AlertTriangle className="h-4 w-4 text-[#A4C639] shrink-0" />
            )}
            <span>{lastScanMessage.text}</span>
          </span>
          <button
            type="button"
            onClick={() => setLastScanMessage(null)}
            className="text-slate-400 hover:text-white text-[11px]"
          >
            Fermer
          </button>
        </div>
      )}

      {/* WMS Inventory Table */}
      <div className="overflow-x-auto rounded-xl border border-white/10 bg-[#121418]">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-white/10 text-[11px] font-mono uppercase tracking-wider text-slate-400 bg-white/[0.02]">
              <th className="px-4 py-3">SKU</th>
              <th className="px-4 py-3">Marque</th>
              <th className="px-4 py-3">Produit &amp; Dépôt</th>
              <th className="px-4 py-3">Code-Barres</th>
              <th className="px-4 py-3">Prix Unit.</th>
              <th className="px-4 py-3">Stock</th>
              <th className="px-4 py-3">Statut</th>
              <th className="px-4 py-3 text-right">Ajustement</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/10 text-xs">
            {filteredItems.map((item) => {
              const isLow = item.stockQty <= item.reorderPoint;
              return (
                <tr
                  key={item.sku}
                  className="even:bg-white/[0.025] odd:bg-transparent hover:bg-white/[0.05] transition-colors"
                >
                  <td className="px-4 py-3 font-mono font-bold text-[#A4C639] whitespace-nowrap">
                    {item.sku}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <span className="rounded-full bg-[#A4C639]/15 border border-[#A4C639]/30 px-2.5 py-0.5 text-[10px] font-mono font-bold text-[#A4C639]">
                      {item.brand}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="font-semibold text-white">{item.name}</div>
                    <div className="text-[10px] text-slate-400 mt-0.5">{item.warehouse}</div>
                  </td>
                  <td dir="ltr" className="px-4 py-3 font-mono text-slate-400 tabular-nums whitespace-nowrap">
                    {item.barcode}
                  </td>
                  <td dir="ltr" className="px-4 py-3 font-mono font-bold text-white tabular-nums whitespace-nowrap">
                    {item.unitPriceMad} MAD
                  </td>
                  <td dir="ltr" className="px-4 py-3 font-mono font-bold text-white tabular-nums whitespace-nowrap">
                    {item.stockQty} pcs
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <span
                      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[10px] font-mono font-bold border ${
                        isLow
                          ? "bg-[#A4C639] border-[#A4C639] text-white"
                          : "bg-white/5 border-white/15 text-white"
                      }`}
                    >
                      {isLow ? "Stock Critique" : "En Stock"}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleAdjustStock(item.sku, -1)}
                        className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#121418] border border-white/15 text-white hover:border-[#A4C639] hover:text-[#A4C639] transition-colors cursor-pointer"
                        title="Retirer 1"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleAdjustStock(item.sku, 1)}
                        className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#A4C639] text-white hover:bg-[#4C621A] transition-colors cursor-pointer"
                        title="Ajouter 1"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
