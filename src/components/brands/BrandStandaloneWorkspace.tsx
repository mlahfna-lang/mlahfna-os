"use client";

import React, { useState, useEffect, useMemo, useRef } from "react";
import Link from "next/link";
import {
  Tag,
  ShieldCheck,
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
  Plus,
  Trash2,
  CalendarClock,
} from "lucide-react";
import {
  BRAND_PLAN_STATUS_META,
  BRANDS_UPDATED_EVENT,
  CORE_HOLDING_BRANDS,
  addBrandStrategicPlan,
  extractDetailsFromBrandDescription,
  findBrandBySlug,
  getBrandStrategicPlans,
  removeBrandStrategicPlan,
  toggleBrandStrategicPlanStatus,
  updateBrandProfile,
  type BrandStrategicPlan,
  type BrandStrategicPlanStatus,
  type HoldingBrandRecord,
} from "@/lib/brands/holding-brands-store";
import { BrandLegalDocumentsPanel } from "@/features/holding/components/BrandLegalDocumentsPanel";
import { BrandQrStudioPanel } from "@/components/brands/BrandQrStudioPanel";
import { BrandPrintAssetsPanel } from "@/components/brands/BrandPrintAssetsPanel";
import { BrandDailyDashboardPanel } from "@/components/brands/BrandDailyDashboardPanel";

type BrandTab =
  | "IDENTITY"
  | "DAILY_DASHBOARD"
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
    cls: "bg-[#5483B3]/15 text-[#5483B3] border-[#EF4444]/40",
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
  const [activeTab, setActiveTab] = useState<BrandTab>("IDENTITY");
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
  const [notesDraft, setNotesDraft] = useState<string>(
    () =>
      initialBrand?.extractedNotes ??
      extractDetailsFromBrandDescription(
        initialBrand?.description ?? initialBrand?.taglineAr ?? ""
      ).keyNotes
  );
  const [manualOverrides, setManualOverrides] = useState<{
    tagline: boolean;
    notes: boolean;
  }>({ tagline: false, notes: false });
  const [profileSavedToast, setProfileSavedToast] = useState(false);

  // Per-brand Strategic Plans state
  const [strategicPlans, setStrategicPlans] = useState<BrandStrategicPlan[]>(() =>
    getBrandStrategicPlans(brandSlug, initialBrand?.name ?? brandSlug)
  );
  const [planModalOpen, setPlanModalOpen] = useState(false);
  const [planTitle, setPlanTitle] = useState("");
  const [planDesc, setPlanDesc] = useState("");
  const [planStatus, setPlanStatus] = useState<BrandStrategicPlanStatus>("in_progress");
  const [planTarget, setPlanTarget] = useState("");

  const [prevBrandSlug, setPrevBrandSlug] = useState(brandSlug);
  if (prevBrandSlug !== brandSlug) {
    setPrevBrandSlug(brandSlug);
    const nextBrand = findBrandBySlug(brandSlug);
    setBrand(nextBrand);
    setActiveTab("IDENTITY");
    setStatusFilter("ALL");
    setInspectedOrder(null);
    const nextDesc = nextBrand?.description ?? nextBrand?.taglineAr ?? "";
    const parsed = extractDetailsFromBrandDescription(nextDesc);
    setDescriptionDraft(nextDesc);
    setTaglineDraft(nextBrand?.taglineAr ?? parsed.summarySnippet);
    setNotesDraft(nextBrand?.extractedNotes ?? parsed.keyNotes);
    setManualOverrides({ tagline: false, notes: false });
    setProfileSavedToast(false);
    setStrategicPlans(getBrandStrategicPlans(brandSlug, nextBrand?.name ?? brandSlug));
    setPlanModalOpen(false);
    setPlanTitle("");
    setPlanDesc("");
    setPlanStatus("in_progress");
    setPlanTarget("");
  }

  useEffect(() => {
    const sync = () => {
      const next = findBrandBySlug(brandSlug);
      setBrand(next);
      setStrategicPlans(getBrandStrategicPlans(brandSlug, next?.name ?? brandSlug));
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
          <h1 className="text-lg font-bold text-[#5483B3]">العلامة التجارية غير موجودة</h1>
          <p className="text-xs text-slate-400">
            لم يتم العثور على العلامة التجارية المطلوبة ({brandSlug}).
          </p>
          <Link
            href="/holding"
            className="inline-flex items-center gap-2 rounded-xl bg-[#5483B3] px-4 py-2 text-xs font-bold text-white"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>العودة إلى بوابة الهولدينغ</span>
          </Link>
        </div>
      </div>
    );
  }

  const tabs: Array<{ id: BrandTab; labelAr: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: "IDENTITY", labelAr: "الهوية والوصف", icon: Tag },
    { id: "DAILY_DASHBOARD", labelAr: "لوحة اليوم والتقارير PDF", icon: CalendarClock },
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
    if (!manualOverrides.notes) {
      setNotesDraft(extracted.keyNotes);
    }
  };

  const handleResyncFromDescription = () => {
    const extracted = extractDetailsFromBrandDescription(descriptionDraft);
    setTaglineDraft(extracted.summarySnippet);
    setNotesDraft(extracted.keyNotes);
    setManualOverrides({ tagline: false, notes: false });
  };

  const handleSaveDescriptionProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateBrandProfile(brand.slug, {
      description: descriptionDraft.trim(),
      taglineAr: taglineDraft.trim() || brand.taglineAr,
      extractedNotes: notesDraft.trim(),
    });
    setProfileSavedToast(true);
    setTimeout(() => setProfileSavedToast(false), 2500);
  };

  const handleAddStrategicPlan = (e: React.FormEvent) => {
    e.preventDefault();
    if (!planTitle.trim()) return;
    const newPlan: BrandStrategicPlan = {
      id: `plan-${brand.slug}-${Date.now()}`,
      title: planTitle.trim(),
      description: planDesc.trim() || "خطة تشغيلية مخصصة للعلامة التجارية.",
      status: planStatus,
      targetNote: planTarget.trim() || undefined,
      createdAt: new Date().toISOString().slice(0, 10),
    };
    const updated = addBrandStrategicPlan(brand.slug, brand.name, newPlan);
    setStrategicPlans(updated);
    setPlanTitle("");
    setPlanDesc("");
    setPlanStatus("in_progress");
    setPlanTarget("");
    setPlanModalOpen(false);
  };

  const handleTogglePlanStatus = (planId: string) => {
    const updated = toggleBrandStrategicPlanStatus(brand.slug, brand.name, planId);
    setStrategicPlans(updated);
  };

  const handleDeletePlan = (planId: string) => {
    const updated = removeBrandStrategicPlan(brand.slug, brand.name, planId);
    setStrategicPlans(updated);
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
                  className="absolute -top-1.5 -end-1.5 h-5 w-5 rounded-full bg-[#121418] border border-white/20 text-slate-300 hover:text-[#5483B3] flex items-center justify-center cursor-pointer shadow"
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
                  className="inline-flex items-center gap-1 rounded-full bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 hover:border-[#5483B3]/60 px-2.5 py-0.5 text-[11px] font-semibold text-slate-200 cursor-pointer transition-colors"
                >
                  <Upload className="h-3 w-3 text-[#5483B3]" />
                  <span>{brand.logoDataUrl ? "تغيير الشعار" : "رفع شعار"}</span>
                </button>
              </div>
              <p className="text-xs text-slate-400">
                {brand.tagline ? <>{brand.tagline} • </> : null}
                <span dir="rtl">{brand.taglineAr}</span>
              </p>
            </div>
          </div>

          {/* Front-Facing High-Signal Summary Pill */}
          <div className="flex flex-wrap items-center gap-3">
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
                    ? "bg-[#5483B3] text-white shadow-sm"
                    : "bg-white/[0.03] border border-white/10 text-slate-400 hover:text-white hover:border-white/20"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{tab.labelAr}</span>
                {tab.id === "ORDERS_READONLY" && urgentReturnsCount > 0 && (
                  <span
                    className={`px-1.5 py-0.5 rounded-full text-[10px] font-mono tabular-nums ${
                      isActive ? "bg-white text-[#5483B3]" : "bg-[#5483B3]/20 text-[#5483B3]"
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

      {/* TAB 1: BRAND IDENTITY & DESCRIPTION */}
      {activeTab === "IDENTITY" && (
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
                  كتابة أو تعديل الوصف يستخرج تلقائياً الملخص التعريفي والملاحظات الرئيسية للهوية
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
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#5483B3] hover:bg-[#7DA0CA] px-4 py-1.5 text-xs font-bold text-white cursor-pointer"
                >
                  <Save className="h-3.5 w-3.5" />
                  <span>حفظ الوصف</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
              <div className="lg:col-span-6">
                <label className="block text-[11px] font-bold text-slate-300 mb-1.5">
                  وصف البراند (Description)
                </label>
                <textarea
                  rows={4}
                  value={descriptionDraft}
                  onChange={(e) => handleDescriptionChange(e.target.value)}
                  placeholder="أدخل نبذة عن هوية العلامة التجارية، رسالتها، ومجال تميزها..."
                  className="w-full rounded-xl bg-white/[0.02] border border-white/10 px-3.5 py-2.5 text-xs text-white placeholder:text-slate-500 focus:border-[#5483B3] focus:outline-none transition-colors leading-relaxed"
                />
              </div>

              <div className="lg:col-span-6 space-y-3">
                <div>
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
                    className="w-full rounded-xl bg-white/[0.02] border border-white/10 px-3 py-2 text-xs text-white focus:border-[#5483B3] focus:outline-none"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-[11px] font-bold text-slate-300">
                      ملاحظات الهوية الرئيسية (Key Notes)
                    </label>
                    <span className="text-[10px] font-mono text-emerald-400">
                      {manualOverrides.notes ? "تعديل يدوي" : "مستخلص تلقائياً"}
                    </span>
                  </div>
                  <input
                    value={notesDraft}
                    onChange={(e) => {
                      setManualOverrides((prev) => ({ ...prev, notes: true }));
                      setNotesDraft(e.target.value);
                    }}
                    placeholder="تغليف فاخر • هوية متكاملة"
                    className="w-full rounded-xl bg-white/[0.02] border border-white/10 px-3 py-2 text-xs text-white focus:border-[#5483B3] focus:outline-none"
                  />
                </div>
              </div>
            </div>
          </form>

          {/* Brand Identity Summary Cards */}
          <div className="rounded-2xl bg-[#121418] border border-white/10 p-6 space-y-4">
            <div className="border-b border-white/10 pb-3">
              <h2 className="text-sm font-bold text-white">
                بطاقة الهوية المعتمدة — {brand.name} ({brand.nameAr})
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                بيانات الهوية المعزولة الخاصة بالعلامة التجارية ضمن مجموعة ملاحفنا القابضة
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="rounded-xl bg-white/[0.02] border border-white/10 p-4 space-y-1">
                <span className="text-[11px] text-slate-400 block">الاسم الرسمي والمجال</span>
                <div className="text-sm font-bold text-white">
                  {brand.name} — <span dir="rtl">{brand.nameAr}</span>
                </div>
                <p className="text-xs text-slate-400">{brand.industry}</p>
              </div>

              <div className="rounded-xl bg-white/[0.02] border border-white/10 p-4 space-y-1">
                <span className="text-[11px] text-slate-400 block">الرابط العام (Landing Page)</span>
                <Link
                  href={`/b/${brand.slug}`}
                  target="_blank"
                  dir="ltr"
                  className="inline-block text-sm font-mono font-bold text-[#5483B3] hover:underline"
                >
                  /b/{brand.slug}
                </Link>
                <p className="text-xs text-slate-400">بطاقة تواصل مستقلة جاهزة للـ QR</p>
              </div>

              <div className="rounded-xl bg-white/[0.02] border border-white/10 p-4 space-y-1">
                <span className="text-[11px] text-slate-400 block">الإشراف والمتابعة</span>
                <div className="text-sm font-bold text-white">وداد بلعيسوي</div>
                <p className="text-xs text-slate-400">متابعة الجودة وخدمة العملاء</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: DAILY BRAND DASHBOARD & MIDNIGHT 00:00 PDF ARCHIVE */}
      {activeTab === "DAILY_DASHBOARD" && (
        <BrandDailyDashboardPanel key={brand.slug} brand={brand} />
      )}

      {/* TAB 3: READ-ONLY BRAND ORDERS VIEW (OZON EXPRESS + COORDINATION) */}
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
                          ? "bg-[#5483B3] text-white"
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
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-bold text-white">
                  الخطط الاستراتيجية ومعالم التنفيذ — {brand.nameAr}
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  خارطة الطريق التشغيلية لتحسين جودة التوصيل، الهوية البصرية، وحماية العلامة التجارية
                </p>
              </div>
              <div className="flex items-center gap-2.5">
                <span className="px-3 py-1 rounded-full text-[11px] font-mono bg-white/[0.03] border border-white/10 text-slate-300 tabular-nums">
                  {strategicPlans.length} خطط
                </span>
                <button
                  type="button"
                  onClick={() => setPlanModalOpen(true)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#5483B3] hover:bg-[#7DA0CA] px-4 py-2 text-xs font-bold text-white cursor-pointer shadow-lg shadow-[#5483B3]/20 transition-colors"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>+ إضافة خطة جديدة</span>
                </button>
              </div>
            </div>

            {strategicPlans.length === 0 ? (
              <div className="rounded-xl border border-dashed border-white/10 p-8 text-center space-y-3">
                <p className="text-xs text-slate-400">
                  لا توجد خطط استراتيجية مسجلة لـ {brand.name} حالياً.
                </p>
                <button
                  type="button"
                  onClick={() => setPlanModalOpen(true)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 px-4 py-2 text-xs font-semibold text-white cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5 text-[#5483B3]" />
                  <span>إضافة أول خطة استراتيجية</span>
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {strategicPlans.map((plan) => {
                  const statusMeta = BRAND_PLAN_STATUS_META[plan.status];
                  return (
                    <div
                      key={plan.id}
                      className="rounded-xl bg-white/[0.02] border border-white/10 hover:border-white/25 p-4 flex flex-col justify-between gap-3 transition-colors"
                    >
                      <div className="space-y-2.5">
                        <div className="flex items-center justify-between gap-2">
                          <button
                            type="button"
                            onClick={() => handleTogglePlanStatus(plan.id)}
                            title="انقر لتغيير الحالة"
                            className={`px-2.5 py-0.5 rounded text-[10px] font-mono font-bold border cursor-pointer transition-opacity hover:opacity-85 ${statusMeta.badgeCls}`}
                          >
                            {statusMeta.labelAr}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeletePlan(plan.id)}
                            className="p-1 rounded-lg text-slate-400 hover:text-[#5483B3] hover:bg-white/[0.04] cursor-pointer transition-colors"
                            title="حذف الخطة"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>

                        <h4 className="text-xs font-bold text-white leading-snug">
                          {plan.title}
                        </h4>
                        <p className="text-[11px] text-slate-400 leading-relaxed">
                          {plan.description}
                        </p>
                      </div>

                      <div className="pt-2.5 border-t border-white/10 flex items-center justify-between gap-2 text-[11px]">
                        <span className="text-slate-400">المعيار / الموعد:</span>
                        <span
                          dir="ltr"
                          className="font-mono font-bold text-white tabular-nums truncate"
                        >
                          {plan.targetNote || plan.createdAt}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ADD STRATEGIC PLAN MODAL */}
      {planModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div
            onClick={() => setPlanModalOpen(false)}
            className="fixed inset-0 bg-black/75 backdrop-blur-md"
          />
          <form
            onSubmit={handleAddStrategicPlan}
            className="relative z-10 w-full max-w-lg rounded-2xl bg-[#121418] border border-white/15 p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div>
                <h3 className="text-sm font-bold text-white">
                  إضافة خطة استراتيجية جديدة — {brand.name}
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  تُحفظ هذه الخطة بشكل مستقل ضمن مساحة عمل {brand.nameAr}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPlanModalOpen(false)}
                className="p-1.5 rounded-xl bg-white/[0.04] border border-white/10 text-slate-300 hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-[11px] font-bold text-slate-300 mb-1">
                  عنوان الخطة *
                </label>
                <input
                  required
                  value={planTitle}
                  onChange={(e) => setPlanTitle(e.target.value)}
                  placeholder="مثال: إطلاق حملة التغليف الموسمي"
                  className="w-full rounded-xl bg-white/[0.02] border border-white/10 px-3 py-2 text-xs text-white placeholder:text-slate-500 focus:border-[#5483B3] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-300 mb-1">
                  تفاصيل / وصف الخطة
                </label>
                <textarea
                  rows={3}
                  value={planDesc}
                  onChange={(e) => setPlanDesc(e.target.value)}
                  placeholder="اشرح الخطوات التنفيذية والنتائج المنتظرة لهذه الخطة..."
                  className="w-full rounded-xl bg-white/[0.02] border border-white/10 px-3 py-2 text-xs text-white placeholder:text-slate-500 focus:border-[#5483B3] focus:outline-none leading-relaxed"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-300 mb-1">
                    الحالة
                  </label>
                  <select
                    value={planStatus}
                    onChange={(e) =>
                      setPlanStatus(e.target.value as BrandStrategicPlanStatus)
                    }
                    className="w-full rounded-xl bg-[#121418] border border-white/10 px-3 py-2 text-xs text-white focus:border-[#5483B3] focus:outline-none"
                  >
                    <option value="in_progress" className="bg-[#121418]">
                      قيد التنفيذ
                    </option>
                    <option value="scheduled" className="bg-[#121418]">
                      مجدولة
                    </option>
                    <option value="completed" className="bg-[#121418]">
                      مكتملة
                    </option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-300 mb-1">
                    المعيار / الموعد المستهدف (اختياري)
                  </label>
                  <input
                    dir="ltr"
                    value={planTarget}
                    onChange={(e) => setPlanTarget(e.target.value)}
                    placeholder="Q4 2026 • ≥ 90%"
                    className="w-full rounded-xl bg-white/[0.02] border border-white/10 px-3 py-2 text-xs font-mono tabular-nums text-white placeholder:text-slate-500 focus:border-[#5483B3] focus:outline-none"
                  />
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-white/10">
              <button
                type="button"
                onClick={() => setPlanModalOpen(false)}
                className="rounded-xl bg-white/[0.04] border border-white/10 px-4 py-2 text-xs font-semibold text-slate-300 hover:text-white cursor-pointer"
              >
                إلغاء
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#5483B3] hover:bg-[#7DA0CA] px-5 py-2 text-xs font-bold text-white cursor-pointer"
              >
                <Save className="h-3.5 w-3.5" />
                <span>حفظ الخطة</span>
              </button>
            </div>
          </form>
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
                <div className="flex items-start gap-2.5 rounded-xl border border-[#EF4444]/40 bg-[#5483B3]/10 p-3 text-[#5483B3]">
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
