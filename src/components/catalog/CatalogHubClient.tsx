"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Package,
  LayoutGrid,
  List,
  AlertTriangle,
  CheckCircle2,
  ArrowUpLeft,
  SlidersHorizontal,
  QrCode,
  Barcode,
  FileText,
  Printer,
  RefreshCw,
  Trash2,
  Bot,
  Plus,
} from "lucide-react";
import { HOLDING_BRAND_NAMES } from "@/features/carriers/types";
import {
  computeSkuMarginAnalysis,
  INITIAL_CONTAINER_SKUS,
  reconcileFourBucketStockWithColis,
  type ContainerBornSkuRecord,
} from "@/features/inventory-catalog/inventory-catalog-engine";
import {
  BRAND_CODE_TO_NAME,
  buildBotToCsHandoffPayload,
  generateAutoSkuAndBarcodeQr,
  getBrandStorefrontFeed,
  ingestBrandStorefrontOrder,
  INITIAL_BRAND_CATALOG_METADATA,
  INITIAL_BRAND_PDF_HISTORY,
  INITIAL_BRAND_STOREFRONTS,
  INITIAL_STOCK_BALANCES,
  runHourlyBrandPdfCatalogCycle,
  type BrandCatalogMetadata,
  type BrandCatalogPdfRecord,
  type BrandShortCode,
  type BrandStorefrontConfig,
} from "@/features/inventory-catalog/master-wms-catalog-engine";

export function CatalogHubClient() {
  const [skus, setSkus] = useState<ContainerBornSkuRecord[]>(() =>
    reconcileFourBucketStockWithColis(INITIAL_CONTAINER_SKUS)
  );
  const [viewMode, setViewMode] = useState<"GRID" | "TABLE">("GRID");
  const [brandFilter, setBrandFilter] = useState("ALL");
  const [stockFilter, setStockFilter] = useState<"ALL" | "IN_STOCK" | "LOW" | "OUT">("ALL");
  const [pricingView, setPricingView] = useState<"RETAIL" | "WHOLESALE">("RETAIL");
  const [editingSkuCode, setEditingSkuCode] = useState<string | null>(null);

  // Auto-SKU + Barcode/QR Label Studio state
  const [labelStudioOpen, setLabelStudioOpen] = useState(false);
  const [newBrandCode, setNewBrandCode] = useState<BrandShortCode>("MLH");
  const [newSubCatCode, setNewSubCatCode] = useState("MHJ");
  const [newTagCode, setNewTagCode] = useState("RYL");
  const [newTitleAr, setNewTitleAr] = useState("ملحفة المهجر إصدار ذهبي");
  const [newDimensions, setNewDimensions] = useState("4.50m × 1.50m");
  const [newBaseCost, setNewBaseCost] = useState(185);
  const [newLandedCost, setNewLandedCost] = useState(215);
  const [newRetailPrice, setNewRetailPrice] = useState(490);
  const [newWholesalePrice, setNewWholesalePrice] = useState(370);
  const [activeLabelSku, setActiveLabelSku] = useState<string | null>(null);

  // Hourly Brand PDF Catalog Engine + Safe Old-PDF Auto-Deletion state
  const [pdfEngineOpen, setPdfEngineOpen] = useState(false);
  const [storefrontsHubOpen, setStorefrontsHubOpen] = useState(false);
  const [storefronts, setStorefronts] = useState<BrandStorefrontConfig[]>(
    INITIAL_BRAND_STOREFRONTS
  );
  const [selectedStoreBrand, setSelectedStoreBrand] = useState<BrandShortCode>("MLH");
  const [brandsMeta, setBrandsMeta] = useState<BrandCatalogMetadata[]>(
    INITIAL_BRAND_CATALOG_METADATA
  );
  const [pdfHistory, setPdfHistory] = useState<BrandCatalogPdfRecord[]>(
    INITIAL_BRAND_PDF_HISTORY
  );
  const [lastDeletedPdfKeys, setLastDeletedPdfKeys] = useState<string[]>([]);
  const [catalogToast, setCatalogToast] = useState<string | null>(null);

  const autoSkuPreview = useMemo(
    () =>
      generateAutoSkuAndBarcodeQr(
        {
          brandCode: newBrandCode,
          subCategoryCode: newSubCatCode || "GEN",
          tagOrModelCode: newTagCode || "STD",
          productName: newTitleAr || "منتج جديد",
          dimensions: newDimensions || "4.50m × 1.50m",
          baseCostMad: newBaseCost,
          landedCostMad: newLandedCost,
          salePriceMad: Math.max(1, newRetailPrice),
        },
        skus.map((s) => s.sku)
      ),
    [
      newBrandCode,
      newSubCatCode,
      newTagCode,
      newTitleAr,
      newDimensions,
      newBaseCost,
      newLandedCost,
      newRetailPrice,
      skus,
    ]
  );

  const botHandoffSample = useMemo(
    () =>
      buildBotToCsHandoffPayload({
        conversationId: "CONV-WA-2026-8841",
        brandCode: "MLH",
        customerPhone: "0661445566",
        requestedSkus: [{ sku: "MLH-MHJ-450", requestedQty: 2 }],
        balances: INITIAL_STOCK_BALANCES,
        brands: brandsMeta,
      }),
    [brandsMeta]
  );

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

  const handleCreateAutoSkuProduct = (e: React.FormEvent) => {
    e.preventDefault();
    const brandName = BRAND_CODE_TO_NAME[newBrandCode];
    const created: ContainerBornSkuRecord = {
      sku: autoSkuPreview.sku,
      title: newTitleAr,
      titleAr: newTitleAr,
      brand: brandName,
      category: `${newSubCatCode} • ${newTagCode}`,
      variantSpec: newDimensions,
      packagingRule: "WebP Primary Image + Code 128 & QR Thermal Label",
      originContainerId: "MSCU-849201-4",
      batchLot: `LOT-${newBrandCode}-2026`,
      unitLandedCostMad: newLandedCost,
      retailPriceMad: newRetailPrice,
      retailCommissionMad: 15,
      wholesalePriceMad: newWholesalePrice,
      wholesaleMinQty: 10,
      wholesaleCommissionMad: 10,
      estimatedCarrierFraisMad: 45,
      estimatedAdSpendMad: 55,
      weeklyDeliveryVelocity: 25,
      thumbnailBg: "#690C25",
      thumbnailAccent: "#FFA586",
      buckets: {
        stockDisponible: 50,
        stockReserve: 0,
        stockFiAlGhayeb: 0,
        stockRetoursBloques: 0,
        stockDeclasse: 0,
      },
    };
    setSkus((prev) => [created, ...prev]);
    setActiveLabelSku(created.sku);
    setCatalogToast(
      `✅ تم توليد الكود التلقائي ${created.sku} والباركود (${autoSkuPreview.barcodeValue}) وملصق QR بنجاح.`
    );
    window.setTimeout(() => setCatalogToast(null), 5000);
  };

  const handleRunHourlyPdfCycle = (targetBrandCode?: BrandShortCode) => {
    const cycle = runHourlyBrandPdfCatalogCycle({
      brands: brandsMeta,
      balances: INITIAL_STOCK_BALANCES,
      pdfHistory,
      targetBrandCode,
      now: new Date(),
    });
    setBrandsMeta(cycle.updatedBrands);
    setPdfHistory(cycle.updatedPdfHistory);
    setLastDeletedPdfKeys(cycle.supersededDeletedKeys);
    setCatalogToast(
      `✅ تم توليد ${cycle.generatedCount} كتالوج PDF ساعي (فقط للمنتجات المتوفرة sellable_qty > 0) وحذف ${cycle.supersededDeletedKeys.length} نسخة قديمة (SUPERSEDED_DELETED).`
    );
    window.setTimeout(() => setCatalogToast(null), 5000);
  };

  return (
    <div className="min-h-screen w-full bg-[#0B0B0C] text-white font-sans leading-relaxed p-4 sm:p-6 space-y-5">
      {/* Clean 2-Tier Executive Header */}
      <div className="rounded-2xl bg-[#121418]/80 backdrop-blur-md border border-white/[0.07] p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-[#690C25] to-[#B51A2B] border border-[#FFA586]/30 flex items-center justify-center text-[#FFA586]">
            <Package className="h-6 w-6" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl font-semibold text-white">
                جميع المنتجات
              </h1>
              <span
                dir="ltr"
                className="rounded-full bg-[#690C25]/50 border border-[#B51A2B]/50 px-3 py-0.5 text-[11px] font-mono font-semibold text-[#FFA586] tabular-nums"
              >
                SKU • Barcode • QR • PDF
              </span>
            </div>
            <p className="text-xs text-white/65 mt-0.5">
              بطاقات المنتجات المرئية، الأرصدة المتاحة للبيع، تسعير الجملة والتقسيط، وكتالوجات PDF الساعية لكل براند
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setLabelStudioOpen((prev) => !prev)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-l from-[#B51A2B] to-[#690C25] px-3.5 py-2 text-xs font-semibold text-white shadow-[0_0_18px_rgba(181,26,43,0.35)] cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>+ منتج جديد (Auto-SKU &amp; Label)</span>
          </button>

          <button
            type="button"
            onClick={() => setStorefrontsHubOpen((prev) => !prev)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#0B0B0C] border border-[#FFA586]/40 px-3.5 py-2 text-xs font-medium text-[#FFA586] cursor-pointer"
          >
            <Package className="h-3.5 w-3.5" />
            <span>متاجر البراندات (7 Storefronts)</span>
          </button>

          <button
            type="button"
            onClick={() => setPdfEngineOpen((prev) => !prev)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#0B0B0C] border border-[#10B981]/40 px-3.5 py-2 text-xs font-medium text-[#10B981] cursor-pointer"
          >
            <FileText className="h-3.5 w-3.5" />
            <span>محرك PDF الساعي (7 براندات)</span>
          </button>

          <Link
            href="/inventory"
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#0B0B0C] border border-white/[0.1] hover:border-[#FFA586] px-3.5 py-2 text-xs font-medium text-[#FFA586]"
          >
            <span>جرد المستودعات &amp; Scan-to-Pack</span>
            <ArrowUpLeft className="h-3.5 w-3.5" />
          </Link>

          <div className="flex items-center gap-1 rounded-xl bg-[#0B0B0C] border border-white/[0.1] p-1 text-xs">
            <button
              type="button"
              onClick={() => setViewMode("GRID")}
              className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 font-medium cursor-pointer ${
                viewMode === "GRID" ? "bg-[#B51A2B] text-white" : "text-white/70"
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" />
              <span>شبكة</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode("TABLE")}
              className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 font-medium cursor-pointer ${
                viewMode === "TABLE" ? "bg-[#B51A2B] text-white" : "text-white/70"
              }`}
            >
              <List className="h-3.5 w-3.5" />
              <span>جدول</span>
            </button>
          </div>
        </div>
      </div>

      {catalogToast && (
        <div className="rounded-xl bg-[#10B981]/15 border border-[#10B981]/40 px-4 py-2.5 text-xs font-medium text-[#10B981] flex items-center justify-between">
          <span>{catalogToast}</span>
          <button
            type="button"
            onClick={() => setCatalogToast(null)}
            className="text-emerald-200 hover:text-white cursor-pointer"
          >
            إغلاق
          </button>
        </div>
      )}

      {/* ==================================================================== */}
      {/* MODULE A: AUTO-SKU + CODE 128 BARCODE + QR + LABEL STUDIO            */}
      {/* ==================================================================== */}
      {labelStudioOpen && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 rounded-2xl bg-[#121418]/85 backdrop-blur-md border border-[#B51A2B]/40 p-5">
          <form
            onSubmit={handleCreateAutoSkuProduct}
            className="lg:col-span-7 space-y-3 text-xs"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-white flex items-center gap-2">
                <Barcode className="h-4 w-4 text-[#FFA586]" />
                <span>استوديو توليد الكود التلقائي `[BRAND]-[SUBCAT]-[TAG]-[SEQ]` والملصقات</span>
              </h2>
              <span
                dir="ltr"
                className="rounded-full bg-[#10B981]/15 border border-[#10B981]/35 px-2.5 py-0.5 text-[11px] font-mono font-semibold text-[#10B981] tabular-nums"
              >
                {autoSkuPreview.sku}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-white/70 mb-1">رمز البراند (Brand Code)</label>
                <select
                  value={newBrandCode}
                  onChange={(e) => setNewBrandCode(e.target.value as BrandShortCode)}
                  className="w-full rounded-xl bg-[#0B0B0C] border border-white/[0.1] px-3 py-2 font-mono text-white"
                >
                  <option value="MLH">MLH — MLAHFNA</option>
                  <option value="MQM">MQM — MUQAM</option>
                  <option value="DOU">DOU — DÔU</option>
                  <option value="SBR">SBR — SABR</option>
                  <option value="LRM">LRM — LE REEM</option>
                  <option value="ARZ">ARZ — ARZI</option>
                  <option value="CRD">CRD — CERVID</option>
                </select>
              </div>
              <div>
                <label className="block text-white/70 mb-1">التصنيف الفرعي (SubCat)</label>
                <input
                  type="text"
                  dir="ltr"
                  value={newSubCatCode}
                  onChange={(e) => setNewSubCatCode(e.target.value.toUpperCase())}
                  className="w-full rounded-xl bg-[#0B0B0C] border border-white/[0.1] px-3 py-2 font-mono text-white"
                />
              </div>
              <div>
                <label className="block text-white/70 mb-1">الوسم / الموديل (Tag)</label>
                <input
                  type="text"
                  dir="ltr"
                  value={newTagCode}
                  onChange={(e) => setNewTagCode(e.target.value.toUpperCase())}
                  className="w-full rounded-xl bg-[#0B0B0C] border border-white/[0.1] px-3 py-2 font-mono text-white"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-white/70 mb-1">اسم المنتج (WebP Optimized)</label>
                <input
                  type="text"
                  value={newTitleAr}
                  onChange={(e) => setNewTitleAr(e.target.value)}
                  className="w-full rounded-xl bg-[#0B0B0C] border border-white/[0.1] px-3 py-2 text-white"
                />
              </div>
              <div>
                <label className="block text-white/70 mb-1">المقاس والمواصفات (Specs)</label>
                <input
                  type="text"
                  dir="ltr"
                  value={newDimensions}
                  onChange={(e) => setNewDimensions(e.target.value)}
                  className="w-full rounded-xl bg-[#0B0B0C] border border-white/[0.1] px-3 py-2 font-mono text-white"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-white/70 mb-1">التكلفة الأصلية (Base)</label>
                <input
                  type="number"
                  dir="ltr"
                  value={newBaseCost}
                  onChange={(e) => setNewBaseCost(Number(e.target.value))}
                  className="w-full rounded-xl bg-[#0B0B0C] border border-white/[0.1] px-3 py-2 font-mono text-white tabular-nums"
                />
              </div>
              <div>
                <label className="block text-white/70 mb-1">تكلفة الوصول (Landed)</label>
                <input
                  type="number"
                  dir="ltr"
                  value={newLandedCost}
                  onChange={(e) => setNewLandedCost(Number(e.target.value))}
                  className="w-full rounded-xl bg-[#0B0B0C] border border-white/[0.1] px-3 py-2 font-mono text-white tabular-nums"
                />
              </div>
              <div>
                <label className="block text-white/70 mb-1">ثمن البيع (MAD)</label>
                <input
                  type="number"
                  dir="ltr"
                  value={newRetailPrice}
                  onChange={(e) => setNewRetailPrice(Number(e.target.value))}
                  className="w-full rounded-xl bg-[#0B0B0C] border border-white/[0.1] px-3 py-2 font-mono text-white tabular-nums"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full rounded-xl bg-[#10B981] hover:bg-emerald-500 px-4 py-2.5 font-semibold text-[#0B0B0C] cursor-pointer"
            >
              توليد وحفظ المنتج + اعتماد ملصق Code 128 &amp; QR
            </button>
          </form>

          {/* Printable Thermal & Office Label Preview */}
          <div className="lg:col-span-5 rounded-2xl bg-[#0B0B0C] border border-white/[0.1] p-4 flex flex-col justify-between gap-3 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-[#FFA586]">
                معاينة ملصق الطباعة (Thermal 50×30mm &amp; A4)
              </span>
              <span dir="ltr" className="font-mono text-[11px] text-white/65">
                CODE 128 + QR ECC-H
              </span>
            </div>

            <div className="rounded-xl bg-white text-[#0B0B0C] p-3.5 space-y-2 shadow-inner">
              <div className="flex items-center justify-between border-b border-slate-200 pb-1.5">
                <span className="font-mono font-bold text-xs">
                  {BRAND_CODE_TO_NAME[newBrandCode]} ({newBrandCode})
                </span>
                <span dir="ltr" className="font-mono font-bold text-xs tabular-nums">
                  {newRetailPrice} MAD
                </span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <div className="space-y-1 min-w-0">
                  <p className="font-semibold text-xs truncate">{newTitleAr}</p>
                  <p dir="ltr" className="font-mono font-bold text-xs text-[#690C25]">
                    {autoSkuPreview.sku}
                  </p>
                  <p dir="ltr" className="font-mono text-[10px] text-slate-600">
                    {newDimensions} • {autoSkuPreview.barcodeValue}
                  </p>
                </div>
                <QrCode className="h-12 w-12 shrink-0 text-[#0B0B0C]" />
              </div>
            </div>

            <button
              type="button"
              onClick={() => typeof window !== "undefined" && window.print()}
              className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-l from-[#B51A2B] to-[#690C25] px-4 py-2 font-semibold text-white cursor-pointer"
            >
              <Printer className="h-4 w-4" />
              <span>طباعة ملصق الحراري / A4 ({activeLabelSku ?? autoSkuPreview.sku})</span>
            </button>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* MODULE A2: IN-APP MULTI-BRAND STOREFRONTS HUB & LINKED WAREHOUSES    */}
      {/* ==================================================================== */}
      {storefrontsHubOpen && (
        <div className="rounded-2xl bg-[#121418]/80 backdrop-blur-md border border-white/[0.07] p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-semibold text-white flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-[#FFA586]" />
                <span>
                  متاجر البراندات والمستودعات المربوطة (In-App Multi-Brand Storefronts &amp; Publish Readiness Gate)
                </span>
              </h2>
              <p className="text-xs text-white/65 mt-0.5">
                إدارة متاجر البراندات السبعة 100% من داخل المنظومة • ربط صارم بكل مستودع (`default_warehouse_id`) • بوابة جاهزية النشر (`Publish Readiness Gate`) + هامش أمان المخزون (`storefront_safety_buffer_qty`).
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                const feed = getBrandStorefrontFeed({
                  brandCode: selectedStoreBrand,
                  storefronts,
                  balances: INITIAL_STOCK_BALANCES,
                  brandsMeta,
                });
                const firstProd = feed.products[0];
                if (!firstProd) return;
                const ingested = ingestBrandStorefrontOrder({
                  brandCode: selectedStoreBrand,
                  sku: firstProd.sku,
                  qty: 2,
                  orderTier: "RETAIL",
                  customerName: "Salma Benkirane",
                  customerPhone: "0661445566",
                  city: "Casablanca",
                  exactAddress: "Quartier Maarif, Rue Jura 14",
                  preferredDeliveryDate: "2026-11-25",
                  preferredTimeSlot: "14:00 - 17:00",
                  existingActiveOrders: [
                    { customerPhone: "0661445566", sku: firstProd.sku },
                  ],
                  storefronts,
                  balances: INITIAL_STOCK_BALANCES,
                  reservations: [],
                });
                if (ingested.success) {
                  setCatalogToast(
                    `✅ تم استقبال طلبية متجر (${feed.storefront.domainOrSlug}) رقم ${ingested.orderNumber} (${firstProd.sku} × 2 = ${ingested.totalCodMad} MAD) في المستودع (${ingested.warehouseId}) • تنبيه COD: ${ingested.codRiskFlag}.`
                  );
                  window.setTimeout(() => setCatalogToast(null), 5500);
                }
              }}
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-l from-[#B51A2B] to-[#690C25] px-3.5 py-2 text-xs font-semibold text-white cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>محاكاة طلبية متجر براند (6 حقول + COD Guard)</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7 gap-2.5 text-xs">
            {storefronts.map((sf) => {
              const feed = getBrandStorefrontFeed({
                brandCode: sf.brandCode,
                storefronts,
                balances: INITIAL_STOCK_BALANCES,
                brandsMeta,
              });
              const active = selectedStoreBrand === sf.brandCode;
              const topProd = feed.products[0];

              return (
                <div
                  key={sf.id}
                  onClick={() => setSelectedStoreBrand(sf.brandCode)}
                  className={`rounded-xl border p-3 space-y-2 flex flex-col justify-between cursor-pointer transition-all duration-200 ${
                    active
                      ? "bg-[#1A1D24]/95 border-[#B51A2B] shadow-[0_0_18px_rgba(181,26,43,0.28)]"
                      : "bg-[#0B0B0C]/90 border-white/[0.07] hover:border-white/25"
                  }`}
                >
                  <div className="space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="font-mono font-bold text-[#FFA586]">
                        {sf.brandName}
                      </span>
                      <span
                        dir="ltr"
                        className="rounded-full bg-[#10B981]/15 border border-[#10B981]/35 px-2 py-0.5 text-[10px] font-mono text-[#10B981] tabular-nums"
                      >
                        {feed.publishedCount} Published
                      </span>
                    </div>
                    <p
                      dir="ltr"
                      className="text-[10.5px] font-mono text-white/75 truncate"
                    >
                      {sf.domainOrSlug}
                    </p>
                    <p
                      dir="ltr"
                      className="text-[10px] font-mono text-white/60 tabular-nums"
                    >
                      WH: {sf.defaultWarehouseCode} • Buf: {sf.storefrontSafetyBufferQty}
                    </p>
                  </div>

                  <div className="pt-2 border-t border-white/[0.06] flex items-center justify-between text-[10px] font-mono tabular-nums">
                    <span className="text-[#10B981]">
                      WebQty: {topProd?.storefrontSellableQty ?? 0} pcs
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setStorefronts((prev) =>
                          prev.map((item) =>
                            item.id === sf.id
                              ? {
                                  ...item,
                                  storefrontSafetyBufferQty:
                                    (item.storefrontSafetyBufferQty + 2) % 8,
                                }
                              : item
                          )
                        );
                      }}
                      className="text-[#FFA586] hover:underline font-sans cursor-pointer"
                    >
                      تعديل Buffer
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* MODULE B: HOURLY BRAND PDF CATALOG ENGINE + SAFE OLD-PDF DELETION    */}
      {/* ==================================================================== */}
      {pdfEngineOpen && (
        <div className="rounded-2xl bg-[#121418]/80 backdrop-blur-md border border-white/[0.07] p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-semibold text-white flex items-center gap-2">
                <FileText className="h-4 w-4 text-[#10B981]" />
                <span>
                  محرك كتالوجات PDF الساعية للبراندات + الحذف التلقائي للنسخ القديمة (Hourly Brand PDF Engine)
                </span>
              </h2>
              <p className="text-xs text-white/65 mt-0.5">
                يُدرج فقط المنتجات المتوفرة حالياً للبيع (`sellable_qty = available_qty - reserved_qty &gt; 0`) ويستثني المخزون بالطريق (`in_transit_qty`)، ثم يحذف ملف PDF السابق (`SUPERSEDED_DELETED`) فقط بعد تفعيل النسخة الجديدة.
              </p>
            </div>

            <button
              type="button"
              onClick={() => handleRunHourlyPdfCycle()}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#10B981] hover:bg-emerald-500 px-3.5 py-2 text-xs font-semibold text-[#0B0B0C] cursor-pointer"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>توليد كتالوجات الساعة الآن + حذف القديمة</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7 gap-2.5 text-xs">
            {brandsMeta.map((b) => {
              const activePdf = pdfHistory.find(
                (p) => p.brandCode === b.code && p.status === "ACTIVE"
              );
              const deletedCount = pdfHistory.filter(
                (p) => p.brandCode === b.code && p.status === "SUPERSEDED_DELETED"
              ).length;
              return (
                <div
                  key={b.code}
                  className="rounded-xl bg-[#0B0B0C]/90 border border-white/[0.07] p-3 space-y-2 flex flex-col justify-between"
                >
                  <div className="space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="font-mono font-bold text-[#FFA586]">{b.name}</span>
                      <span
                        dir="ltr"
                        className="rounded-full bg-[#10B981]/15 border border-[#10B981]/35 px-2 py-0.5 text-[10px] font-mono text-[#10B981] tabular-nums"
                      >
                        {activePdf?.itemCount ?? 1} SKU
                      </span>
                    </div>
                    <p
                      dir="ltr"
                      className="text-[10.5px] font-mono text-white/75 truncate tabular-nums"
                    >
                      {b.latestPdfVersion}
                    </p>
                  </div>

                  <div className="pt-2 border-t border-white/[0.06] flex items-center justify-between text-[10px]">
                    <span className="inline-flex items-center gap-1 text-white/60">
                      <Trash2 className="h-3 w-3 text-[#EF4444]" />
                      <span dir="ltr" className="font-mono tabular-nums">
                        {deletedCount} محذوف
                      </span>
                    </span>
                    <button
                      type="button"
                      onClick={() => handleRunHourlyPdfCycle(b.code)}
                      className="text-[#10B981] hover:underline font-medium cursor-pointer"
                    >
                      تحديث PDF
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Bot-to-CS Live Sync & Old-PDF Deletion Audit Strip */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 text-xs">
            <div className="rounded-xl bg-[#0B0B0C]/85 border border-white/[0.07] p-3 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <Bot className="h-4 w-4 text-[#10B981] shrink-0" />
                <div className="min-w-0">
                  <p className="font-semibold text-white truncate">
                    مزامنة البوت وخدمة العملاء (Bot-to-CS Handoff Context)
                  </p>
                  <p dir="ltr" className="text-[11px] font-mono text-white/65 truncate">
                    {botHandoffSample.conversationId} • {botHandoffSample.brandName} • PDF:{" "}
                    {botHandoffSample.latestBrandPdfVersion} • In-Stock:{" "}
                    {botHandoffSample.itemsContext[0]?.sellableQty} pcs
                  </p>
                </div>
              </div>
              <span className="shrink-0 rounded-full bg-[#10B981]/15 border border-[#10B981]/35 px-2.5 py-0.5 text-[10px] font-mono font-semibold text-[#10B981]">
                LIVE SYNC ✓
              </span>
            </div>

            {lastDeletedPdfKeys.length > 0 && (
              <div className="rounded-xl bg-[#EF4444]/10 border border-[#EF4444]/30 p-3 flex items-center justify-between gap-2">
                <span className="text-white/80">
                  آخر ملفات PDF القديمة المحذوفة تلقائياً (`SUPERSEDED_DELETED`):
                </span>
                <span
                  dir="ltr"
                  className="font-mono font-semibold text-[#FFA586] text-[11px] truncate max-w-[260px]"
                >
                  {lastDeletedPdfKeys[0]} (+{Math.max(0, lastDeletedPdfKeys.length - 1)})
                </span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Filters & Retail/Wholesale Mode Switch */}
      <div className="rounded-2xl bg-[#121418]/75 backdrop-blur-md border border-white/[0.07] p-4 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={brandFilter}
            onChange={(e) => setBrandFilter(e.target.value)}
            className="rounded-xl bg-[#0B0B0C] border border-white/[0.1] px-3 py-2 text-white"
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
            className="rounded-xl bg-[#0B0B0C] border border-white/[0.1] px-3 py-2 text-white"
          >
            <option value="ALL">كل حالات المخزون</option>
            <option value="IN_STOCK">متوفر (&gt; 60)</option>
            <option value="LOW">مخزون منخفض (1–60)</option>
            <option value="OUT">نفذ (0)</option>
          </select>
        </div>

        <div className="flex items-center gap-1.5 rounded-xl bg-[#0B0B0C] border border-white/[0.1] p-1">
          <button
            type="button"
            onClick={() => setPricingView("RETAIL")}
            className={`rounded-lg px-3 py-1.5 font-semibold cursor-pointer ${
              pricingView === "RETAIL"
                ? "bg-[#10B981] text-[#0B0B0C]"
                : "text-slate-300"
            }`}
          >
            تقسيط (Prix Détail)
          </button>
          <button
            type="button"
            onClick={() => setPricingView("WHOLESALE")}
            className={`rounded-lg px-3 py-1.5 font-semibold cursor-pointer ${
              pricingView === "WHOLESALE"
                ? "bg-[#FFA586] text-[#0B0B0C]"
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
            const sellable = Math.max(0, avail - s.buckets.stockReserve);
            const stockBadge =
              sellable === 0
                ? {
                    label: "نفذ (0)",
                    cls: "bg-[#EF4444]/15 text-[#EF4444] border-[#EF4444]/35",
                  }
                : sellable <= 60
                ? {
                    label: `متاح للبيع: ${sellable} pcs`,
                    cls: "bg-[#F59E0B]/15 text-[#F59E0B] border-[#F59E0B]/35",
                  }
                : {
                    label: `متاح للبيع: ${sellable} pcs`,
                    cls: "bg-[#10B981]/15 text-[#10B981] border-[#10B981]/35",
                  };

            const isEditing = editingSkuCode === s.sku;

            return (
              <div
                key={s.sku}
                className="group rounded-2xl bg-[#121418]/80 backdrop-blur-md border border-white/[0.07] hover:border-[#B51A2B]/40 p-5 flex flex-col justify-between gap-4 transition-all duration-200"
              >
                {/* Reference Photo + Header */}
                <div className="flex items-start gap-4">
                  <div
                    className="h-20 w-20 rounded-2xl border border-white/15 flex flex-col items-center justify-center font-mono text-xs font-bold shrink-0 shadow-inner"
                    style={{
                      backgroundColor: s.thumbnailBg,
                      color: s.thumbnailAccent,
                    }}
                  >
                    <span>{s.brand.slice(0, 3)}</span>
                    <span className="text-[10px] opacity-85 mt-0.5">{s.variantSpec.slice(0, 5)}</span>
                    <span className="mt-1 rounded bg-black/40 px-1.5 py-0.2 text-[9px]">WebP</span>
                  </div>
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="flex flex-wrap items-center justify-between gap-1.5">
                      <div className="flex items-center gap-1.5">
                        <span className="rounded-full bg-[#690C25]/80 border border-[#B51A2B]/50 px-2.5 py-0.5 text-[10px] font-mono font-semibold text-[#FFA586]">
                          {s.brand}
                        </span>
                        {sellable > 0 && (
                          <span className="rounded-full bg-[#10B981]/10 border border-[#10B981]/30 px-2 py-0.5 text-[10px] font-medium text-[#10B981]">
                            PDF نشط ✓
                          </span>
                        )}
                      </div>
                      <span
                        dir="ltr"
                        className={`rounded-full border px-2.5 py-0.5 text-[10.5px] font-mono font-semibold tabular-nums ${stockBadge.cls}`}
                      >
                        {stockBadge.label}
                      </span>
                    </div>
                    <h3 className="text-base font-semibold text-white truncate">
                      {s.titleAr}
                    </h3>
                    <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                      <span
                        dir="ltr"
                        className="rounded-md bg-white/[0.06] border border-white/[0.08] px-2 py-0.5 font-mono font-semibold text-white tabular-nums"
                      >
                        {s.sku}
                      </span>
                      <span
                        dir="ltr"
                        className="font-mono text-[#FFA586] tabular-nums"
                      >
                        {s.variantSpec}
                      </span>
                      <span className="text-white/55 truncate">• {s.category}</span>
                    </div>
                  </div>
                </div>

                {/* Pricing & Live Margin Preview */}
                <div className="rounded-xl bg-[#0B0B0C]/90 border border-white/[0.07] p-3 space-y-2 text-xs font-mono tabular-nums">
                  <div className="flex items-center justify-between">
                    <span className="font-sans text-white/70">
                      {pricingView === "RETAIL"
                        ? "ثمن البيع بالتقسيط"
                        : `ثمن الجملة (${s.wholesaleMinQty}+ قطع)`}
                    </span>
                    <span dir="ltr" className="text-base font-bold text-white">
                      {pricingView === "RETAIL"
                        ? `${s.retailPriceMad} MAD`
                        : `${s.wholesalePriceMad} MAD`}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-sans text-white/70">
                      تكلفة الوصول (Landed Cost)
                    </span>
                    <span dir="ltr" className="text-slate-300">
                      {s.unitLandedCostMad} MAD
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-sans text-white/70">
                      محجوز (Reserved) / في الغايب
                    </span>
                    <span dir="ltr" className="text-[#F59E0B]">
                      {s.buckets.stockReserve} rsv • {s.buckets.stockFiAlGhayeb} transit
                    </span>
                  </div>
                  <div className="pt-2 border-t border-white/[0.07] flex items-center justify-between">
                    <span className="font-sans font-semibold text-white">
                      صافي الهامش الحي
                    </span>
                    <span
                      dir="ltr"
                      className={`font-bold ${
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
                  <div className="rounded-xl bg-[#EF4444]/15 border border-[#EF4444]/40 px-3 py-2 text-[11px] font-medium text-[#EF4444] flex items-center gap-1.5">
                    <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                    <span>{margin.riskReasonAr}</span>
                  </div>
                )}

                {isEditing && (
                  <div className="rounded-xl bg-[#0B0B0C] border border-[#B51A2B]/50 p-3 space-y-2 text-[11px]">
                    <div className="grid grid-cols-3 gap-2">
                      <div>
                        <label className="block text-white/70 mb-0.5">تقسيط MAD</label>
                        <input
                          type="number"
                          value={s.retailPriceMad}
                          onChange={(e) =>
                            updateSkuField(s.sku, "retailPriceMad", Number(e.target.value))
                          }
                          dir="ltr"
                          className="w-full rounded-lg bg-[#121418] border border-white/[0.1] px-2 py-1 font-mono text-white tabular-nums"
                        />
                      </div>
                      <div>
                        <label className="block text-white/70 mb-0.5">جملة MAD</label>
                        <input
                          type="number"
                          value={s.wholesalePriceMad}
                          onChange={(e) =>
                            updateSkuField(
                              s.sku,
                              "wholesalePriceMad",
                              Number(e.target.value)
                            )
                          }
                          dir="ltr"
                          className="w-full rounded-lg bg-[#121418] border border-white/[0.1] px-2 py-1 font-mono text-white tabular-nums"
                        />
                      </div>
                      <div>
                        <label className="block text-white/70 mb-0.5">إعلان MAD</label>
                        <input
                          type="number"
                          value={s.estimatedAdSpendMad}
                          onChange={(e) =>
                            updateSkuField(
                              s.sku,
                              "estimatedAdSpendMad",
                              Number(e.target.value)
                            )
                          }
                          dir="ltr"
                          className="w-full rounded-lg bg-[#121418] border border-white/[0.1] px-2 py-1 font-mono text-white tabular-nums"
                        />
                      </div>
                    </div>
                  </div>
                )}

                <div className="flex items-center justify-between gap-2 text-[11px] text-white/70">
                  <button
                    type="button"
                    onClick={() => {
                      setActiveLabelSku(s.sku);
                      if (typeof window !== "undefined") window.print();
                    }}
                    className="inline-flex items-center gap-1 rounded-lg bg-[#0B0B0C] border border-white/[0.1] hover:border-[#10B981] px-2.5 py-1 font-medium text-[#10B981] cursor-pointer"
                  >
                    <QrCode className="h-3 w-3" />
                    <span>طباعة باركود / QR</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingSkuCode(isEditing ? null : s.sku)}
                    className="inline-flex items-center gap-1 rounded-lg bg-[#0B0B0C] border border-white/[0.1] hover:border-[#FFA586] px-2.5 py-1 font-medium text-[#FFA586] shrink-0 cursor-pointer"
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
        <div className="rounded-2xl bg-[#121418]/80 border border-white/[0.07] overflow-x-auto">
          <table className="w-full text-xs text-start border-collapse">
            <thead>
              <tr className="border-b border-white/[0.07] text-white/70 font-mono">
                <th className="py-3 px-3 text-start">المنتج / SKU / Code 128</th>
                <th className="py-3 px-3 text-start">البراند / الحاوية</th>
                <th className="py-3 px-3 text-end">Sellable (Available - Reserved)</th>
                <th className="py-3 px-3 text-end">Landed Cost</th>
                <th className="py-3 px-3 text-end">تقسيط / جملة</th>
                <th className="py-3 px-3 text-end">صافي الهامش</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06] font-mono tabular-nums">
              {visibleSkus.map((s) => {
                const margin = computeSkuMarginAnalysis(s);
                const sellable = Math.max(
                  0,
                  s.buckets.stockDisponible - s.buckets.stockReserve
                );
                return (
                  <tr key={s.sku} className="hover:bg-white/[0.02]">
                    <td className="py-3 px-3 font-sans">
                      <p className="font-semibold text-white">{s.titleAr}</p>
                      <p dir="ltr" className="text-[10px] font-mono text-white/65">
                        {s.sku} • {s.variantSpec} • C128-{s.sku.replace(/-/g, "")}
                      </p>
                    </td>
                    <td className="py-3 px-3">
                      <span className="text-[#FFA586] font-semibold">{s.brand}</span>
                      <span className="block text-[10px] text-white/65">
                        {s.originContainerId}
                      </span>
                    </td>
                    <td
                      dir="ltr"
                      className="py-3 px-3 text-end font-bold text-[#10B981]"
                    >
                      {sellable} ({s.buckets.stockDisponible} - {s.buckets.stockReserve})
                    </td>
                    <td dir="ltr" className="py-3 px-3 text-end text-slate-300">
                      {s.unitLandedCostMad} MAD
                    </td>
                    <td dir="ltr" className="py-3 px-3 text-end text-white">
                      {s.retailPriceMad} / {s.wholesalePriceMad} MAD
                    </td>
                    <td
                      dir="ltr"
                      className={`py-3 px-3 text-end font-bold ${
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

      {/* ==================================================================== */}
      {/* DEDICATED @MEDIA PRINT SHEET (LABELS: BARCODE + QR + SKU + CATALOG)  */}
      {/* ==================================================================== */}
      <div className="hidden print:block bg-white text-[#0B0B0C] p-4 space-y-4">
        <div className="flex items-center justify-between border-b-2 border-[#0B0B0C] pb-3">
          <div>
            <h2 className="text-lg font-bold text-[#0B0B0C]">
              كتالوج المنتجات وملصقات الباركود والـ QR — MLAHFNA HOLDING OS
            </h2>
            <p className="text-xs text-slate-600">
              {brandFilter === "ALL" ? "جميع البراندات (7 Brands)" : `براند: ${brandFilter}`} •{" "}
              {activeLabelSku ? `ملصق محدد: ${activeLabelSku}` : `${visibleSkus.length} منتجات`}
            </p>
          </div>
          <div dir="ltr" className="text-end font-mono text-xs tabular-nums">
            <p className="font-bold">CODE 128 + QR ECC-H</p>
            <p className="text-slate-600">dash.mlahfna.com</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          {(activeLabelSku
            ? visibleSkus.filter((s) => s.sku === activeLabelSku)
            : visibleSkus
          ).map((s) => {
            const sellable = Math.max(
              0,
              s.buckets.stockDisponible - s.buckets.stockReserve
            );
            return (
              <div
                key={`print-${s.sku}`}
                className="print-label-card rounded-xl border-2 border-[#0B0B0C] p-3.5 flex items-center justify-between gap-3 bg-white text-[#0B0B0C]"
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="rounded bg-[#0B0B0C] text-white px-2 py-0.5 text-[10px] font-mono font-bold">
                      {s.brand}
                    </span>
                    <span className="text-[11px] font-medium text-slate-700">
                      {s.category}
                    </span>
                  </div>
                  <p className="text-sm font-bold text-[#0B0B0C] truncate">
                    {s.titleAr}
                  </p>
                  <p dir="ltr" className="font-mono text-xs font-bold text-[#690C25] tabular-nums">
                    SKU: {s.sku} • {s.variantSpec}
                  </p>
                  <p dir="ltr" className="font-mono text-[10.5px] text-slate-700 tabular-nums">
                    BARCODE: C128-{s.sku.replace(/-/g, "")}
                  </p>
                  <p dir="ltr" className="font-mono text-xs font-bold text-[#0B0B0C] tabular-nums">
                    Retail: {s.retailPriceMad} MAD | Gros: {s.wholesalePriceMad} MAD (Stock: {sellable})
                  </p>
                </div>
                <div className="flex flex-col items-center gap-1 shrink-0">
                  <QrCode className="h-14 w-14 text-[#0B0B0C]" />
                  <span dir="ltr" className="font-mono text-[9px] font-bold tabular-nums">
                    {s.sku}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
