"use client";

import React, { useState, useEffect, useMemo, useRef } from "react";
import Link from "next/link";
import {
  Tag,
  ShieldCheck,
  Sparkles,
  Truck,
  ArrowLeft,
  FileText,
  PackageCheck,
  Target,
  Eye,
  X,
  Phone,
  MapPin,
  Clock,
  UserCheck,
  AlertTriangle,
  QrCode,
  Printer,
  Upload,
  Save,
  Check,
  RotateCcw,
} from "lucide-react";
import {
  BRANDS_UPDATED_EVENT,
  CORE_HOLDING_BRANDS,
  extractDetailsFromBrandDescription,
  findBrandBySlug,
  updateBrandProfile,
  type HoldingBrandRecord,
} from "@/lib/brands/holding-brands-store";
import { BrandLegalDocumentsPanel } from "@/features/holding/components/BrandLegalDocumentsPanel";
import { BrandQrStudioPanel } from "@/components/brands/BrandQrStudioPanel";
import { BrandPrintAssetsPanel } from "@/components/brands/BrandPrintAssetsPanel";
import {
  StaggeredContainer,
  StaggeredItem,
} from "@/components/ui/StaggeredAnimationEngine";

type BrandTab =
  | "IDENTITY_CATALOG"
  | "ORDERS_READONLY"
  | "LEGAL_OMPIC"
  | "PRINT_VAULT"
  | "QR_STUDIO"
  | "PLANS";

type OrderDeliveryStatus =
  | "A_CONFIRMER"
  | "EN_TRANSIT_OZON"
  | "COORDINATION_LIVREUR"
  | "LIVRE"
  | "RETOUR_URGENT";

interface ReadOnlyBrandOrder {
  orderNumber: string;
  ozonTracking: string;
  customerName: string;
  phone: string;
  city: string;
  address: string;
  itemsSummary: string;
  codAmountMAD: number;
  status: OrderDeliveryStatus;
  coordinationNote: string;
  suiviAgent: string;
  etaDate: string;
}

const STATUS_BADGE_MAP: Record<
  OrderDeliveryStatus,
  { labelAr: string; cls: string }
> = {
  A_CONFIRMER: {
    labelAr: "قيد التأكيد",
    cls: "bg-amber-500/15 text-amber-300 border-amber-500/30",
  },
  EN_TRANSIT_OZON: {
    labelAr: "في الطريق (Ozon)",
    cls: "bg-sky-500/15 text-sky-300 border-sky-500/30",
  },
  COORDINATION_LIVREUR: {
    labelAr: "تنسيق الموزع والعميل",
    cls: "bg-indigo-500/15 text-indigo-300 border-indigo-500/30",
  },
  LIVRE: {
    labelAr: "تم التسليم",
    cls: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
  },
  RETOUR_URGENT: {
    labelAr: "مرتجع / تدخل عاجل",
    cls: "bg-[#EF4444]/15 text-[#EF4444] border-[#EF4444]/40",
  },
};

function buildReadOnlyOrders(brand: HoldingBrandRecord): ReadOnlyBrandOrder[] {
  const firstSku = brand.products[0];
  const price = firstSku?.retailPriceMAD ?? 150;
  const shipping = brand.shippingFeeMAD;
  const itemName = firstSku?.nameAr ?? brand.nameAr;

  return [
    {
      orderNumber: `CMD-${brand.logoInitials}-4801`,
      ozonTracking: `OZN-${brand.logoInitials}-849201`,
      customerName: "لالة مريم الفاسي",
      phone: "+212 661-234567",
      city: "الدار البيضاء",
      address: "حي المعاريف، زنقة نور الدين بن طه، إقامة الزهراء 14",
      itemsSummary: `2 × ${itemName}`,
      codAmountMAD: price * 2 + shipping,
      status: "EN_TRANSIT_OZON",
      coordinationNote: "الموزع اتصل بالعميلة — التسليم مبرمج صباحاً (10:30)",
      suiviAgent: "وداد بلعيسوي",
      etaDate: "2026-11-20",
    },
    {
      orderNumber: `CMD-${brand.logoInitials}-4802`,
      ozonTracking: `OZN-${brand.logoInitials}-849202`,
      customerName: "سارة التوزاني",
      phone: "+212 655-889900",
      city: "مراكش",
      address: "جيليز، شارع محمد الخامس، إقامة النور رقم 9",
      itemsSummary: `1 × ${itemName}`,
      codAmountMAD: price + shipping,
      status: "COORDINATION_LIVREUR",
      coordinationNote: "تأكيد العنوان الدقيق مع الموزع عبر وداد بلعيسوي",
      suiviAgent: "وداد بلعيسوي",
      etaDate: "2026-11-20",
    },
    {
      orderNumber: `CMD-${brand.logoInitials}-4803`,
      ozonTracking: `OZN-${brand.logoInitials}-849203`,
      customerName: "خديجة السوسي",
      phone: "+212 678-901234",
      city: "أكادير",
      address: "حي السلام، شارع الحسن الأول رقم 45",
      itemsSummary: `3 × ${itemName}`,
      codAmountMAD: price * 3 + shipping,
      status: "LIVRE",
      coordinationNote: "تم التحصيل بنجاح — جاهز لمطابقة Ozon 5141",
      suiviAgent: "وداد بلعيسوي",
      etaDate: "2026-11-18",
    },
    {
      orderNumber: `CMD-${brand.logoInitials}-4804`,
      ozonTracking: `OZN-${brand.logoInitials}-849204`,
      customerName: "ياسين التازي",
      phone: "+212 663-445566",
      city: "فاس",
      address: "طريق إيموزار، إقامة النرجس عمارة ب",
      itemsSummary: `1 × ${itemName}`,
      codAmountMAD: price + shipping,
      status: "RETOUR_URGENT",
      coordinationNote: "لا يرد على الموزع (محاولتان) — يتطلب اتصال متابعة عاجل",
      suiviAgent: "وداد بلعيسوي",
      etaDate: "2026-11-19",
    },
  ];
}

export function BrandStandaloneWorkspace({ brandSlug }: { brandSlug: string }) {
  const [brand, setBrand] = useState<HoldingBrandRecord | undefined>(() =>
    CORE_HOLDING_BRANDS.find((b) => b.slug.toLowerCase() === brandSlug.toLowerCase())
  );
  const [activeTab, setActiveTab] = useState<BrandTab>("IDENTITY_CATALOG");
  const [statusFilter, setStatusFilter] = useState<OrderDeliveryStatus | "ALL">("ALL");
  const [inspectedOrder, setInspectedOrder] = useState<ReadOnlyBrandOrder | null>(null);

  const logoInputRef = useRef<HTMLInputElement | null>(null);

  const initialBrand = brand;
  const [descriptionDraft, setDescriptionDraft] = useState<string>(
    () => initialBrand?.description ?? initialBrand?.taglineAr ?? ""
  );
  const [taglineDraft, setTaglineDraft] = useState<string>(
    () => initialBrand?.taglineAr ?? ""
  );
  const [dimensionsDraft, setDimensionsDraft] = useState<string>(
    () =>
      initialBrand?.extractedDimensions ??
      extractDetailsFromBrandDescription(
        initialBrand?.description ?? initialBrand?.taglineAr ?? ""
      ).dimensions
  );
  const [notesDraft, setNotesDraft] = useState<string>(
    () =>
      initialBrand?.extractedNotes ??
      extractDetailsFromBrandDescription(
        initialBrand?.description ?? initialBrand?.taglineAr ?? ""
      ).keyNotes
  );
  const [manualOverrides, setManualOverrides] = useState<{
    tagline: boolean;
    dimensions: boolean;
    notes: boolean;
  }>({ tagline: false, dimensions: false, notes: false });
  const [profileSavedToast, setProfileSavedToast] = useState(false);

  const [prevBrandSlug, setPrevBrandSlug] = useState(brandSlug);
  if (prevBrandSlug !== brandSlug) {
    setPrevBrandSlug(brandSlug);
    const nextBrand = findBrandBySlug(brandSlug);
    setBrand(nextBrand);
    setActiveTab("IDENTITY_CATALOG");
    setStatusFilter("ALL");
    setInspectedOrder(null);
    const nextDesc = nextBrand?.description ?? nextBrand?.taglineAr ?? "";
    const parsed = extractDetailsFromBrandDescription(nextDesc);
    setDescriptionDraft(nextDesc);
    setTaglineDraft(nextBrand?.taglineAr ?? parsed.summarySnippet);
    setDimensionsDraft(nextBrand?.extractedDimensions ?? parsed.dimensions);
    setNotesDraft(nextBrand?.extractedNotes ?? parsed.keyNotes);
    setManualOverrides({ tagline: false, dimensions: false, notes: false });
    setProfileSavedToast(false);
  }

  useEffect(() => {
    const sync = () => {
      setBrand(findBrandBySlug(brandSlug));
    };
    sync();
    window.addEventListener(BRANDS_UPDATED_EVENT, sync);
    return () => window.removeEventListener(BRANDS_UPDATED_EVENT, sync);
  }, [brandSlug]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setInspectedOrder(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const orders = useMemo(() => (brand ? buildReadOnlyOrders(brand) : []), [brand]);
  const filteredOrders = useMemo(
    () =>
      statusFilter === "ALL"
        ? orders
        : orders.filter((o) => o.status === statusFilter),
    [orders, statusFilter]
  );

  if (!brand) {
    return (
      <div className="min-h-screen bg-[#121418] p-8 flex flex-col items-center justify-center text-center space-y-4 text-white">
        <div className="rounded-2xl bg-[#121418] border border-white/10 p-8 max-w-md space-y-4">
          <h1 className="text-lg font-bold text-[#EF4444]">العلامة التجارية غير موجودة</h1>
          <p className="text-xs text-slate-400">
            لم يتم العثور على العلامة التجارية المطلوبة ({brandSlug}).
          </p>
          <Link
            href="/holding"
            className="inline-flex items-center gap-2 rounded-xl bg-[#EF4444] px-4 py-2 text-xs font-bold text-white"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>العودة إلى بوابة الهولدينغ</span>
          </Link>
        </div>
      </div>
    );
  }

  const tabs: Array<{ id: BrandTab; labelAr: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: "IDENTITY_CATALOG", labelAr: "الهوية والكتالوج", icon: Tag },
    { id: "ORDERS_READONLY", labelAr: "طلبيات البراند (للقراءة فقط)", icon: PackageCheck },
    { id: "LEGAL_OMPIC", labelAr: "الوثائق القانونية OMPIC", icon: FileText },
    { id: "PRINT_VAULT", labelAr: "مكتبة المطبوعات والهوية", icon: Printer },
    { id: "QR_STUDIO", labelAr: "QR التغليف وصفحة الهبوط", icon: QrCode },
    { id: "PLANS", labelAr: "الخطط والأهداف", icon: Target },
  ];

  const urgentReturnsCount = orders.filter((o) => o.status === "RETOUR_URGENT").length;

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        updateBrandProfile(brand.slug, { logoDataUrl: reader.result });
      }
    };
    reader.readAsDataURL(file);
    if (logoInputRef.current) logoInputRef.current.value = "";
  };

  const handleResetLogo = () => {
    updateBrandProfile(brand.slug, { logoDataUrl: undefined });
  };

  const handleDescriptionChange = (val: string) => {
    setDescriptionDraft(val);
    const extracted = extractDetailsFromBrandDescription(val);
    if (!manualOverrides.tagline) {
      setTaglineDraft(extracted.summarySnippet);
    }
    if (!manualOverrides.dimensions) {
      setDimensionsDraft(extracted.dimensions);
    }
    if (!manualOverrides.notes) {
      setNotesDraft(extracted.keyNotes);
    }
  };

  const handleResyncFromDescription = () => {
    const extracted = extractDetailsFromBrandDescription(descriptionDraft);
    setTaglineDraft(extracted.summarySnippet);
    setDimensionsDraft(extracted.dimensions);
    setNotesDraft(extracted.keyNotes);
    setManualOverrides({ tagline: false, dimensions: false, notes: false });
  };

  const handleSaveDescriptionProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateBrandProfile(brand.slug, {
      description: descriptionDraft.trim(),
      taglineAr: taglineDraft.trim() || brand.taglineAr,
      extractedDimensions: dimensionsDraft.trim(),
      extractedNotes: notesDraft.trim(),
    });
    setProfileSavedToast(true);
    setTimeout(() => setProfileSavedToast(false), 2500);
  };

  return (
    <div className="min-h-screen bg-[#121418] p-4 sm:p-6 lg:p-8 space-y-6 text-white">
      {/* 1. CALM ERGONOMIC BRAND HEADER */}
      <div className="rounded-2xl bg-[#121418] border border-white/10 p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="relative group shrink-0">
              {brand.logoDataUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={brand.logoDataUrl}
                  alt={brand.name}
                  className="h-14 w-14 rounded-2xl object-cover border border-white/15 shrink-0 shadow-md"
                />
              ) : (
                <div
                  className="flex items-center justify-center h-14 w-14 rounded-2xl text-xl font-black shrink-0"
                  style={{
                    backgroundColor: `${brand.dotColor}20`,
                    color: brand.dotColor,
                    border: `1px solid ${brand.dotColor}50`,
                  }}
                >
                  {brand.logoInitials}
                </div>
              )}
              <input
                ref={logoInputRef}
                type="file"
                accept="image/*"
                onChange={handleLogoUpload}
                className="hidden"
              />
              {brand.logoDataUrl && (
                <button
                  type="button"
                  onClick={handleResetLogo}
                  title="استرجاع الشعار الافتراضي"
                  className="absolute -top-1.5 -end-1.5 h-5 w-5 rounded-full bg-[#121418] border border-white/20 text-slate-300 hover:text-[#EF4444] flex items-center justify-center cursor-pointer shadow"
                >
                  <X className="h-3 w-3" />
                </button>
              )}
            </div>
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="text-xl font-bold text-white tracking-tight">{brand.name}</h1>
                <span className="text-base font-bold text-slate-300" dir="rtl">
                  {brand.nameAr}
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-mono bg-white/5 border border-white/10 text-slate-300">
                  {brand.industry}
                </span>
                <button
                  type="button"
                  onClick={() => logoInputRef.current?.click()}
                  className="inline-flex items-center gap-1 rounded-full bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 hover:border-[#EF4444]/60 px-2.5 py-0.5 text-[11px] font-semibold text-slate-200 cursor-pointer transition-colors"
                >
                  <Upload className="h-3 w-3 text-[#EF4444]" />
                  <span>{brand.logoDataUrl ? "تغيير الشعار" : "رفع شعار"}</span>
                </button>
              </div>
              <p className="text-xs text-slate-400">
                {brand.tagline ? <>{brand.tagline} • </> : null}
                <span dir="rtl">{brand.taglineAr}</span>
              </p>
            </div>
          </div>

          {/* Front-Facing High-Signal Summary Pills */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="rounded-xl bg-white/[0.03] border border-white/10 px-4 py-2.5 text-xs">
              <span className="text-[10px] text-slate-400 block">سياسة الشحن (Ozon Express)</span>
              <span className="text-white font-semibold flex items-center gap-1.5 mt-0.5">
                <Truck className="h-3.5 w-3.5 text-slate-400" />
                <span>{brand.shippingRuleAr}</span>
              </span>
            </div>
            <div className="rounded-xl bg-white/[0.03] border border-white/10 px-4 py-2.5 text-xs">
              <span className="text-[10px] text-slate-400 block">مسؤولة المتابعة (Suivi)</span>
              <span className="text-white font-semibold flex items-center gap-1.5 mt-0.5">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
                <span>وداد بلعيسوي</span>
              </span>
            </div>
          </div>
        </div>

        {/* Clean Tab Bar */}
        <div className="flex items-center gap-2 pt-3 border-t border-white/10 overflow-x-auto">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                  isActive
                    ? "bg-[#EF4444] text-white shadow-sm"
                    : "bg-white/[0.03] border border-white/10 text-slate-400 hover:text-white hover:border-white/20"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{tab.labelAr}</span>
                {tab.id === "ORDERS_READONLY" && urgentReturnsCount > 0 && (
                  <span
                    className={`px-1.5 py-0.5 rounded-full text-[10px] font-mono tabular-nums ${
                      isActive ? "bg-white text-[#EF4444]" : "bg-[#EF4444]/20 text-[#EF4444]"
                    }`}
                  >
                    {urgentReturnsCount}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* TAB 1: IDENTITY & ISOLATED CATALOG SPECS (READ-ONLY) */}
      {activeTab === "IDENTITY_CATALOG" && (
        <div className="space-y-6">
          {/* Brand Description & Auto-Extracted Details */}
          <form
            onSubmit={handleSaveDescriptionProfile}
            className="rounded-2xl bg-[#121418] border border-white/10 p-6 space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3">
              <div>
                <h2 className="text-sm font-bold text-white">
                  وصف العلامة التجارية والبيانات المستخلصة تلقائياً (Description)
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  كتابة أو تعديل الوصف يستخرج تلقائياً المقاسات، الملخص التعريفي، والملاحظات الرئيسية
                </p>
              </div>
              <div className="flex items-center gap-2">
                {profileSavedToast && (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-400">
                    <Check className="h-3.5 w-3.5" />
                    <span>تم الحفظ والمزامنة</span>
                  </span>
                )}
                <button
                  type="button"
                  onClick={handleResyncFromDescription}
                  className="inline-flex items-center gap-1 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 px-3 py-1.5 text-[11px] font-semibold text-slate-300 hover:text-white cursor-pointer"
                >
                  <RotateCcw className="h-3 w-3" />
                  <span>إعادة الاستخلاص</span>
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#EF4444] hover:bg-[#DC2626] px-4 py-1.5 text-xs font-bold text-white cursor-pointer"
                >
                  <Save className="h-3.5 w-3.5" />
                  <span>حفظ الوصف</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
              <div className="lg:col-span-5">
                <label className="block text-[11px] font-bold text-slate-300 mb-1.5">
                  وصف البراند (Description)
                </label>
                <textarea
                  rows={4}
                  value={descriptionDraft}
                  onChange={(e) => handleDescriptionChange(e.target.value)}
                  placeholder="مثال: الملاحف الصحراوية الأصيلة بمقاس 4.50m × 1.50m، قطن 100% مع كريستال ثابت، توصيل سريع عبر Ozon Express..."
                  className="w-full rounded-xl bg-white/[0.02] border border-white/10 px-3.5 py-2.5 text-xs text-white placeholder:text-slate-500 focus:border-[#EF4444] focus:outline-none transition-colors leading-relaxed"
                />
              </div>

              <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="sm:col-span-2">
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-[11px] font-bold text-slate-300">
                      الملخص / الشعار النصي (Tagline)
                    </label>
                    <span className="text-[10px] font-mono text-emerald-400">
                      {manualOverrides.tagline ? "تعديل يدوي" : "مستخلص تلقائياً"}
                    </span>
                  </div>
                  <input
                    value={taglineDraft}
                    onChange={(e) => {
                      setManualOverrides((prev) => ({ ...prev, tagline: true }));
                      setTaglineDraft(e.target.value);
                    }}
                    className="w-full rounded-xl bg-white/[0.02] border border-white/10 px-3 py-2 text-xs text-white focus:border-[#EF4444] focus:outline-none"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-[11px] font-bold text-slate-300">
                      المقاسات المستخلصة (Dimensions)
                    </label>
                    <span className="text-[10px] font-mono text-emerald-400">
                      {manualOverrides.dimensions ? "يدوي" : "تلقائي"}
                    </span>
                  </div>
                  <input
                    dir="ltr"
                    value={dimensionsDraft}
                    onChange={(e) => {
                      setManualOverrides((prev) => ({ ...prev, dimensions: true }));
                      setDimensionsDraft(e.target.value);
                    }}
                    placeholder="4.50m × 1.50m"
                    className="w-full rounded-xl bg-white/[0.02] border border-white/10 px-3 py-2 text-xs font-mono tabular-nums text-white focus:border-[#EF4444] focus:outline-none"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-[11px] font-bold text-slate-300">
                      ملاحظات ومواصفات رئيسية (Key Notes)
                    </label>
                    <span className="text-[10px] font-mono text-emerald-400">
                      {manualOverrides.notes ? "يدوي" : "تلقائي"}
                    </span>
                  </div>
                  <input
                    value={notesDraft}
                    onChange={(e) => {
                      setManualOverrides((prev) => ({ ...prev, notes: true }));
                      setNotesDraft(e.target.value);
                    }}
                    placeholder="قطن 100% • توصيل Ozon Express"
                    className="w-full rounded-xl bg-white/[0.02] border border-white/10 px-3 py-2 text-xs text-white focus:border-[#EF4444] focus:outline-none"
                  />
                </div>
              </div>
            </div>
          </form>

          {/* Catalog Grid */}
          <div className="rounded-2xl bg-[#121418] border border-white/10 p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
            <div>
              <h2 className="text-sm font-bold text-white">
                كتالوج ومواصفات {brand.name} ({brand.nameAr})
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                الأسماء المعتمدة، المقاسات القياسية، وأسعار الجملة والتجزئة
              </p>
            </div>
            <span className="text-xs font-mono text-slate-300 bg-white/[0.03] border border-white/10 px-3 py-1 rounded-full tabular-nums">
              {brand.products.length} SKUs
            </span>
          </div>

          <StaggeredContainer className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {brand.products.map((product) => (
              <StaggeredItem
                key={product.sku}
                className="rounded-2xl bg-white/[0.02] border border-white/10 hover:border-white/25 p-5 space-y-4 flex flex-col justify-between transition-colors"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      dir="ltr"
                      className="px-2 py-0.5 rounded text-[11px] font-mono font-semibold bg-white/5 text-slate-300 border border-white/10 tabular-nums"
                    >
                      {product.sku}
                    </span>
                    <span className="px-2 py-0.5 rounded text-[10px] font-semibold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20">
                      نشط بالكتالوج
                    </span>
                  </div>

                  <div>
                    <h3 className="text-sm font-bold text-white">{product.name}</h3>
                    <p className="text-xs font-medium text-slate-300 mt-0.5" dir="rtl">
                      {product.nameAr}
                    </p>
                  </div>

                  <div className="flex items-center justify-between rounded-xl bg-[#121418] border border-white/10 px-3 py-2 text-xs">
                    <span className="text-slate-400">المقاس / الأبعاد:</span>
                    <span dir="ltr" className="font-mono font-semibold text-white tabular-nums">
                      {product.dimensions}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 p-3 rounded-xl bg-[#121418] border border-white/10 text-xs">
                    <div>
                      <span className="text-[10px] text-slate-400 block">سعر الجملة</span>
                      <span dir="ltr" className="text-sm font-bold text-emerald-400 font-mono tabular-nums inline-block mt-0.5">
                        {product.wholesalePriceMAD} MAD
                      </span>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 block">سعر التجزئة</span>
                      <span dir="ltr" className="text-sm font-bold text-white font-mono tabular-nums inline-block mt-0.5">
                        {product.retailPriceMAD} MAD
                      </span>
                    </div>
                  </div>

                  {product.notes && (
                    <p className="text-[11px] text-slate-400 flex items-center gap-1.5">
                      <Sparkles className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                      <span>{product.notes}</span>
                    </p>
                  )}
                </div>
              </StaggeredItem>
            ))}
          </StaggeredContainer>
          </div>
        </div>
      )}

      {/* TAB 2: READ-ONLY BRAND ORDERS VIEW (OZON EXPRESS + COORDINATION) */}
      {activeTab === "ORDERS_READONLY" && (
        <div className="rounded-2xl bg-[#121418] border border-white/10 p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
            <div>
              <h2 className="text-sm font-bold text-white">
                سجل طلبيات {brand.name} (للقراءة والمتابعة فقط)
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                تتبع حالات <span dir="ltr" className="font-mono">Ozon Express</span> وتنسيق الموزع والعميل تحت إشراف وداد بلعيسوي
              </p>
            </div>

            {/* Status Filter Pills */}
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  { id: "ALL", label: "الكل" },
                  { id: "EN_TRANSIT_OZON", label: "في الطريق (Ozon)" },
                  { id: "COORDINATION_LIVREUR", label: "تنسيق الموزع" },
                  { id: "LIVRE", label: "تم التسليم" },
                  { id: "RETOUR_URGENT", label: "مرتجع عاجل" },
                ] as const
              ).map((f) => {
                const active = statusFilter === f.id;
                const isUrgent = f.id === "RETOUR_URGENT";
                return (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setStatusFilter(f.id)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-colors cursor-pointer ${
                      active
                        ? isUrgent
                          ? "bg-[#EF4444] text-white"
                          : "bg-white text-[#121418] font-bold"
                        : "bg-white/[0.03] border border-white/10 text-slate-400 hover:text-white"
                    }`}
                  >
                    {f.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="overflow-x-auto rounded-xl border border-white/10">
            <table className="w-full text-start text-xs">
              <thead className="bg-white/[0.03] text-slate-400 border-b border-white/10">
                <tr>
                  <th className="px-4 py-3 text-start font-semibold">رقم الطلب / Ozon</th>
                  <th className="px-4 py-3 text-start font-semibold">العميل والمدينة</th>
                  <th className="px-4 py-3 text-start font-semibold">الهاتف</th>
                  <th className="px-4 py-3 text-start font-semibold">المبلغ COD</th>
                  <th className="px-4 py-3 text-start font-semibold">الحالة والتنسيق</th>
                  <th className="px-4 py-3 text-end font-semibold">تفاصيل</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {filteredOrders.map((ord) => {
                  const badge = STATUS_BADGE_MAP[ord.status];
                  return (
                    <tr
                      key={ord.orderNumber}
                      onClick={() => setInspectedOrder(ord)}
                      className="hover:bg-white/[0.03] transition-colors cursor-pointer"
                    >
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <div dir="ltr" className="font-mono font-bold text-white tabular-nums">
                          {ord.orderNumber}
                        </div>
                        <div dir="ltr" className="font-mono text-[11px] text-slate-400 tabular-nums">
                          {ord.ozonTracking}
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="font-semibold text-white">{ord.customerName}</div>
                        <div className="text-[11px] text-slate-400">{ord.city}</div>
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <span dir="ltr" className="font-mono text-slate-300 tabular-nums">
                          {ord.phone}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <span dir="ltr" className="font-mono font-bold text-white tabular-nums">
                          {ord.codAmountMAD} MAD
                        </span>
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-medium border ${badge.cls}`}
                        >
                          {badge.labelAr}
                        </span>
                        <div className="text-[11px] text-slate-400 mt-1 line-clamp-1">
                          {ord.coordinationNote}
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-end whitespace-nowrap">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setInspectedOrder(ord);
                          }}
                          className="inline-flex items-center gap-1 rounded-lg bg-white/[0.04] border border-white/10 hover:border-white/30 px-2.5 py-1.5 text-[11px] text-white cursor-pointer"
                        >
                          <Eye className="h-3.5 w-3.5 text-slate-300" />
                          <span>معاينة</span>
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: LEGAL & OMPIC PDF DOCUMENTS */}
      {activeTab === "LEGAL_OMPIC" && (
        <BrandLegalDocumentsPanel
          key={brand.slug}
          brandId={brand.slug}
          brandName={brand.name}
          brandNameAr={brand.nameAr}
        />
      )}

      {/* TAB 4: BRAND PRINT & STATIONERY ASSETS VAULT */}
      {activeTab === "PRINT_VAULT" && (
        <BrandPrintAssetsPanel
          key={brand.slug}
          brandSlug={brand.slug}
          brandName={brand.name}
          brandNameAr={brand.nameAr}
        />
      )}

      {/* TAB 5: BRAND QR STUDIO, INSERT CARD & LANDING PAGE BUILDER */}
      {activeTab === "QR_STUDIO" && <BrandQrStudioPanel key={brand.slug} brand={brand} />}

      {/* TAB 6: BRAND PLANS & OPERATIONAL TARGETS */}
      {activeTab === "PLANS" && (
        <div className="rounded-2xl bg-[#121418] border border-white/10 p-6 space-y-6">
          <div className="border-b border-white/10 pb-4">
            <h2 className="text-sm font-bold text-white">
              خطة التشغيل والأهداف الاستراتيجية — {brand.name}
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              مؤشرات الأداء المستهدفة ومستويات الخدمة اللوجستية المعتمدة
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="rounded-xl bg-white/[0.02] border border-white/10 p-4 space-y-1.5">
              <span className="text-xs text-slate-400">
                زمن التسليم المستهدف (<span dir="ltr" className="font-mono">Ozon Express</span>)
              </span>
              <div dir="ltr" className="text-lg font-mono font-bold text-white tabular-nums">
                48h - 72h
              </div>
              <p className="text-[11px] text-slate-400">مع تفعيل حق المعاينة عند الاستلام</p>
            </div>
            <div className="rounded-xl bg-white/[0.02] border border-white/10 p-4 space-y-1.5">
              <span className="text-xs text-slate-400">
                نسبة التسليم المستهدفة (<span dir="ltr" className="font-mono">Delivery Rate</span>)
              </span>
              <div dir="ltr" className="text-lg font-mono font-bold text-emerald-400 tabular-nums">
                &ge; 88.0%
              </div>
              <p className="text-[11px] text-slate-400">تنسيق يومي مستمر من فريق المتابعة</p>
            </div>
            <div className="rounded-xl bg-white/[0.02] border border-white/10 p-4 space-y-1.5">
              <span className="text-xs text-slate-400">نقطة الاتصال والتتبع</span>
              <div className="text-lg font-bold text-white">وداد بلعيسوي</div>
              <p className="text-[11px] text-slate-400">متابعة الموزعين ومعالجة المرتجعات</p>
            </div>
          </div>

          {/* Strategic Plans & Milestones */}
          <div className="pt-4 border-t border-white/10 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-bold text-white">
                  الخطط الاستراتيجية ومعالم التنفيذ — {brand.nameAr}
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  خارطة الطريق التشغيلية لتحسين جودة التوصيل، الهوية البصرية، وحماية العلامة التجارية
                </p>
              </div>
              <span className="px-3 py-1 rounded-full text-[11px] font-mono bg-white/[0.03] border border-white/10 text-slate-300 tabular-nums">
                3 مسارات نشطة
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="rounded-xl bg-white/[0.02] border border-white/10 p-4 flex flex-col justify-between gap-3">
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                      قيد التنفيذ
                    </span>
                    <span dir="ltr" className="text-[11px] font-mono text-slate-400 tabular-nums">
                      Q4 2026
                    </span>
                  </div>
                  <h4 className="text-xs font-bold text-white">
                    ضبط جودة التغليف وبطاقات الهدايا
                  </h4>
                  <p className="text-[11px] text-slate-400 leading-relaxed">
                    اعتماد بطاقات التغليف (<span dir="ltr" className="font-mono">85×55mm</span>) ورموز الـ <span dir="ltr" className="font-mono">QR</span> المرتبطة بصفحة الهبوط في جميع الشحنات الصادرة.
                  </p>
                </div>
                <div className="pt-2.5 border-t border-white/10 flex items-center justify-between text-[11px]">
                  <span className="text-slate-400">المعيار المستهدف:</span>
                  <span dir="ltr" className="font-mono font-bold text-white tabular-nums">100%</span>
                </div>
              </div>

              <div className="rounded-xl bg-white/[0.02] border border-white/10 p-4 flex flex-col justify-between gap-3">
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-amber-500/15 text-amber-300 border border-amber-500/30">
                      أولوية قصوى
                    </span>
                    <span dir="ltr" className="text-[11px] font-mono text-slate-400 tabular-nums">
                      يومي
                    </span>
                  </div>
                  <h4 className="text-xs font-bold text-white">
                    تقليص المرتجعات وتنسيق الموزعين
                  </h4>
                  <p className="text-[11px] text-slate-400 leading-relaxed">
                    مراجعة استباقية للطلبيات العالقة مع <span dir="ltr" className="font-mono">Ozon Express</span> وتدخل فوري بإشراف وداد بلعيسوي قبل تجاوز <span dir="ltr" className="font-mono tabular-nums">48h</span>.
                  </p>
                </div>
                <div className="pt-2.5 border-t border-white/10 flex items-center justify-between text-[11px]">
                  <span className="text-slate-400">سقف المرتجعات:</span>
                  <span dir="ltr" className="font-mono font-bold text-emerald-400 tabular-nums">&le; 12.0%</span>
                </div>
              </div>

              <div className="rounded-xl bg-white/[0.02] border border-white/10 p-4 flex flex-col justify-between gap-3">
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-sky-500/15 text-sky-300 border border-sky-500/30">
                      مكتمل ومستمر
                    </span>
                    <span dir="ltr" className="text-[11px] font-mono text-slate-400 tabular-nums">
                      OMPIC / RC
                    </span>
                  </div>
                  <h4 className="text-xs font-bold text-white">
                    توثيق الملكية الفكرية وقنوات التواصل
                  </h4>
                  <p className="text-[11px] text-slate-400 leading-relaxed">
                    حفظ شهادات <span dir="ltr" className="font-mono">OMPIC</span> وتحديث الروابط الرسمية السبع لـ <span className="text-white">{brand.name}</span> لضمان تجربة عملاء موثوقة.
                  </p>
                </div>
                <div className="pt-2.5 border-t border-white/10 flex items-center justify-between text-[11px]">
                  <span className="text-slate-400">تغطية القنوات:</span>
                  <span dir="ltr" className="font-mono font-bold text-white tabular-nums">7 / 7</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SLIDE-OVER ORDER INSPECTION DRAWER (READ-ONLY) */}
      {inspectedOrder && (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
        >
          <div
            onClick={() => setInspectedOrder(null)}
            className="fixed inset-0 bg-black/70 backdrop-blur-md animate-in fade-in duration-200"
          />
          <div className="relative z-10 w-full max-w-lg h-full bg-[#121418] border-s border-white/10 shadow-2xl flex flex-col overflow-hidden">
            <div className="p-5 border-b border-white/10 flex items-center justify-between">
              <div>
                <div dir="ltr" className="text-sm font-mono font-bold text-white tabular-nums">
                  {inspectedOrder.orderNumber}
                </div>
                <div dir="ltr" className="text-xs font-mono text-slate-400 tabular-nums">
                  Ozon Express: {inspectedOrder.ozonTracking}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setInspectedOrder(null)}
                className="p-2 rounded-xl bg-white/[0.04] border border-white/10 hover:border-white/30 text-slate-300 hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="p-5 space-y-4 overflow-y-auto flex-1 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-slate-400">حالة الشحنة:</span>
                <span
                  className={`px-3 py-1 rounded-full text-xs font-medium border ${
                    STATUS_BADGE_MAP[inspectedOrder.status].cls
                  }`}
                >
                  {STATUS_BADGE_MAP[inspectedOrder.status].labelAr}
                </span>
              </div>

              {inspectedOrder.status === "RETOUR_URGENT" && (
                <div className="flex items-start gap-2.5 rounded-xl border border-[#EF4444]/40 bg-[#EF4444]/10 p-3 text-[#EF4444]">
                  <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
                  <span>تنبيه عاجل: تتطلب هذه الشحنة تواصلاً فورياً لتفادي الإرجاع للمستودع.</span>
                </div>
              )}

              <div className="rounded-xl bg-white/[0.02] border border-white/10 p-4 space-y-3">
                <div className="flex items-center gap-2 text-white font-semibold">
                  <UserCheck className="h-4 w-4 text-slate-400" />
                  <span>{inspectedOrder.customerName}</span>
                </div>
                <div className="flex items-center gap-2 text-slate-300">
                  <Phone className="h-4 w-4 text-slate-400" />
                  <span dir="ltr" className="font-mono tabular-nums">
                    {inspectedOrder.phone}
                  </span>
                </div>
                <div className="flex items-start gap-2 text-slate-300">
                  <MapPin className="h-4 w-4 text-slate-400 shrink-0 mt-0.5" />
                  <span>
                    {inspectedOrder.city} — {inspectedOrder.address}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-slate-300">
                  <Clock className="h-4 w-4 text-slate-400" />
                  <span>
                    التاريخ المتوقع:{" "}
                    <span dir="ltr" className="font-mono tabular-nums">
                      {inspectedOrder.etaDate}
                    </span>
                  </span>
                </div>
              </div>

              <div className="rounded-xl bg-white/[0.02] border border-white/10 p-4 space-y-2">
                <span className="text-slate-400 block">المنتجات المطلوبة والمبلغ:</span>
                <div className="text-white font-semibold">{inspectedOrder.itemsSummary}</div>
                <div className="pt-2 border-t border-white/10 flex justify-between items-center">
                  <span className="text-slate-400">المبلغ الإجمالي (COD):</span>
                  <span dir="ltr" className="text-base font-mono font-bold text-white tabular-nums">
                    {inspectedOrder.codAmountMAD} MAD
                  </span>
                </div>
              </div>

              <div className="rounded-xl bg-white/[0.02] border border-white/10 p-4 space-y-2">
                <span className="text-slate-400 block">ملاحظات التنسيق (المتابعة والموزع):</span>
                <p className="text-slate-200 leading-relaxed">{inspectedOrder.coordinationNote}</p>
                <div className="text-[11px] text-slate-400 pt-1">
                  المشرفة المسؤولة: <strong className="text-white">{inspectedOrder.suiviAgent}</strong>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
