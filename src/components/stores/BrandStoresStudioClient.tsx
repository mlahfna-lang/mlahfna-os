"use client";

import React, { useMemo, useState } from "react";
import {
  Globe,
  Palette,
  Code2,
  ShoppingBag,
  CheckCircle2,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  FileText,
  QrCode,
  Plus,
} from "lucide-react";
import {
  buildStorefrontWhatsAppSocialHandoff,
  getBrandStorefrontFeed,
  ingestBrandStorefrontOrder,
  INITIAL_BRAND_CATALOG_METADATA,
  INITIAL_BRAND_STOREFRONTS,
  INITIAL_STOCK_BALANCES,
  INITIAL_STOREFRONT_CODE_SNIPPETS,
  INITIAL_STOREFRONT_STUDIO_STATES,
  publishOrRollbackBrandStorefrontTheme,
  type BrandShortCode,
  type BrandStorefrontConfig,
  type BrandStorefrontStudioState,
  type StorefrontCodeSnippetRecord,
  type StorefrontRevisionRecord,
} from "@/features/inventory-catalog/master-wms-catalog-engine";
import { CompactProductSticker } from "@/components/shared/CompactProductSticker";

type StudioTab = "LIVE_FEED_COD" | "THEME_STUDIO" | "CODE_KILLSWITCH";

export function BrandStoresStudioClient() {
  const [selectedBrandCode, setSelectedBrandCode] = useState<BrandShortCode>("MLH");
  const [activeTab, setActiveTab] = useState<StudioTab>("LIVE_FEED_COD");

  const [storefronts, setStorefronts] = useState<BrandStorefrontConfig[]>(
    INITIAL_BRAND_STOREFRONTS
  );
  const [studioStates, setStudioStates] = useState<BrandStorefrontStudioState[]>(
    INITIAL_STOREFRONT_STUDIO_STATES
  );
  const [snippets, setSnippets] = useState<StorefrontCodeSnippetRecord[]>(
    INITIAL_STOREFRONT_CODE_SNIPPETS
  );
  const [revisions, setRevisions] = useState<StorefrontRevisionRecord[]>([]);
  const [toast, setToast] = useState<string | null>(null);

  // New Code Snippet form
  const [newSnippetName, setNewSnippetName] = useState("TikTok Pixel Event Hook");
  const [newSnippetSlot, setNewSnippetSlot] = useState<
    "CUSTOM_CSS" | "CUSTOM_HTML_BLOCK" | "HEAD_SCRIPT" | "BODY_FOOTER_SCRIPT"
  >("HEAD_SCRIPT");
  const [newSnippetCode, setNewSnippetCode] = useState(
    "/* Scoped Storefront Snippet — Isolated from Admin Dashboard Shell */"
  );

  const activeStudio = useMemo(
    () =>
      studioStates.find((s) => s.brandCode === selectedBrandCode) ??
      studioStates[0],
    [studioStates, selectedBrandCode]
  );

  const activeFeed = useMemo(
    () =>
      getBrandStorefrontFeed({
        brandCode: selectedBrandCode,
        storefronts,
        balances: INITIAL_STOCK_BALANCES,
        brandsMeta: INITIAL_BRAND_CATALOG_METADATA,
      }),
    [selectedBrandCode, storefronts]
  );

  const brandSnippets = useMemo(
    () => snippets.filter((s) => s.brandCode === selectedBrandCode),
    [snippets, selectedBrandCode]
  );

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 5000);
  };

  const handleThemeAction = (action: "SAVE_DRAFT" | "PUBLISH" | "ROLLBACK") => {
    const res = publishOrRollbackBrandStorefrontTheme({
      studioState: activeStudio,
      action,
      revisions,
      actorId: "SUPER_ADMIN",
    });
    setStudioStates((prev) =>
      prev.map((s) =>
        s.brandCode === activeStudio.brandCode ? res.updatedState : s
      )
    );
    setRevisions(res.updatedRevisions);
    showToast(res.messageAr);
  };

  const handleSimulateStorefrontOrder = (sku: string) => {
    const ingested = ingestBrandStorefrontOrder({
      brandCode: selectedBrandCode,
      sku,
      qty: 2,
      orderTier: "RETAIL",
      customerName: "Salma Benkirane",
      customerPhone: "0661445566",
      city: "Casablanca",
      exactAddress: "Quartier Maarif, Rue Jura 14",
      preferredDeliveryDate: "2026-11-25",
      preferredTimeSlot: "14:00 - 17:00",
      existingActiveOrders: [{ customerPhone: "0661445566", sku }],
      storefronts,
      balances: INITIAL_STOCK_BALANCES,
      reservations: [],
    });

    if (ingested.success) {
      showToast(
        `✅ تم استقبال طلبية متجر (${activeFeed.storefront.domainOrSlug}) رقم ${ingested.orderNumber} (${sku} × 2 = ${ingested.totalCodMad} MAD) في المستودع (${ingested.warehouseId}) • فحص COD: ${ingested.codRiskFlag}.`
      );
    } else {
      showToast(`⚠️ ${ingested.errorAr}`);
    }
  };

  return (
    <div className="min-h-screen w-full bg-[#0B0B0C] text-white font-sans leading-relaxed p-4 sm:p-6 space-y-5">
      {/* Executive Header */}
      <div className="rounded-2xl bg-[#121418]/80 backdrop-blur-md border border-white/[0.07] p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="h-11 w-11 rounded-2xl bg-gradient-to-br from-[#690C25] to-[#B51A2B] border border-[#FFA586]/30 flex items-center justify-center text-[#FFA586]">
            <Globe className="h-5 w-5" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl font-semibold text-white">المتاجر</h1>
              <span
                dir="ltr"
                className="rounded-full bg-[#10B981]/15 border border-[#10B981]/35 px-2.5 py-0.5 text-[11px] font-mono font-semibold text-[#10B981] tabular-nums"
              >
                7 BRAND STOREFRONTS • THEME &amp; CODE STUDIO
              </span>
            </div>
            <p className="text-xs text-white/65 mt-0.5">
              إدارة مستقلة لمتاجر البراندات السبعة • ربط مباشر بمستودع كل براند (`default_warehouse_id`) • استوديو التصميم وأكواد التتبع المعزولة مع زر إيقاف فوري (`Kill-Switch`)
            </p>
          </div>
        </div>

        {/* Studio Mode Tabs */}
        <div className="flex flex-wrap items-center gap-2">
          {[
            {
              id: "LIVE_FEED_COD",
              label: "المنتجات المنشورة وطلبات المتجر",
              icon: ShoppingBag,
            },
            {
              id: "THEME_STUDIO",
              label: "استوديو التصميم (Draft / Publish / Rollback)",
              icon: Palette,
            },
            {
              id: "CODE_KILLSWITCH",
              label: "الأكواد المخصصة و Kill-Switch",
              icon: Code2,
            },
          ].map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id as StudioTab)}
                className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-medium transition-all cursor-pointer ${
                  activeTab === t.id
                    ? "bg-gradient-to-l from-[#B51A2B] to-[#690C25] border-[#B51A2B] text-white"
                    : "bg-[#0B0B0C] border-white/[0.08] text-white/75 hover:text-white"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {toast && (
        <div className="rounded-xl bg-[#10B981]/15 border border-[#10B981]/40 px-4 py-2.5 text-xs font-medium text-[#10B981]">
          {toast}
        </div>
      )}

      {/* 7 Brand Storefront Selector Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7 gap-2.5 text-xs">
        {storefronts.map((sf) => {
          const feed = getBrandStorefrontFeed({
            brandCode: sf.brandCode,
            storefronts,
            balances: INITIAL_STOCK_BALANCES,
            brandsMeta: INITIAL_BRAND_CATALOG_METADATA,
          });
          const active = selectedBrandCode === sf.brandCode;
          return (
            <button
              key={sf.id}
              type="button"
              onClick={() => setSelectedBrandCode(sf.brandCode)}
              className={`rounded-xl border p-3 text-start space-y-1.5 transition-all cursor-pointer ${
                active
                  ? "bg-[#1A1D24]/95 border-[#B51A2B] shadow-[0_0_18px_rgba(181,26,43,0.28)]"
                  : "bg-[#121418]/80 border-white/[0.07] hover:border-white/25"
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-mono font-bold text-[#FFA586]">
                  {sf.brandName}
                </span>
                <span
                  dir="ltr"
                  className="rounded-full bg-[#10B981]/15 border border-[#10B981]/35 px-2 py-0.5 text-[10px] font-mono text-[#10B981] tabular-nums"
                >
                  {feed.publishedCount} SKU
                </span>
              </div>
              <p dir="ltr" className="text-[10.5px] font-mono text-white/75 truncate">
                {sf.domainOrSlug}
              </p>
              <p dir="ltr" className="text-[10px] font-mono text-white/55 tabular-nums">
                WH: {sf.defaultWarehouseCode} • Buffer: {sf.storefrontSafetyBufferQty}
              </p>
            </button>
          );
        })}
      </div>

      {/* TAB 1: LIVE STOREFRONT FEED, COMPACT STICKER & 6-FIELD COD INGESTION */}
      {activeTab === "LIVE_FEED_COD" && (
        <div className="space-y-4">
          <div className="rounded-2xl bg-[#121418]/80 backdrop-blur-md border border-white/[0.07] p-5 flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-sm font-semibold text-white">
                  متجر {activeFeed.storefront.brandName} ({activeFeed.storefront.domainOrSlug})
                </h2>
                <span
                  dir="ltr"
                  className="rounded-full bg-[#10B981]/15 border border-[#10B981]/35 px-2.5 py-0.5 text-[10px] font-mono text-[#10B981]"
                >
                  SSL ACTIVE • WH: {activeFeed.storefront.defaultWarehouseCode}
                </span>
              </div>
              <p className="text-white/65">
                كتالوج PDF الساعي المربوط:{" "}
                <span dir="ltr" className="font-mono text-[#FFA586]">
                  {activeFeed.latestPdfVersion}
                </span>{" "}
                • هامش الأمان (`storefront_safety_buffer_qty`):{" "}
                <span dir="ltr" className="font-mono font-bold text-white tabular-nums">
                  {activeFeed.storefront.storefrontSafetyBufferQty} pcs
                </span>
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  setStorefronts((prev) =>
                    prev.map((s) =>
                      s.brandCode === selectedBrandCode
                        ? {
                            ...s,
                            storefrontSafetyBufferQty:
                              (s.storefrontSafetyBufferQty + 2) % 10,
                          }
                        : s
                    )
                  )
                }
                className="rounded-xl bg-[#0B0B0C] border border-white/[0.1] px-3.5 py-2 text-xs font-medium text-[#FFA586] cursor-pointer"
              >
                تعديل هامش الأمان (Safety Buffer)
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {activeFeed.products.map((prod) => {
              const handoff = buildStorefrontWhatsAppSocialHandoff({
                brandCode: selectedBrandCode,
                sku: prod.sku,
                productName: prod.productName,
                dimensions: prod.dimensions,
                retailPriceMad: prod.retailPriceMad,
                storefrontSellableQty: prod.storefrontSellableQty,
                latestPdfVersion: activeFeed.latestPdfVersion,
              });

              return (
                <div
                  key={prod.sku}
                  className="rounded-2xl bg-[#121418]/80 backdrop-blur-md border border-white/[0.07] p-5 space-y-4 text-xs"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="space-y-1">
                      <span className="rounded-full bg-[#10B981]/15 border border-[#10B981]/35 px-2.5 py-0.5 text-[10px] font-medium text-[#10B981]">
                        اجتاز بوابة الجاهزية (Publish Ready ✓)
                      </span>
                      <h3 className="text-base font-semibold text-white pt-1">
                        {prod.productName}
                      </h3>
                      <p dir="ltr" className="font-mono text-white/70 tabular-nums">
                        {prod.sku} • {prod.dimensions}
                      </p>
                    </div>

                    <CompactProductSticker
                      sku={prod.sku}
                      barcodeValue={`C128-${prod.sku.replace(/-/g, "")}`}
                      qrPayload={handoff.qrHandoffPayload}
                      brand={activeFeed.storefront.brandName}
                      subtitle={prod.dimensions}
                      priceMad={prod.retailPriceMad}
                      size="sm"
                      showPrintButton
                    />
                  </div>

                  <div className="grid grid-cols-3 gap-2 rounded-xl bg-[#0B0B0C] border border-white/[0.07] p-3 font-mono tabular-nums">
                    <div>
                      <span className="block font-sans text-[11px] text-white/60">
                        متاح بالمتجر
                      </span>
                      <span className="text-sm font-bold text-[#10B981]">
                        {prod.storefrontSellableQty} pcs
                      </span>
                    </div>
                    <div>
                      <span className="block font-sans text-[11px] text-white/60">
                        ثمن التقسيط
                      </span>
                      <span className="text-sm font-bold text-white">
                        {prod.retailPriceMad} MAD
                      </span>
                    </div>
                    <div>
                      <span className="block font-sans text-[11px] text-white/60">
                        ثمن الجملة
                      </span>
                      <span className="text-sm font-bold text-[#FFA586]">
                        {prod.wholesalePriceMad} MAD
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleSimulateStorefrontOrder(prod.sku)}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-l from-[#B51A2B] to-[#690C25] px-4 py-2.5 font-semibold text-white cursor-pointer"
                    >
                      <Plus className="h-4 w-4" />
                      <span>استقبال طلبية 6 حقول (Express COD + Risk Guard)</span>
                    </button>
                    <a
                      href={handoff.whatsappDeepLink}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#10B981]/15 border border-[#10B981]/40 px-3.5 py-2.5 font-medium text-[#10B981]"
                    >
                      <QrCode className="h-4 w-4" />
                      <span>تحويل واتساب مع الـ SKU</span>
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 2: VISUAL THEME & SECTION STUDIO (DRAFT / PUBLISH / ROLLBACK) */}
      {activeTab === "THEME_STUDIO" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-7 rounded-2xl bg-[#121418]/80 border border-white/[0.07] p-5 space-y-4 text-xs">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-white flex items-center gap-2">
                <Palette className="h-4 w-4 text-[#FFA586]" />
                <span>
                  استوديو التصميم والأقسام — {activeStudio.brandName} (v
                  {activeStudio.themeVersion})
                </span>
              </h2>
              <span
                dir="ltr"
                className="rounded-full bg-[#10B981]/15 border border-[#10B981]/35 px-2.5 py-0.5 text-[10px] font-mono text-[#10B981]"
              >
                PUBLISHED v{activeStudio.themeVersion}
              </span>
            </div>

            <div>
              <label className="block text-white/70 mb-1">
                عنوان الواجهة الرئيسي (Hero Headline)
              </label>
              <input
                type="text"
                value={activeStudio.draftTheme.heroTitleAr}
                onChange={(e) => {
                  const val = e.target.value;
                  setStudioStates((prev) =>
                    prev.map((s) =>
                      s.brandCode === activeStudio.brandCode
                        ? {
                            ...s,
                            draftTheme: { ...s.draftTheme, heroTitleAr: val },
                          }
                        : s
                    )
                  );
                }}
                className="w-full rounded-xl bg-[#0B0B0C] border border-white/[0.1] px-3.5 py-2.5 text-white"
              />
            </div>

            <div className="space-y-2">
              <span className="block text-white/70">
                أقسام المتجر المفعلة (Storefront Sections)
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {activeStudio.draftTheme.sectionsOrder.map((sec) => (
                  <div
                    key={sec}
                    dir="ltr"
                    className="rounded-xl bg-[#0B0B0C] border border-white/[0.08] px-3 py-2 font-mono text-[11px] text-[#FFA586] flex items-center justify-between"
                  >
                    <span>{sec}</span>
                    <CheckCircle2 className="h-3.5 w-3.5 text-[#10B981]" />
                  </div>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-2">
              <button
                type="button"
                onClick={() => handleThemeAction("SAVE_DRAFT")}
                className="rounded-xl bg-[#0B0B0C] border border-white/[0.12] px-4 py-2 font-medium text-white cursor-pointer"
              >
                حفظ مسودة (Save Draft)
              </button>
              <button
                type="button"
                onClick={() => handleThemeAction("PUBLISH")}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#10B981] px-4 py-2 font-semibold text-[#0B0B0C] cursor-pointer"
              >
                <Sparkles className="h-4 w-4" />
                <span>نشر التحديث فوراً (Publish v{activeStudio.themeVersion + 1})</span>
              </button>
              <button
                type="button"
                onClick={() => handleThemeAction("ROLLBACK")}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#EF4444]/15 border border-[#EF4444]/40 px-4 py-2 font-medium text-[#EF4444] cursor-pointer"
              >
                <RotateCcw className="h-4 w-4" />
                <span>استرجاع النسخة السابقة (Rollback)</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-5 rounded-2xl bg-[#121418]/80 border border-white/[0.07] p-5 space-y-3 text-xs">
            <h3 className="text-sm font-semibold text-white flex items-center gap-2">
              <FileText className="h-4 w-4 text-[#10B981]" />
              <span>سجل نسخ التصميم والاسترجاع (`brand_storefront_revisions`)</span>
            </h3>
            {revisions.length === 0 ? (
              <p className="text-white/60">
                اضغط على «نشر التحديث فوراً» لحفظ لقطة استرجاع فورية (`Snapshot JSON`).
              </p>
            ) : (
              <div className="space-y-2 font-mono">
                {revisions.map((r) => (
                  <div
                    key={r.id}
                    className="rounded-xl bg-[#0B0B0C] border border-white/[0.08] p-3 flex items-center justify-between"
                  >
                    <span dir="ltr" className="text-[#FFA586] font-bold">
                      {r.brandCode} • {r.revisionType} v{r.version}
                    </span>
                    <span dir="ltr" className="text-[11px] text-white/60">
                      {r.createdAt.slice(0, 19).replace("T", " ")}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: SCOPED CUSTOM CODE & PIXEL MANAGER + INSTANT KILL-SWITCH */}
      {activeTab === "CODE_KILLSWITCH" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 text-xs">
          <div className="lg:col-span-7 rounded-2xl bg-[#121418]/80 border border-white/[0.07] p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm font-semibold text-white flex items-center gap-2">
                <Code2 className="h-4 w-4 text-[#FFA586]" />
                <span>
                  الأكواد وبيكسلات التتبع المعزولة — متجر {activeStudio.brandName}
                </span>
              </h2>
              <span className="inline-flex items-center gap-1 rounded-full bg-[#10B981]/15 border border-[#10B981]/35 px-2.5 py-0.5 text-[10px] font-mono text-[#10B981]">
                <ShieldAlert className="h-3 w-3" />
                Admin Shell Isolated ✓
              </span>
            </div>

            <div className="space-y-2.5">
              {brandSnippets.map((snip) => (
                <div
                  key={snip.id}
                  className="rounded-xl bg-[#0B0B0C] border border-white/[0.08] p-3.5 space-y-2"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="font-semibold text-white">{snip.name}</span>
                      <span
                        dir="ltr"
                        className="ml-2 rounded bg-white/10 px-2 py-0.5 text-[10px] font-mono text-[#FFA586]"
                      >
                        {snip.slot} • v{snip.version}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setSnippets((prev) =>
                          prev.map((item) =>
                            item.id === snip.id
                              ? { ...item, isEnabled: !item.isEnabled }
                              : item
                          )
                        );
                        showToast(
                          snip.isEnabled
                            ? `🛑 تم تفعيل Kill-Switch وإيقاف الكود (${snip.name}) فوراً.`
                            : `✅ تم إعادة تفعيل الكود (${snip.name}).`
                        );
                      }}
                      className={`rounded-full border px-3 py-1 text-[11px] font-semibold cursor-pointer ${
                        snip.isEnabled
                          ? "bg-[#10B981]/15 border-[#10B981]/40 text-[#10B981]"
                          : "bg-[#EF4444]/15 border-[#EF4444]/40 text-[#EF4444]"
                      }`}
                    >
                      {snip.isEnabled
                        ? "مفعل • إيقاف فوري (Kill-Switch)"
                        : "موقوف (Kill-Switch Active)"}
                    </button>
                  </div>
                  <pre
                    dir="ltr"
                    className="rounded-lg bg-[#121418] p-2.5 font-mono text-[11px] text-white/75 overflow-x-auto"
                  >
                    {snip.codeContent}
                  </pre>
                </div>
              ))}
            </div>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              const created: StorefrontCodeSnippetRecord = {
                id: `snip-${selectedBrandCode}-${Date.now()}`,
                brandCode: selectedBrandCode,
                slot: newSnippetSlot,
                name: newSnippetName,
                codeContent: newSnippetCode,
                isEnabled: true,
                environment: "PUBLISHED",
                version: 1,
                updatedBy: "SUPER_ADMIN",
                updatedAt: new Date().toISOString(),
              };
              setSnippets((prev) => [created, ...prev]);
              showToast(
                `✅ تمت إضافة الكود المعزول (${created.name}) لمتجر ${activeStudio.brandName} فقط.`
              );
            }}
            className="lg:col-span-5 rounded-2xl bg-[#121418]/80 border border-white/[0.07] p-5 space-y-3"
          >
            <h3 className="text-sm font-semibold text-white">
              + إضافة كود CSS / HTML / Pixel معزول للمتجر
            </h3>
            <div>
              <label className="block text-white/70 mb-1">اسم الكود / البيكسل</label>
              <input
                type="text"
                value={newSnippetName}
                onChange={(e) => setNewSnippetName(e.target.value)}
                className="w-full rounded-xl bg-[#0B0B0C] border border-white/[0.1] px-3 py-2 text-white"
              />
            </div>
            <div>
              <label className="block text-white/70 mb-1">موضع الحقن (Slot)</label>
              <select
                value={newSnippetSlot}
                onChange={(e) =>
                  setNewSnippetSlot(
                    e.target.value as
                      | "CUSTOM_CSS"
                      | "CUSTOM_HTML_BLOCK"
                      | "HEAD_SCRIPT"
                      | "BODY_FOOTER_SCRIPT"
                  )
                }
                className="w-full rounded-xl bg-[#0B0B0C] border border-white/[0.1] px-3 py-2 font-mono text-white"
              >
                <option value="HEAD_SCRIPT">HEAD_SCRIPT (Meta / TikTok Pixel)</option>
                <option value="CUSTOM_CSS">CUSTOM_CSS (Scoped Storefront CSS)</option>
                <option value="CUSTOM_HTML_BLOCK">CUSTOM_HTML_BLOCK (Promo Banner)</option>
                <option value="BODY_FOOTER_SCRIPT">BODY_FOOTER_SCRIPT</option>
              </select>
            </div>
            <div>
              <label className="block text-white/70 mb-1">محتوى الكود</label>
              <textarea
                rows={3}
                dir="ltr"
                value={newSnippetCode}
                onChange={(e) => setNewSnippetCode(e.target.value)}
                className="w-full rounded-xl bg-[#0B0B0C] border border-white/[0.1] p-3 font-mono text-white"
              />
            </div>
            <button
              type="submit"
              className="w-full rounded-xl bg-gradient-to-l from-[#B51A2B] to-[#690C25] px-4 py-2.5 font-semibold text-white cursor-pointer"
            >
              حفظ وتفعيل في متجر البراند فقط
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
