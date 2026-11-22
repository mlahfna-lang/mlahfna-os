"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Package,
  LayoutGrid,
  List,
  AlertTriangle,
  CheckCircle2,
  Coins,
  ArrowUpLeft,
  SlidersHorizontal,
} from "lucide-react";
import { HOLDING_BRAND_NAMES } from "@/features/carriers/types";
import {
  computeSkuMarginAnalysis,
  INITIAL_CONTAINER_SKUS,
  reconcileFourBucketStockWithColis,
  type ContainerBornSkuRecord,
} from "@/features/inventory-catalog/inventory-catalog-engine";

export function CatalogHubClient() {
  const [skus, setSkus] = useState<ContainerBornSkuRecord[]>(() =>
    reconcileFourBucketStockWithColis(INITIAL_CONTAINER_SKUS)
  );
  const [viewMode, setViewMode] = useState<"GRID" | "TABLE">("GRID");
  const [brandFilter, setBrandFilter] = useState("ALL");
  const [stockFilter, setStockFilter] = useState<"ALL" | "IN_STOCK" | "LOW" | "OUT">("ALL");
  const [pricingView, setPricingView] = useState<"RETAIL" | "WHOLESALE">("RETAIL");
  const [editingSkuCode, setEditingSkuCode] = useState<string | null>(null);

  const visibleSkus = useMemo(() => {
    return skus.filter((s) => {
      if (brandFilter !== "ALL" && s.brand !== brandFilter) return false;
      const avail = s.buckets.stockDisponible;
      if (stockFilter === "OUT" && avail > 0) return false;
      if (stockFilter === "LOW" && (avail === 0 || avail > 60)) return false;
      if (stockFilter === "IN_STOCK" && avail <= 60) return false;
      return true;
    });
  }, [skus, brandFilter, stockFilter]);

  const updateSkuField = (
    skuCode: string,
    field: "retailPriceMad" | "wholesalePriceMad" | "estimatedAdSpendMad",
    val: number
  ) => {
    setSkus((prev) =>
      prev.map((s) => (s.sku === skuCode ? { ...s, [field]: Math.max(0, val) } : s))
    );
  };

  return (
    <div className="min-h-screen w-full bg-[#121418] text-white p-4 sm:p-6 space-y-5">
      {/* Clean 2-Tier Executive Header */}
      <div className="rounded-2xl bg-[#1A1D24] border border-[#262A34] p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-[#690C25] to-[#B51A2B] border border-[#FFA586]/30 flex items-center justify-center text-[#FFA586]">
            <Package className="h-6 w-6" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl font-black text-white">
                قسم الكتالوج والتسعير الذكي (CATALOG)
              </h1>
              <span className="rounded-full bg-[#690C25]/50 border border-[#B51A2B]/50 px-2.5 py-0.5 text-[11px] font-mono font-bold text-[#FFA586]">
                7 Brands • Retail &amp; Wholesale Margin Engine
              </span>
            </div>
            <p className="text-xs text-[#94A3B8] mt-0.5">
              صور مرجعية موحدة للـ Omnichannel و COLIS والتحقق البصري للمرتجعات + حساب فوري للهامش الصافي بعد تكلفة الحاوية والشحن والعمولات
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/inventory"
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#121418] border border-[#262A34] hover:border-[#FFA586] px-3.5 py-2 text-xs font-bold text-[#FFA586]"
          >
            <span>المخزون (4-Bucket)</span>
            <ArrowUpLeft className="h-3.5 w-3.5" />
          </Link>
          <div className="flex items-center gap-1 rounded-xl bg-[#121418] border border-[#262A34] p-1 text-xs">
            <button
              type="button"
              onClick={() => setViewMode("GRID")}
              className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 font-bold cursor-pointer ${
                viewMode === "GRID" ? "bg-[#B51A2B] text-white" : "text-slate-400"
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" />
              <span>شبكة</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode("TABLE")}
              className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 font-bold cursor-pointer ${
                viewMode === "TABLE" ? "bg-[#B51A2B] text-white" : "text-slate-400"
              }`}
            >
              <List className="h-3.5 w-3.5" />
              <span>جدول</span>
            </button>
          </div>
        </div>
      </div>

      {/* Filters & Retail/Wholesale Mode Switch */}
      <div className="rounded-2xl bg-[#1A1D24] border border-[#262A34] p-4 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={brandFilter}
            onChange={(e) => setBrandFilter(e.target.value)}
            className="rounded-xl bg-[#121418] border border-[#262A34] px-3 py-2 text-white"
          >
            <option value="ALL">جميع البراندات (7)</option>
            {HOLDING_BRAND_NAMES.map((b) => (
              <option key={b} value={b}>
                {b}
              </option>
            ))}
          </select>

          <select
            value={stockFilter}
            onChange={(e) =>
              setStockFilter(e.target.value as "ALL" | "IN_STOCK" | "LOW" | "OUT")
            }
            className="rounded-xl bg-[#121418] border border-[#262A34] px-3 py-2 text-white"
          >
            <option value="ALL">كل حالات المخزون</option>
            <option value="IN_STOCK">متوفر (&gt; 60)</option>
            <option value="LOW">مخزون منخفض (1–60)</option>
            <option value="OUT">نفذ (0)</option>
          </select>
        </div>

        <div className="flex items-center gap-1.5 rounded-xl bg-[#121418] border border-[#262A34] p-1">
          <button
            type="button"
            onClick={() => setPricingView("RETAIL")}
            className={`rounded-lg px-3 py-1.5 font-bold cursor-pointer ${
              pricingView === "RETAIL"
                ? "bg-[#10B981] text-black"
                : "text-slate-300"
            }`}
          >
            تجزئة (Prix Détail)
          </button>
          <button
            type="button"
            onClick={() => setPricingView("WHOLESALE")}
            className={`rounded-lg px-3 py-1.5 font-bold cursor-pointer ${
              pricingView === "WHOLESALE"
                ? "bg-[#FFA586] text-black"
                : "text-slate-300"
            }`}
          >
            جملة (Prix Gros 10+)
          </button>
        </div>
      </div>

      {/* GRID VIEW */}
      {viewMode === "GRID" ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {visibleSkus.map((s) => {
            const margin = computeSkuMarginAnalysis(s);
            const avail = s.buckets.stockDisponible;
            const stockBadge =
              avail === 0
                ? { label: "نفذ", cls: "bg-[#EF4444]/15 text-[#EF4444] border-[#EF4444]/35" }
                : avail <= 60
                ? { label: `مخزون منخفض (${avail})`, cls: "bg-amber-500/15 text-amber-300 border-amber-500/35" }
                : { label: `متوفر (${avail})`, cls: "bg-emerald-500/15 text-[#10B981] border-emerald-500/35" };

            const isEditing = editingSkuCode === s.sku;

            return (
              <div
                key={s.sku}
                className="rounded-2xl bg-[#1A1D24] border border-[#262A34] p-4 flex flex-col justify-between gap-4"
              >
                {/* Reference Photo + Header */}
                <div className="flex items-start gap-3.5">
                  <div
                    className="h-16 w-16 rounded-2xl border border-white/15 flex flex-col items-center justify-center font-mono text-[10px] font-black shrink-0"
                    style={{
                      backgroundColor: s.thumbnailBg,
                      color: s.thumbnailAccent,
                    }}
                  >
                    <span>{s.brand.slice(0, 3)}</span>
                    <span className="text-[9px] opacity-80">{s.variantSpec.slice(0, 5)}</span>
                  </div>
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded bg-[#690C25]/70 px-2 py-0.5 text-[10px] font-mono font-bold text-[#FFA586]">
                        {s.brand}
                      </span>
                      <span
                        className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${stockBadge.cls}`}
                      >
                        {stockBadge.label}
                      </span>
                    </div>
                    <h3 className="text-sm font-bold text-white truncate">{s.titleAr}</h3>
                    <p dir="ltr" className="text-[11px] font-mono text-[#94A3B8]">
                      {s.sku} • {s.variantSpec} • {s.originContainerId}
                    </p>
                  </div>
                </div>

                {/* Pricing & Live Margin Preview */}
                <div className="rounded-xl bg-[#121418] border border-[#262A34] p-3 space-y-2 text-xs font-mono tabular-nums">
                  <div className="flex items-center justify-between">
                    <span className="font-sans text-[#94A3B8]">
                      {pricingView === "RETAIL"
                        ? "ثمن البيع بالتجزئة"
                        : `ثمن الجملة (${s.wholesaleMinQty}+ قطع)`}
                    </span>
                    <span dir="ltr" className="text-base font-black text-white">
                      {pricingView === "RETAIL"
                        ? `${s.retailPriceMad} MAD`
                        : `${s.wholesalePriceMad} MAD`}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-sans text-[#94A3B8]">تكلفة الحاوية (COGS)</span>
                    <span className="text-slate-300">{s.unitLandedCostMad} MAD</span>
                  </div>
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-sans text-[#94A3B8]">العمولة + الشحن/الإعلان</span>
                    <span className="text-slate-300">
                      {pricingView === "RETAIL"
                        ? `${s.retailCommissionMad} + ${s.estimatedCarrierFraisMad + s.estimatedAdSpendMad} MAD`
                        : `${s.wholesaleCommissionMad} MAD`}
                    </span>
                  </div>
                  <div className="pt-2 border-t border-[#262A34] flex items-center justify-between">
                    <span className="font-sans font-bold text-white">صافي الهامش الحي</span>
                    <span
                      dir="ltr"
                      className={`font-black ${
                        margin.hasMarginRisk ? "text-[#EF4444]" : "text-[#10B981]"
                      }`}
                    >
                      {pricingView === "RETAIL"
                        ? `${margin.retailNetMarginMad} MAD (${margin.retailNetMarginPct}%)`
                        : `${margin.wholesaleNetMarginMad} MAD (${margin.wholesaleNetMarginPct}%)`}
                    </span>
                  </div>
                </div>

                {margin.hasMarginRisk && (
                  <div className="rounded-xl bg-[#EF4444]/15 border border-[#EF4444]/40 px-3 py-2 text-[11px] font-bold text-[#EF4444] flex items-center gap-1.5">
                    <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                    <span>{margin.riskReasonAr}</span>
                  </div>
                )}

                {isEditing && (
                  <div className="rounded-xl bg-[#121418] border border-[#B51A2B]/50 p-3 space-y-2 text-[11px]">
                    <div className="grid grid-cols-3 gap-2">
                      <div>
                        <label className="block text-[#94A3B8] mb-0.5">تجزئة MAD</label>
                        <input
                          type="number"
                          value={s.retailPriceMad}
                          onChange={(e) =>
                            updateSkuField(s.sku, "retailPriceMad", Number(e.target.value))
                          }
                          dir="ltr"
                          className="w-full rounded-lg bg-[#1A1D24] border border-[#262A34] px-2 py-1 font-mono text-white"
                        />
                      </div>
                      <div>
                        <label className="block text-[#94A3B8] mb-0.5">جملة MAD</label>
                        <input
                          type="number"
                          value={s.wholesalePriceMad}
                          onChange={(e) =>
                            updateSkuField(s.sku, "wholesalePriceMad", Number(e.target.value))
                          }
                          dir="ltr"
                          className="w-full rounded-lg bg-[#1A1D24] border border-[#262A34] px-2 py-1 font-mono text-white"
                        />
                      </div>
                      <div>
                        <label className="block text-[#94A3B8] mb-0.5">إعلان MAD</label>
                        <input
                          type="number"
                          value={s.estimatedAdSpendMad}
                          onChange={(e) =>
                            updateSkuField(s.sku, "estimatedAdSpendMad", Number(e.target.value))
                          }
                          dir="ltr"
                          className="w-full rounded-lg bg-[#1A1D24] border border-[#262A34] px-2 py-1 font-mono text-white"
                        />
                      </div>
                    </div>
                  </div>
                )}

                <div className="flex items-center justify-between text-[11px] text-[#94A3B8]">
                  <span className="truncate">{s.packagingRule}</span>
                  <button
                    type="button"
                    onClick={() => setEditingSkuCode(isEditing ? null : s.sku)}
                    className="inline-flex items-center gap-1 rounded-lg bg-[#121418] border border-[#262A34] hover:border-[#FFA586] px-2.5 py-1 font-bold text-[#FFA586] shrink-0 cursor-pointer"
                  >
                    <SlidersHorizontal className="h-3 w-3" />
                    <span>{isEditing ? "إغلاق المحاكي" : "محاكاة الهامش"}</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* TABLE VIEW */
        <div className="rounded-2xl bg-[#1A1D24] border border-[#262A34] overflow-x-auto">
          <table className="w-full text-xs text-start border-collapse">
            <thead>
              <tr className="border-b border-[#262A34] text-[#94A3B8] font-mono">
                <th className="py-3 px-3 text-start">المنتج / SKU</th>
                <th className="py-3 px-3 text-start">البراند / الحاوية</th>
                <th className="py-3 px-3 text-end">Stock Disponible</th>
                <th className="py-3 px-3 text-end">COGS</th>
                <th className="py-3 px-3 text-end">تجزئة / جملة</th>
                <th className="py-3 px-3 text-end">صافي الهامش</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#262A34] font-mono tabular-nums">
              {visibleSkus.map((s) => {
                const margin = computeSkuMarginAnalysis(s);
                return (
                  <tr key={s.sku} className="hover:bg-white/[0.02]">
                    <td className="py-3 px-3 font-sans">
                      <p className="font-bold text-white">{s.titleAr}</p>
                      <p dir="ltr" className="text-[10px] font-mono text-[#94A3B8]">
                        {s.sku} • {s.variantSpec}
                      </p>
                    </td>
                    <td className="py-3 px-3">
                      <span className="text-[#FFA586] font-bold">{s.brand}</span>
                      <span className="block text-[10px] text-[#94A3B8]">{s.originContainerId}</span>
                    </td>
                    <td dir="ltr" className="py-3 px-3 text-end font-bold text-[#10B981]">
                      {s.buckets.stockDisponible}
                    </td>
                    <td dir="ltr" className="py-3 px-3 text-end text-slate-300">
                      {s.unitLandedCostMad} MAD
                    </td>
                    <td dir="ltr" className="py-3 px-3 text-end text-white">
                      {s.retailPriceMad} / {s.wholesalePriceMad} MAD
                    </td>
                    <td
                      dir="ltr"
                      className={`py-3 px-3 text-end font-black ${
                        margin.hasMarginRisk ? "text-[#EF4444]" : "text-[#10B981]"
                      }`}
                    >
                      {margin.retailNetMarginMad} MAD ({margin.retailNetMarginPct}%)
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
