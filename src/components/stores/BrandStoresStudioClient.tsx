"use client";

import React, { useMemo, useState, useRef, useEffect, useCallback } from "react";
import {
  Globe,
  Palette,
  Code2,
  ShoppingBag,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  FileText,
  QrCode,
  Plus,
  Monitor,
  Smartphone,
  MoveUp,
  MoveDown,
  Trash2,
  ExternalLink,
  Layers,
  Check,
  AlertTriangle,
  Sliders,
  GripVertical,
} from "lucide-react";
import {
  buildStorefrontWhatsAppSocialHandoff,
  getBrandStorefrontFeed,
  ingestBrandStorefrontOrder,
  INITIAL_BRAND_CATALOG_METADATA,
  INITIAL_BRAND_STOREFRONTS,
  INITIAL_STOCK_BALANCES,
  type BrandShortCode,
  type BrandStorefrontConfig,
  type StorefrontRevisionRecord,
} from "@/features/inventory-catalog/master-wms-catalog-engine";
import { CompactProductSticker } from "@/components/shared/CompactProductSticker";
import {
  getDefaultStorefrontData,
  validatePixelOrScript,
  BRAND_CODE_TO_SLUG,
} from "@/lib/stores/storefront-defaults";
import type {
  StorefrontPageData,
  StorefrontBlock,
  BlockType,
  PixelPlatform,
  PixelConfigRecord,
  HeroBannerConfig,
  FabricSpecConfig,
  ProductGridConfig,
} from "@/types/storefront-builder";

type StudioTab = "BUILDER" | "LIVE_FEED_COD" | "CODE_KILLSWITCH" | "THEME_STUDIO";
type DevicePreviewMode = "DESKTOP" | "MOBILE";

let blockCounter = 100;
function createUniqueBlockId(type: BlockType): string {
  blockCounter += 1;
  return `block-${type.toLowerCase()}-${blockCounter}`;
}

let revCounter = 100;
function createUniqueRevId(brandCode: string): string {
  revCounter += 1;
  return `rev-${brandCode}-${revCounter}`;
}

let pixCounter = 100;
function createUniquePixelId(): string {
  pixCounter += 1;
  return `pix-${pixCounter}`;
}

export function BrandStoresStudioClient() {
  const [selectedBrandCode, setSelectedBrandCode] = useState<BrandShortCode>("MLH");
  const [activeTab, setActiveTab] = useState<StudioTab>("BUILDER");
  const [previewDevice, setPreviewDevice] = useState<DevicePreviewMode>("DESKTOP");

  const [storefronts] = useState<BrandStorefrontConfig[]>(
    INITIAL_BRAND_STOREFRONTS
  );
  const [revisions, setRevisions] = useState<StorefrontRevisionRecord[]>([]);
  const [toast, setToast] = useState<string | null>(null);

  // Storefront Builder State per brand
  const [brandPages, setBrandPages] = useState<Record<string, StorefrontPageData>>(() => {
    const initial: Record<string, StorefrontPageData> = {};
    for (const code of ["MLH", "MQM", "DOU", "LRM", "SBR", "ARZ", "CRV"]) {
      const slug = BRAND_CODE_TO_SLUG[code] || "mlahfna";
      initial[code] = getDefaultStorefrontData(slug);
    }
    return initial;
  });

  const [selectedBlockId, setSelectedBlockId] = useState<string | null>("block-hero");
  const [draggedBlockIndex, setDraggedBlockIndex] = useState<number | null>(null);
  const iframeRef = useRef<HTMLIFrameElement | null>(null);

  // New Code Snippet form
  const [newPlatform, setNewPlatform] = useState<PixelPlatform>("META_PIXEL");
  const [newPixelName, setNewPixelName] = useState("Meta Pixel Tracking");
  const [newPixelId, setNewPixelId] = useState("123456789012345");
  const [newPixelCode, setNewPixelCode] = useState("fbq('track', 'PageView');");
  const [newPixelSlot, setNewPixelSlot] = useState<"HEAD" | "BODY_START" | "BODY_END">("HEAD");

  const brandSlug = BRAND_CODE_TO_SLUG[selectedBrandCode] || "mlahfna";
  const activePageData = brandPages[selectedBrandCode] ?? getDefaultStorefrontData(brandSlug);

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

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 5000);
  };

  // Broadcast postMessage to Live Preview Iframe
  const broadcastPreviewUpdate = useCallback((data: StorefrontPageData) => {
    if (iframeRef.current && iframeRef.current.contentWindow) {
      iframeRef.current.contentWindow.postMessage(
        {
          type: "STOREFRONT_PREVIEW_UPDATE",
          payload: data,
        },
        "*"
      );
    }
  }, []);

  // Sync to iframe on page data change
  useEffect(() => {
    broadcastPreviewUpdate(activePageData);
  }, [activePageData, broadcastPreviewUpdate]);

  // Update Page Data Helper
  const updateActivePageData = (updater: (prev: StorefrontPageData) => StorefrontPageData) => {
    setBrandPages((prev) => {
      const current = prev[selectedBrandCode] ?? getDefaultStorefrontData(brandSlug);
      const updated = updater(current);
      return {
        ...prev,
        [selectedBrandCode]: updated,
      };
    });
  };

  // Block Manipulation Handlers
  const handleMoveBlock = (index: number, direction: "up" | "down") => {
    const targetIndex = direction === "up" ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= activePageData.blocks.length) return;

    updateActivePageData((prev) => {
      const nextBlocks = [...prev.blocks];
      const temp = nextBlocks[index];
      nextBlocks[index] = nextBlocks[targetIndex];
      nextBlocks[targetIndex] = temp;
      const reordered = nextBlocks.map((b, idx) => ({ ...b, order: idx + 1 }));
      return { ...prev, blocks: reordered };
    });
  };

  const handleDropBlock = (targetIndex: number) => {
    if (draggedBlockIndex === null || draggedBlockIndex === targetIndex) {
      setDraggedBlockIndex(null);
      return;
    }
    updateActivePageData((prev) => {
      const nextBlocks = [...prev.blocks];
      const [moved] = nextBlocks.splice(draggedBlockIndex, 1);
      nextBlocks.splice(targetIndex, 0, moved);
      const reordered = nextBlocks.map((b, idx) => ({ ...b, order: idx + 1 }));
      return { ...prev, blocks: reordered };
    });
    setDraggedBlockIndex(null);
  };

  const handleToggleBlockEnabled = (blockId: string) => {
    updateActivePageData((prev) => ({
      ...prev,
      blocks: prev.blocks.map((b) =>
        b.id === blockId ? { ...b, isEnabled: !b.isEnabled } : b
      ),
    }));
  };

  const handleDeleteBlock = (blockId: string) => {
    updateActivePageData((prev) => ({
      ...prev,
      blocks: prev.blocks.filter((b) => b.id !== blockId),
    }));
    if (selectedBlockId === blockId) setSelectedBlockId(null);
  };

  const handleAddBlock = (type: BlockType) => {
    const id = createUniqueBlockId(type);
    let defaultConfig: Record<string, unknown> = {};

    if (type === "HERO_BANNER") {
      defaultConfig = {
        headlineAr: `تشكيلة ${activePageData.brandNameAr} الفاخرة`,
        subheadlineAr: "المقاس الصحراوي الأصيل 4.50م × 1.50م مع الدفع عند الاستلام",
        ctaTextAr: "اكتشفي المجموعة",
        badgeTextAr: "توصيل سريع للمنزل 🚚",
        bgImageUrl: "https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=1800&q=80",
        overlayOpacity: 70,
        alignment: "center",
      };
    } else if (type === "FABRIC_SPEC") {
      defaultConfig = {
        titleAr: "مواصفات الملحفة المعتمدة",
        subtitleAr: "أصالة النسيج الصحراوي 4.50م × 1.50م",
        dimensionsText: "4.50m × 1.50m",
        fabricCompositionAr: "100% قطن طبيعي فائق النعومة",
        weavingDensityAr: "120 خيط/سم² كثافة مزدوجة",
        breathabilityRating: 5,
        washCareInstructionsAr: "غسيل يدوي أو آلي بماء بارد (30°C)",
        originBadgeAr: "العيون الساقية الحمراء",
        authenticitySealTextAr: "ختم الجودة المعتمد • MLAHFNA CERTIFIED",
      };
    } else if (type === "PRODUCT_GRID") {
      defaultConfig = {
        sectionTitleAr: "كتالوج المنتجات المنشورة",
        sectionSubtitleAr: "متوفر للطلب الفردي وبالجملة (ابتداءً من 10 قطع)",
        columns: 3,
        showDimensionsBadge: true,
        showWholesaleTier: true,
        limitItems: 6,
      };
    } else if (type === "BUNDLE_BUILDER") {
      defaultConfig = {
        sectionTitleAr: "عروض باقات التوفير",
        sectionSubtitleAr: "اشتري أكثر ووفري حتى 15% مع شحن مجاني",
        baseUnitPriceMad: 75,
        tiers: [
          { id: "t1", itemCount: 1, discountPercentage: 0, badgeAr: "حبة واحدة", freeShipping: false },
          { id: "t2", itemCount: 2, discountPercentage: 10, badgeAr: "خصم 10%", freeShipping: false },
          { id: "t3", itemCount: 3, discountPercentage: 15, badgeAr: "خصم 15% + شحن مجاني", freeShipping: true },
        ],
      };
    } else if (type === "VIDEO_REEL") {
      defaultConfig = {
        sectionTitleAr: "فيديوهات حية للمنتجات",
        sectionSubtitleAr: "شوفي الملحفة على الواقع قبل تأكيد طلبك",
        reels: [],
      };
    } else if (type === "PHOTO_REVIEWS") {
      defaultConfig = {
        sectionTitleAr: "تقييمات زبوناتنا بالصور",
        sectionSubtitleAr: "تجارب حقيقية من مختلف مدن المغرب",
        reviews: [],
      };
    } else if (type === "FAQ") {
      defaultConfig = {
        sectionTitleAr: "الأسئلة المتكررة",
        sectionSubtitleAr: "إجابات مباشرة حول الشحن والدفع عند الاستلام",
        faqs: [],
      };
    }

    const newBlock: StorefrontBlock = {
      id,
      type,
      order: activePageData.blocks.length + 1,
      isEnabled: true,
      config: defaultConfig,
    };

    updateActivePageData((prev) => ({
      ...prev,
      blocks: [...prev.blocks, newBlock],
    }));
    setSelectedBlockId(id);
    showToast(`✅ تمت إضافة قسم جديد (${type}) إلى المتجر.`);
  };

  // Publish / Save Handlers
  const handleSaveDraft = () => {
    showToast(`💾 تم حفظ مسودة متجر ${activePageData.brandNameAr} بنجاح.`);
  };

  const handlePublishStorefront = () => {
    const updatedVersion = activePageData.version + 1;
    updateActivePageData((prev) => ({
      ...prev,
      version: updatedVersion,
      publishedAt: new Date().toISOString(),
    }));

    // Record revision
    const rev: StorefrontRevisionRecord = {
      id: createUniqueRevId(selectedBrandCode),
      brandCode: selectedBrandCode,
      revisionType: "THEME",
      version: updatedVersion,
      snapshotJson: activePageData as unknown as Record<string, unknown>,
      createdBy: "SUPER_ADMIN",
      createdAt: new Date().toISOString(),
    };
    setRevisions((prev) => [rev, ...prev]);

    showToast(`🚀 تم نشر متجر ${activePageData.brandNameAr} بنجاح (الإصدار v${updatedVersion}).`);
  };

  // Pixel Management Handlers
  const handleTogglePixel = (pixelId: string) => {
    updateActivePageData((prev) => ({
      ...prev,
      pixels: prev.pixels.map((p) =>
        p.id === pixelId ? { ...p, isEnabled: !p.isEnabled } : p
      ),
    }));
    const pix = activePageData.pixels.find((p) => p.id === pixelId);
    showToast(
      pix?.isEnabled
        ? `🛑 تم إيقاف كود التتبع (${pix.name}) فوراً (Kill-Switch Active).`
        : `✅ تم تفعيل كود التتبع (${pix?.name}).`
    );
  };

  const handleToggleGlobalKillSwitch = () => {
    const nextState = !activePageData.globalKillSwitchActive;
    updateActivePageData((prev) => ({
      ...prev,
      globalKillSwitchActive: nextState,
    }));
    showToast(
      nextState
        ? `🚨 تم تفعيل الإيقاف الشامل الفوري (Global Kill-Switch): تم تعطيل جميع البيكسلات والأكواد لمتجر ${activePageData.brandNameAr}.`
        : `✅ تم إلغاء الإيقاف الشامل: استئناف عمل الأكواد المصرح بها.`
    );
  };

  const handleAddPixel = (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validatePixelOrScript(newPlatform, newPixelId, newPixelCode);

    const newRecord: PixelConfigRecord = {
      id: createUniquePixelId(),
      platform: newPlatform,
      name: newPixelName,
      pixelId: newPixelId,
      scriptCode: newPixelCode,
      isEnabled: validation.isValid,
      isValid: validation.isValid,
      validationError: validation.error,
      slot: newPixelSlot,
      updatedAt: new Date().toISOString(),
    };

    updateActivePageData((prev) => ({
      ...prev,
      pixels: [newRecord, ...prev.pixels],
    }));

    if (validation.isValid) {
      showToast(`✅ تمت إضافة كود التتبع (${newRecord.name}) وتأمينه بنجاح.`);
      setNewPixelName("");
      setNewPixelId("");
    } else {
      showToast(`⚠️ تحذير: تم حفظ الكود مع إيقافه تلقائياً بسبب: ${validation.error}`);
    }
  };

  const handleDeletePixel = (pixelId: string) => {
    updateActivePageData((prev) => ({
      ...prev,
      pixels: prev.pixels.filter((p) => p.id !== pixelId),
    }));
    showToast("🗑️ تم حذف كود التتبع.");
  };

  const handleSimulateStorefrontOrder = (sku: string) => {
    const ingested = ingestBrandStorefrontOrder({
      brandCode: selectedBrandCode,
      sku,
      qty: 2,
      orderTier: "RETAIL",
      customerName: "فاطمة الزهراء الشريف",
      customerPhone: "0661445566",
      city: "العيون",
      exactAddress: "حي الوفاق، زنقة 14",
      preferredDeliveryDate: "2026-11-26",
      preferredTimeSlot: "14:00 - 18:00",
      existingActiveOrders: [{ customerPhone: "0661445566", sku }],
      storefronts,
      balances: INITIAL_STOCK_BALANCES,
      reservations: [],
    });

    if (ingested.success) {
      showToast(
        `✅ تم استقبال طلبية متجر (${activeFeed.storefront.domainOrSlug}) رقم ${ingested.orderNumber} (${sku} × 2 = ${ingested.totalCodMad} MAD) • المستودع: ${ingested.warehouseId} • فحص COD: ${ingested.codRiskFlag}.`
      );
    } else {
      showToast(`⚠️ ${ingested.errorAr}`);
    }
  };

  const selectedBlock = activePageData.blocks.find((b) => b.id === selectedBlockId);

  return (
    <div className="min-h-screen w-full bg-[#0B0B0C] text-white font-sans leading-relaxed p-4 sm:p-6 space-y-5">
      {/* Executive Header */}
      <div className="rounded-2xl bg-[#121418]/80 backdrop-blur-md border border-white/[0.07] p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="h-11 w-11 rounded-2xl bg-gradient-to-br from-[#151C08] to-[#4C621A] border border-[#D8EB8A]/30 flex items-center justify-center text-[#D8EB8A] shadow-lg">
            <Globe className="h-5 w-5" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl font-semibold text-white">المتاجر</h1>
              <span
                dir="ltr"
                className="rounded-full bg-[#10B981]/15 border border-[#10B981]/35 px-2.5 py-0.5 text-[11px] font-mono font-semibold text-[#10B981] tabular-nums"
              >
                7 BRAND STORES • VISUAL BUILDER &amp; LIVE IFRAME
              </span>
            </div>
            <p className="text-xs text-white/65 mt-0.5">
              منشئ الصفحات المرئي • معاينة فورية عبر Iframe و PostMessage • مقاييس الملاحف الصحراوية (4.50م × 1.50م) • بيكسلات التتبع و Kill-Switch الفوري
            </p>
          </div>
        </div>

        {/* Studio Tabs — Concise Single-Word Labels */}
        <div className="flex flex-wrap items-center gap-2">
          {[
            { id: "BUILDER", label: "الباني", icon: Layers },
            { id: "LIVE_FEED_COD", label: "الكتالوج", icon: ShoppingBag },
            { id: "CODE_KILLSWITCH", label: "البيكسلات", icon: Code2 },
            { id: "THEME_STUDIO", label: "السجل", icon: Palette },
          ].map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id as StudioTab)}
                className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-medium transition-all cursor-pointer ${
                  activeTab === t.id
                    ? "bg-gradient-to-l from-[#4C621A] to-[#151C08] border-[#4C621A] text-white shadow-md"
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

      {/* Toast Notification */}
      {toast && (
        <div className="rounded-xl bg-[#10B981]/15 border border-[#10B981]/40 px-4 py-2.5 text-xs font-medium text-[#10B981] flex items-center justify-between">
          <span>{toast}</span>
          <button
            type="button"
            onClick={() => setToast(null)}
            className="text-white/40 hover:text-white"
          >
            ✕
          </button>
        </div>
      )}

      {/* 7 Brand Selector Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7 gap-2.5 text-xs">
        {storefronts.map((sf) => {
          const feed = getBrandStorefrontFeed({
            brandCode: sf.brandCode,
            storefronts,
            balances: INITIAL_STOCK_BALANCES,
            brandsMeta: INITIAL_BRAND_CATALOG_METADATA,
          });
          const active = selectedBrandCode === sf.brandCode;
          const page = brandPages[sf.brandCode];
          return (
            <button
              key={sf.id}
              type="button"
              onClick={() => setSelectedBrandCode(sf.brandCode)}
              className={`rounded-xl border p-3 text-start space-y-1.5 transition-all cursor-pointer ${
                active
                  ? "bg-[#1A1D24]/95 border-[#4C621A] shadow-[0_0_18px_rgba(164,198,57,0.28)]"
                  : "bg-[#121418]/80 border-white/[0.07] hover:border-white/25"
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-mono font-bold text-[#D8EB8A]">
                  {sf.brandName}
                </span>
                <span
                  dir="ltr"
                  className="rounded-full bg-[#10B981]/15 border border-[#10B981]/35 px-2 py-0.5 text-[10px] font-mono text-[#10B981] tabular-nums"
                >
                  v{page?.version ?? 1} • {feed.publishedCount} SKU
                </span>
              </div>
              <p dir="ltr" className="text-[10.5px] font-mono text-white/75 truncate">
                {sf.domainOrSlug}
              </p>
              <div className="flex items-center justify-between text-[10px] font-mono text-white/55">
                <span>WH: {sf.defaultWarehouseCode}</span>
                {page?.globalKillSwitchActive && (
                  <span className="text-[#EF4444] font-bold">KILL-SWITCH</span>
                )}
              </div>
            </button>
          );
        })}
      </div>

      {/* TAB 1: VISUAL DRAG-AND-DROP BUILDER & REAL-TIME LIVE PREVIEW IFRAME */}
      {activeTab === "BUILDER" && (
        <div className="space-y-4">
          {/* Builder Control Bar */}
          <div className="rounded-2xl bg-[#121418]/80 border border-white/[0.07] p-4 flex flex-wrap items-center justify-between gap-4 text-xs">
            <div className="flex flex-wrap items-center gap-3">
              <span className="font-bold text-white flex items-center gap-2">
                <Sliders className="h-4 w-4 text-[#D8EB8A]" />
                <span>متجر {activePageData.brandNameAr}</span>
              </span>
              <span
                dir="ltr"
                className="rounded-full bg-white/10 px-2.5 py-0.5 font-mono text-[11px] text-white/70"
              >
                {activePageData.blocks.length} BLOCKS ACTIVE
              </span>
              <span
                dir="ltr"
                className="rounded-full bg-[#10B981]/15 border border-[#10B981]/30 px-2 py-0.5 font-mono text-[#10B981]"
              >
                STANDARD: 4.50m × 1.50m
              </span>
            </div>

            {/* Desktop / Mobile Switcher & Actions */}
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center rounded-xl bg-[#0B0B0C] border border-white/10 p-1">
                <button
                  type="button"
                  onClick={() => setPreviewDevice("DESKTOP")}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-medium transition-all cursor-pointer ${
                    previewDevice === "DESKTOP"
                      ? "bg-white/15 text-white"
                      : "text-white/60 hover:text-white"
                  }`}
                >
                  <Monitor className="h-3.5 w-3.5" />
                  <span>سطح المكتب</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewDevice("MOBILE")}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-medium transition-all cursor-pointer ${
                    previewDevice === "MOBILE"
                      ? "bg-white/15 text-white"
                      : "text-white/60 hover:text-white"
                  }`}
                >
                  <Smartphone className="h-3.5 w-3.5" />
                  <span>الهاتف (390px)</span>
                </button>
              </div>

              <a
                href={`/stores/preview?brand=${brandSlug}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 px-3 py-2 text-white/80 hover:text-white transition-colors"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                <span>فتح في تبويب مستقل</span>
              </a>

              <button
                type="button"
                onClick={handleSaveDraft}
                className="rounded-xl bg-[#0B0B0C] border border-white/10 px-3.5 py-2 font-medium text-white hover:bg-white/5 cursor-pointer"
              >
                حفظ مسودة
              </button>

              <button
                type="button"
                onClick={handlePublishStorefront}
                className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-l from-[#10B981] to-[#059669] px-4 py-2 font-bold text-[#0B0B0C] hover:brightness-110 shadow-lg cursor-pointer"
              >
                <Sparkles className="h-4 w-4" />
                <span>نشر المتجر (v{activePageData.version + 1})</span>
              </button>
            </div>
          </div>

          {/* Builder Workspace: Left Sidebar Blocks + Right Live Preview Iframe */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {/* Left 5 Cols: Block Manager & Inspector */}
            <div className="lg:col-span-5 space-y-4">
              {/* Add Block Section */}
              <div className="rounded-2xl bg-[#121418]/80 border border-white/[0.07] p-4 space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-white flex items-center gap-1.5">
                    <Plus className="h-4 w-4 text-[#D8EB8A]" />
                    <span>إضافة قسم جديد (Block)</span>
                  </span>
                  <span className="text-white/50 text-[11px]">7 أنواع متوفرة</span>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs">
                  {[
                    { type: "HERO_BANNER" as BlockType, label: "واجهة رئيسية (Hero)" },
                    { type: "FABRIC_SPEC" as BlockType, label: "مواصفات القماش (4.50m)" },
                    { type: "PRODUCT_GRID" as BlockType, label: "شبكة المنتجات" },
                    { type: "BUNDLE_BUILDER" as BlockType, label: "باقات التوفير (Bundles)" },
                    { type: "VIDEO_REEL" as BlockType, label: "فيديوهات العميلات" },
                    { type: "PHOTO_REVIEWS" as BlockType, label: "تقييمات الصور" },
                    { type: "FAQ" as BlockType, label: "الأسئلة الشائعة" },
                  ].map((b) => (
                    <button
                      key={b.type}
                      type="button"
                      onClick={() => handleAddBlock(b.type)}
                      className="rounded-xl bg-[#0B0B0C] hover:bg-white/5 border border-white/[0.08] hover:border-white/20 p-2.5 text-right font-medium text-white/80 hover:text-white transition-colors cursor-pointer text-[11px]"
                    >
                      + {b.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Block List Reordering */}
              <div className="rounded-2xl bg-[#121418]/80 border border-white/[0.07] p-4 space-y-3">
                <h3 className="text-xs font-semibold text-white flex items-center gap-1.5">
                  <Layers className="h-4 w-4 text-[#10B981]" />
                  <span>ترتيب أقسام المتجر (الأولوية العلوية للسفلية)</span>
                </h3>

                <div className="space-y-2">
                  {activePageData.blocks.map((block, idx) => {
                    const isSelected = selectedBlockId === block.id;
                    const isDragging = draggedBlockIndex === idx;

                    return (
                      <div
                        key={block.id}
                        draggable
                        onDragStart={() => setDraggedBlockIndex(idx)}
                        onDragOver={(e) => e.preventDefault()}
                        onDrop={() => handleDropBlock(idx)}
                        onDragEnd={() => setDraggedBlockIndex(null)}
                        className={`rounded-xl border p-3 flex items-center justify-between gap-2 transition-all ${
                          isDragging
                            ? "opacity-50 border-dashed border-[#D8EB8A] bg-[#1A1D24]"
                            : isSelected
                            ? "bg-[#1A1D24] border-[#4C621A] shadow-md"
                            : "bg-[#0B0B0C]/80 border-white/[0.08] hover:border-white/15"
                        }`}
                      >
                        <div
                          className="flex items-center gap-2.5 flex-1 cursor-grab active:cursor-grabbing min-w-0"
                          onClick={() => setSelectedBlockId(block.id)}
                        >
                          <GripVertical className="h-4 w-4 text-white/35 shrink-0" />
                          <span
                            dir="ltr"
                            className="h-6 w-6 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center font-mono text-[11px] text-white/60 shrink-0"
                          >
                            {idx + 1}
                          </span>
                          <div className="truncate">
                            <span className="text-xs font-bold text-white block truncate">
                              {block.type}
                            </span>
                            <span className="text-[10px] text-white/50 font-mono">
                              {block.id}
                            </span>
                          </div>
                        </div>

                        {/* Controls: Up, Down, Enable Toggle, Delete */}
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            disabled={idx === 0}
                            onClick={() => handleMoveBlock(idx, "up")}
                            className="p-1 rounded-lg text-white/50 hover:text-white disabled:opacity-20 cursor-pointer"
                          >
                            <MoveUp className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            disabled={idx === activePageData.blocks.length - 1}
                            onClick={() => handleMoveBlock(idx, "down")}
                            className="p-1 rounded-lg text-white/50 hover:text-white disabled:opacity-20 cursor-pointer"
                          >
                            <MoveDown className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleToggleBlockEnabled(block.id)}
                            className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold cursor-pointer ${
                              block.isEnabled
                                ? "bg-[#10B981]/20 text-[#10B981]"
                                : "bg-white/10 text-white/40"
                            }`}
                          >
                            {block.isEnabled ? "ON" : "OFF"}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteBlock(block.id)}
                            className="p-1 rounded-lg text-[#EF4444]/60 hover:text-[#EF4444] cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Block Inspector: Edit Selected Block Fields */}
              {selectedBlock && (
                <div className="rounded-2xl bg-[#121418]/80 border border-white/[0.07] p-4 space-y-3 text-xs">
                  <div className="flex items-center justify-between border-b border-white/5 pb-2">
                    <span className="font-bold text-white flex items-center gap-1.5">
                      <Sliders className="h-3.5 w-3.5 text-[#D8EB8A]" />
                      <span>خصائص القسم: {selectedBlock.type}</span>
                    </span>
                    <span dir="ltr" className="font-mono text-[10px] text-white/40">
                      {selectedBlock.id}
                    </span>
                  </div>

                  {selectedBlock.type === "HERO_BANNER" && (
                    <div className="space-y-3">
                      <div>
                        <label className="block text-white/70 mb-1">العنوان الرئيسي</label>
                        <input
                          type="text"
                          value={
                            (selectedBlock.config as unknown as HeroBannerConfig)
                              .headlineAr || ""
                          }
                          onChange={(e) => {
                            const val = e.target.value;
                            updateActivePageData((prev) => ({
                              ...prev,
                              blocks: prev.blocks.map((b) =>
                                b.id === selectedBlock.id
                                  ? { ...b, config: { ...b.config, headlineAr: val } }
                                  : b
                              ),
                            }));
                          }}
                          className="w-full rounded-xl bg-[#0B0B0C] border border-white/10 p-2 text-white"
                        />
                      </div>
                      <div>
                        <label className="block text-white/70 mb-1">النص التوضيحي</label>
                        <textarea
                          rows={2}
                          value={
                            (selectedBlock.config as unknown as HeroBannerConfig)
                              .subheadlineAr || ""
                          }
                          onChange={(e) => {
                            const val = e.target.value;
                            updateActivePageData((prev) => ({
                              ...prev,
                              blocks: prev.blocks.map((b) =>
                                b.id === selectedBlock.id
                                  ? { ...b, config: { ...b.config, subheadlineAr: val } }
                                  : b
                              ),
                            }));
                          }}
                          className="w-full rounded-xl bg-[#0B0B0C] border border-white/10 p-2 text-white"
                        />
                      </div>
                      <div>
                        <label className="block text-white/70 mb-1">نص زر الإجراء (CTA)</label>
                        <input
                          type="text"
                          value={
                            (selectedBlock.config as unknown as HeroBannerConfig).ctaTextAr || ""
                          }
                          onChange={(e) => {
                            const val = e.target.value;
                            updateActivePageData((prev) => ({
                              ...prev,
                              blocks: prev.blocks.map((b) =>
                                b.id === selectedBlock.id
                                  ? { ...b, config: { ...b.config, ctaTextAr: val } }
                                  : b
                              ),
                            }));
                          }}
                          className="w-full rounded-xl bg-[#0B0B0C] border border-white/10 p-2 text-white"
                        />
                      </div>
                    </div>
                  )}

                  {selectedBlock.type === "FABRIC_SPEC" && (
                    <div className="space-y-3">
                      <div>
                        <label className="block text-white/70 mb-1">
                          المقاس الصحراوي المعتمد
                        </label>
                        <input
                          type="text"
                          value={
                            (selectedBlock.config as unknown as FabricSpecConfig)
                              .dimensionsText || "4.50m × 1.50m"
                          }
                          onChange={(e) => {
                            const val = e.target.value;
                            updateActivePageData((prev) => ({
                              ...prev,
                              blocks: prev.blocks.map((b) =>
                                b.id === selectedBlock.id
                                  ? { ...b, config: { ...b.config, dimensionsText: val } }
                                  : b
                              ),
                            }));
                          }}
                          className="w-full rounded-xl bg-[#0B0B0C] border border-white/10 p-2 text-white font-mono"
                        />
                      </div>
                      <div>
                        <label className="block text-white/70 mb-1">تركيبة القماش</label>
                        <input
                          type="text"
                          value={
                            (selectedBlock.config as unknown as FabricSpecConfig)
                              .fabricCompositionAr || ""
                          }
                          onChange={(e) => {
                            const val = e.target.value;
                            updateActivePageData((prev) => ({
                              ...prev,
                              blocks: prev.blocks.map((b) =>
                                b.id === selectedBlock.id
                                  ? { ...b, config: { ...b.config, fabricCompositionAr: val } }
                                  : b
                              ),
                            }));
                          }}
                          className="w-full rounded-xl bg-[#0B0B0C] border border-white/10 p-2 text-white"
                        />
                      </div>
                    </div>
                  )}

                  {selectedBlock.type === "PRODUCT_GRID" && (
                    <div className="space-y-3">
                      <div>
                        <label className="block text-white/70 mb-1">عنوان قسم المنتجات</label>
                        <input
                          type="text"
                          value={
                            (selectedBlock.config as unknown as ProductGridConfig)
                              .sectionTitleAr || ""
                          }
                          onChange={(e) => {
                            const val = e.target.value;
                            updateActivePageData((prev) => ({
                              ...prev,
                              blocks: prev.blocks.map((b) =>
                                b.id === selectedBlock.id
                                  ? { ...b, config: { ...b.config, sectionTitleAr: val } }
                                  : b
                              ),
                            }));
                          }}
                          className="w-full rounded-xl bg-[#0B0B0C] border border-white/10 p-2 text-white"
                        />
                      </div>
                      <div className="flex items-center gap-3">
                        <label className="flex items-center gap-1.5 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={
                              (selectedBlock.config as unknown as ProductGridConfig)
                                .showDimensionsBadge
                            }
                            onChange={(e) => {
                              const checked = e.target.checked;
                              updateActivePageData((prev) => ({
                                ...prev,
                                blocks: prev.blocks.map((b) =>
                                  b.id === selectedBlock.id
                                    ? {
                                        ...b,
                                        config: {
                                          ...b.config,
                                          showDimensionsBadge: checked,
                                        },
                                      }
                                    : b
                                ),
                              }));
                            }}
                            className="rounded bg-black border-white/20 text-[#4C621A]"
                          />
                          <span>عرض شارة 4.50م × 1.50م</span>
                        </label>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Right 7 Cols: Real-Time Live Preview Iframe */}
            <div className="lg:col-span-7 flex flex-col items-center">
              <div
                className={`transition-all duration-300 w-full ${
                  previewDevice === "MOBILE"
                    ? "max-w-[390px] h-[780px] rounded-[48px] border-[10px] border-[#1A1D24] shadow-2xl overflow-hidden relative"
                    : "w-full h-[820px] rounded-2xl border border-white/[0.1] shadow-2xl overflow-hidden"
                }`}
              >
                {/* Mobile Mockup Speaker & Notch */}
                {previewDevice === "MOBILE" && (
                  <div className="absolute top-2 inset-x-0 mx-auto w-32 h-4 rounded-full bg-[#0B0B0C] z-30 flex items-center justify-center">
                    <div className="w-12 h-1 bg-white/20 rounded-full" />
                  </div>
                )}

                <iframe
                  ref={iframeRef}
                  src={`/stores/preview?brand=${brandSlug}`}
                  title="Storefront Live Preview"
                  className="w-full h-full bg-[#0B0B0C] border-none"
                  onLoad={() => {
                    broadcastPreviewUpdate(activePageData);
                  }}
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: LIVE FEED & 6-FIELD COD SIMULATION */}
      {activeTab === "LIVE_FEED_COD" && (
        <div className="space-y-4">
          <div className="rounded-2xl bg-[#121418]/80 backdrop-blur-md border border-white/[0.07] p-5 flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-sm font-semibold text-white">
                  تغذية منتجات متجر {activeFeed.storefront.brandName}
                </h2>
                <span
                  dir="ltr"
                  className="rounded-full bg-[#10B981]/15 border border-[#10B981]/35 px-2.5 py-0.5 text-[10px] font-mono text-[#10B981] tabular-nums"
                >
                  {activeFeed.storefront.domainOrSlug}
                </span>
              </div>
              <p className="text-white/60">
                المستودع الرئيسي:{" "}
                <span className="font-mono text-[#D8EB8A]">
                  {activeFeed.storefront.defaultWarehouseCode}
                </span>{" "}
                • حد الأمان:{" "}
                <span className="font-mono text-white">
                  {activeFeed.storefront.storefrontSafetyBufferQty} قطع
                </span>
              </p>
            </div>
          </div>

          {/* Product Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5 text-xs">
            {activeFeed.products.map((prod) => {
              const handoff = buildStorefrontWhatsAppSocialHandoff({
                brandCode: selectedBrandCode,
                sku: prod.sku,
                productName: prod.productName,
                dimensions: prod.dimensions || "4.50m × 1.50m",
                retailPriceMad: prod.retailPriceMad,
                storefrontSellableQty: prod.storefrontSellableQty,
                latestPdfVersion: "v1",
              });

              return (
                <div
                  key={prod.sku}
                  className="rounded-2xl bg-[#121418]/85 border border-white/[0.08] p-4 space-y-3"
                >
                  <CompactProductSticker
                    brand={selectedBrandCode}
                    sku={prod.sku}
                    subtitle={prod.productName}
                    priceMad={prod.retailPriceMad}
                  />

                  <div className="flex items-center justify-between pt-1 border-t border-white/5">
                    <div>
                      <span className="block text-[11px] text-white/50">المتاح للبيع</span>
                      <span className="font-mono font-bold text-sm text-[#10B981] tabular-nums">
                        {prod.storefrontSellableQty} قطع
                      </span>
                    </div>
                    <div className="text-left font-mono">
                      <span className="block text-[11px] text-white/50">سعر البيع</span>
                      <span className="font-bold text-white text-sm tabular-nums">
                        {prod.retailPriceMad} MAD
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => handleSimulateStorefrontOrder(prod.sku)}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-l from-[#4C621A] to-[#151C08] px-3.5 py-2 font-semibold text-white cursor-pointer"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>محاكاة طلبية 6 حقول COD</span>
                    </button>
                    <a
                      href={handoff.whatsappDeepLink}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 rounded-xl bg-[#10B981]/15 border border-[#10B981]/40 px-3 py-2 font-medium text-[#10B981]"
                    >
                      <QrCode className="h-3.5 w-3.5" />
                      <span>واتساب</span>
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 3: CODE & PIXEL INJECTION STUDIO + KILL-SWITCH */}
      {activeTab === "CODE_KILLSWITCH" && (
        <div className="space-y-4 text-xs">
          {/* Global Kill-Switch Banner */}
          <div
            className={`rounded-2xl p-5 border flex flex-wrap items-center justify-between gap-4 transition-all ${
              activePageData.globalKillSwitchActive
                ? "bg-[#EF4444]/15 border-[#EF4444]/50 shadow-[0_0_30px_rgba(239,68,68,0.25)]"
                : "bg-[#121418]/80 border-white/[0.08]"
            }`}
          >
            <div className="flex items-center gap-3">
              <div
                className={`h-12 w-12 rounded-2xl flex items-center justify-center ${
                  activePageData.globalKillSwitchActive
                    ? "bg-[#EF4444] text-white"
                    : "bg-[#10B981]/20 text-[#10B981]"
                }`}
              >
                <ShieldAlert className="h-6 w-6" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-base font-bold text-white">
                    زر الإيقاف الفوري الشامل (Global Pixel Kill-Switch)
                  </h2>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-mono font-bold ${
                      activePageData.globalKillSwitchActive
                        ? "bg-[#EF4444] text-white"
                        : "bg-[#10B981]/20 text-[#10B981]"
                    }`}
                  >
                    {activePageData.globalKillSwitchActive ? "ACTIVE (BLOCKED)" : "ALL SAFE (STANDBY)"}
                  </span>
                </div>
                <p className="text-white/70 mt-0.5">
                  في حالة رصد بطء أو تسريب بيانات، يمكنك بضغطة واحدة حجب جميع البيكسلات (Meta, TikTok, Snapchat) والأكواد المخصصة فوراً.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleToggleGlobalKillSwitch}
              className={`rounded-2xl px-6 py-3 font-bold text-sm shadow-xl transition-all cursor-pointer ${
                activePageData.globalKillSwitchActive
                  ? "bg-[#10B981] text-[#0B0B0C] hover:brightness-110"
                  : "bg-[#EF4444] text-white hover:brightness-110"
              }`}
            >
              {activePageData.globalKillSwitchActive
                ? "إلغاء الإيقاف واستئناف البيكسلات"
                : "تفعيل الإيقاف الشامل الفوري (Kill-Switch)"}
            </button>
          </div>

          {/* Existing Pixels List + Add New Form */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Existing Pixels (7 cols) */}
            <div className="lg:col-span-7 space-y-3">
              <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                <Code2 className="h-4 w-4 text-[#D8EB8A]" />
                <span>البيكسلات والأكواد المفعلة لمتجر {activePageData.brandNameAr}</span>
              </h3>

              <div className="space-y-3">
                {activePageData.pixels.map((pix) => (
                  <div
                    key={pix.id}
                    className="rounded-2xl bg-[#121418]/85 border border-white/[0.08] p-4 space-y-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-white text-sm">{pix.name}</span>
                        <span
                          dir="ltr"
                          className="rounded bg-white/10 px-2 py-0.5 font-mono text-[10px] text-[#D8EB8A]"
                        >
                          {pix.platform} • {pix.slot}
                        </span>
                        {pix.isValid ? (
                          <span className="inline-flex items-center gap-1 text-[10px] text-[#10B981]">
                            <Check className="h-3 w-3" />
                            آمن ومفحوص
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[10px] text-[#EF4444]">
                            <AlertTriangle className="h-3 w-3" />
                            خطأ في البناء
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleTogglePixel(pix.id)}
                          className={`rounded-full px-3 py-1 font-semibold text-[11px] cursor-pointer transition-colors ${
                            pix.isEnabled && !activePageData.globalKillSwitchActive
                              ? "bg-[#10B981]/15 border border-[#10B981]/40 text-[#10B981]"
                              : "bg-[#EF4444]/15 border border-[#EF4444]/40 text-[#EF4444]"
                          }`}
                        >
                          {pix.isEnabled && !activePageData.globalKillSwitchActive
                            ? "مفعل • إيقاف فردي"
                            : "موقوف (Disabled)"}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeletePixel(pix.id)}
                          className="p-1 rounded-lg text-white/40 hover:text-[#EF4444] cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>

                    {pix.pixelId && (
                      <div className="flex items-center gap-2 text-[11px] text-white/60 font-mono">
                        <span>Pixel ID:</span>
                        <span className="text-white font-bold">{pix.pixelId}</span>
                      </div>
                    )}

                    <pre
                      dir="ltr"
                      className="rounded-xl bg-[#0B0B0C] border border-white/5 p-3 font-mono text-[11px] text-white/70 overflow-x-auto max-h-36"
                    >
                      {pix.scriptCode}
                    </pre>

                    {pix.validationError && (
                      <p className="text-xs text-[#EF4444] font-medium">
                        ⚠️ {pix.validationError}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Add New Pixel / Code Form (5 cols) */}
            <form
              onSubmit={handleAddPixel}
              className="lg:col-span-5 rounded-2xl bg-[#121418]/80 border border-white/[0.07] p-5 space-y-3.5"
            >
              <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                <Plus className="h-4 w-4 text-[#10B981]" />
                <span>إضافة بيكسل جديد أو كود مخصص معزول</span>
              </h3>
              <p className="text-white/60 text-[11px]">
                جميع الأكواد تخضع لفحص أمني يعزلها عن لوحة التحكم الإدارية ويمنع الوصول للـ Cookies أو الرموز الأمنية.
              </p>

              <div>
                <label className="block text-white/70 mb-1">المنصة / النوع</label>
                <select
                  value={newPlatform}
                  onChange={(e) => setNewPlatform(e.target.value as PixelPlatform)}
                  className="w-full rounded-xl bg-[#0B0B0C] border border-white/10 p-2.5 text-white"
                >
                  <option value="META_PIXEL">Meta Pixel (Facebook &amp; Instagram)</option>
                  <option value="TIKTOK_PIXEL">TikTok Events Pixel</option>
                  <option value="SNAPCHAT_PIXEL">Snapchat Pixel</option>
                  <option value="CUSTOM_CSS">Custom CSS (Storefront Styling)</option>
                  <option value="CUSTOM_JS">Custom JS (Isolated Script)</option>
                </select>
              </div>

              <div>
                <label className="block text-white/70 mb-1">اسم البيكسل أو التسمية</label>
                <input
                  type="text"
                  required
                  placeholder="مثال: Meta Purchase Event"
                  value={newPixelName}
                  onChange={(e) => setNewPixelName(e.target.value)}
                  className="w-full rounded-xl bg-[#0B0B0C] border border-white/10 p-2.5 text-white"
                />
              </div>

              <div>
                <label className="block text-white/70 mb-1">معرف البيكسل (Pixel ID)</label>
                <input
                  type="text"
                  placeholder="1234567890..."
                  value={newPixelId}
                  onChange={(e) => setNewPixelId(e.target.value)}
                  className="w-full rounded-xl bg-[#0B0B0C] border border-white/10 p-2.5 text-white font-mono"
                />
              </div>

              <div>
                <label className="block text-white/70 mb-1">مكان الحقن (Injection Slot)</label>
                <select
                  value={newPixelSlot}
                  onChange={(e) =>
                    setNewPixelSlot(e.target.value as "HEAD" | "BODY_START" | "BODY_END")
                  }
                  className="w-full rounded-xl bg-[#0B0B0C] border border-white/10 p-2.5 text-white font-mono text-xs"
                >
                  <option value="HEAD">&lt;head&gt; Injection</option>
                  <option value="BODY_START">&lt;body&gt; Start</option>
                  <option value="BODY_END">&lt;body&gt; Footer</option>
                </select>
              </div>

              <div>
                <label className="block text-white/70 mb-1">محتوى الكود البرمجي (Script)</label>
                <textarea
                  rows={4}
                  required
                  dir="ltr"
                  value={newPixelCode}
                  onChange={(e) => setNewPixelCode(e.target.value)}
                  className="w-full rounded-xl bg-[#0B0B0C] border border-white/10 p-2.5 font-mono text-[11px] text-white"
                />
              </div>

              <button
                type="submit"
                className="w-full rounded-xl bg-gradient-to-l from-[#4C621A] to-[#151C08] py-2.5 font-semibold text-white cursor-pointer shadow-lg hover:brightness-110"
              >
                فحص وإضافة الكود للمعزول
              </button>
            </form>
          </div>
        </div>
      )}

      {/* TAB 4: REVISIONS & SNAPSHOT ROLLBACK */}
      {activeTab === "THEME_STUDIO" && (
        <div className="rounded-2xl bg-[#121418]/80 border border-white/[0.07] p-5 space-y-4 text-xs">
          <div className="flex items-center justify-between border-b border-white/5 pb-3">
            <h3 className="text-sm font-semibold text-white flex items-center gap-2">
              <FileText className="h-4 w-4 text-[#10B981]" />
              <span>سجل نسخ المتجر والاسترجاع الفوري (`brand_storefront_revisions`)</span>
            </h3>
            <span
              dir="ltr"
              className="rounded-full bg-white/10 px-2.5 py-0.5 text-white/70 font-mono"
            >
              CURRENT: v{activePageData.version}
            </span>
          </div>

          {revisions.length === 0 ? (
            <p className="text-white/60 py-8 text-center">
              لا توجد نسخ سابقة بعد. اضغط على «نشر المتجر» لحفظ لقطة استرجاع فورية (Snapshot JSON).
            </p>
          ) : (
            <div className="space-y-2 font-mono">
              {revisions.map((r) => (
                <div
                  key={r.id}
                  className="rounded-xl bg-[#0B0B0C] border border-white/[0.08] p-3.5 flex items-center justify-between"
                >
                  <div className="space-y-0.5">
                    <span dir="ltr" className="text-[#D8EB8A] font-bold block">
                      {r.brandCode} • {r.revisionType} v{r.version}
                    </span>
                    <span dir="ltr" className="text-[11px] text-white/50">
                      {r.createdAt.slice(0, 19).replace("T", " ")} • Actor: {r.createdBy}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      try {
                        const parsed = r.snapshotJson as unknown as StorefrontPageData;
                        updateActivePageData(() => parsed);
                        showToast(`🔄 تم استرجاع النسخة v${r.version} بنجاح.`);
                      } catch {
                        showToast("⚠️ فشل استرجاع النسخة.");
                      }
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 hover:bg-white/15 px-3 py-1.5 text-xs font-semibold text-white cursor-pointer"
                  >
                    <RotateCcw className="h-3.5 w-3.5 text-[#D8EB8A]" />
                    <span>استرجاع هذه النسخة</span>
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
