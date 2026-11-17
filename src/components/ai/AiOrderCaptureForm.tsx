"use client";

import React, { useState } from "react";
import {
  ClipboardCheck,
  Plus,
  Trash2,
  AlertCircle,
  CheckCircle2,
  MessageCircle,
  Camera,
  Share2,
  Video,
  Store,
} from "lucide-react";
import {
  BRAND_AGENT_REGISTRY,
  BRAND_CATALOG_ITEMS,
  TIME_SLOTS,
  TIME_SLOT_LABELS,
  WHOLESALE_MIN_PIECES,
  getBrandShippingFeeMAD,
  type AiOrderCaptureResult,
  type BrandKey,
  type DeliveryTimeSlot,
  type SocialChannel,
} from "@/lib/ai/brand-agent-registry";

export type OmnichannelSource = SocialChannel | "POS";

interface OrderLine {
  sku: string;
  qty: number;
}

const CHANNEL_OPTIONS: Array<{
  id: OmnichannelSource;
  labelAr: string;
  dotColor: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: "WHATSAPP", labelAr: "واتساب", dotColor: "#25D366", icon: MessageCircle },
  { id: "INSTAGRAM", labelAr: "إنستغرام", dotColor: "#E1306C", icon: Camera },
  { id: "TIKTOK", labelAr: "تيك توك", dotColor: "#00F2FE", icon: Video },
  { id: "FACEBOOK", labelAr: "فيسبوك", dotColor: "#1877F2", icon: Share2 },
  { id: "MESSENGER", labelAr: "ميسنجر", dotColor: "#00B2FF", icon: MessageCircle },
  { id: "SNAPCHAT", labelAr: "سناب شات", dotColor: "#FFFC00", icon: ClipboardCheck },
  { id: "X", labelAr: "X", dotColor: "#FFFFFF", icon: Share2 },
  { id: "POS", labelAr: "نقطة بيع POS", dotColor: "#EF4444", icon: Store },
];

const inputCls =
  "w-full rounded-xl bg-[#121418] border border-white/15 px-3 py-2 text-xs text-white placeholder:text-slate-500 focus:border-[#EF4444] focus:outline-none transition-colors";

function tomorrowIso(): string {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return d.toISOString().slice(0, 10);
}

export function AiOrderCaptureForm({
  brand,
  channel: initialChannel = "WHATSAPP",
}: {
  brand: BrandKey;
  channel?: OmnichannelSource;
}) {
  const catalog = BRAND_CATALOG_ITEMS[brand] ?? [];
  const shippingFee = getBrandShippingFeeMAD(brand);

  const [activeChannel, setActiveChannel] = useState<OmnichannelSource>(initialChannel);
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [city, setCity] = useState("");
  const [address, setAddress] = useState("");
  const [deliveryDate, setDeliveryDate] = useState(tomorrowIso);
  const [timeSlot, setTimeSlot] = useState<DeliveryTimeSlot>("MATIN");
  const [exactTime, setExactTime] = useState("");
  const [note, setNote] = useState("");
  const [lines, setLines] = useState<OrderLine[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<AiOrderCaptureResult | null>(null);

  // Sync initialChannel if it changes externally
  const [prevChannelProp, setPrevChannelProp] = useState(initialChannel);
  if (prevChannelProp !== initialChannel) {
    setPrevChannelProp(initialChannel);
    setActiveChannel(initialChannel);
  }

  // Reset the cart when the brand changes so products never leak across brands.
  const [prevBrand, setPrevBrand] = useState(brand);
  if (prevBrand !== brand) {
    setPrevBrand(brand);
    setLines([]);
    setResult(null);
    setError(null);
  }

  if (catalog.length === 0) {
    return (
      <div className="rounded-xl bg-[#121418] border border-white/10 p-4 text-xs text-slate-300">
        <span className="font-bold text-white">{brand}</span>: ما كاينش لائحة أثمنة معتمدة لهاد البراند
        فالنظام. الطلبيات كتحتاج عرض ثمن (devis) من الفريق قبل التسجيل فـ CRM.
      </div>
    );
  }

  const priceFor = (sku: string, qty: number) => {
    const p = catalog.find((c) => c.sku === sku);
    if (!p) return 0;
    return qty >= WHOLESALE_MIN_PIECES && p.wholesalePriceMAD ? p.wholesalePriceMAD : p.retailPriceMAD;
  };

  const subtotal = lines.reduce((sum, l) => sum + priceFor(l.sku, l.qty) * l.qty, 0);
  const total = lines.length > 0 ? subtotal + (activeChannel === "POS" ? 0 : shippingFee) : 0;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setResult(null);
    if (lines.length === 0) {
      setError("اختر منتجاً واحداً على الأقل لإتمام الطلب.");
      return;
    }
    setIsSubmitting(true);
    try {
      const res = await fetch("/api/ai-agent/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          brand,
          channel: activeChannel,
          fullName,
          phone,
          city,
          address,
          deliveryDate,
          timeSlot,
          exactTime: timeSlot === "PRECIS" ? exactTime : undefined,
          note: note || undefined,
          items: lines,
        }),
      });
      const json = (await res.json()) as
        | { success: true; data: AiOrderCaptureResult }
        | { success: false; error: string };
      if (json.success) {
        setResult(json.data);
        setLines([]);
      } else {
        setError(json.error);
      }
    } catch {
      setError("تعذر الاتصال بالخادم الداخلي للـ CRM.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl bg-[#121418] border border-[#242F49] p-5 space-y-5 shadow-2xl"
    >
      {/* Header with Title and Channel Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#242F49] pb-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#EF4444]/15 border border-[#EF4444]/30 text-[#EF4444]">
            <ClipboardCheck className="h-4 w-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white">
              محرك تجميع الطلبيات الذكي فـ CRM ({brand})
            </h3>
            <p className="text-[11px] text-slate-400">
              تطبيق استمارة تجميع البيانات الـ 6 الإلزامية وتعيين المتابعة لـ وداد بلساوي
            </p>
          </div>
        </div>

        {/* Omnichannel Channel Picker */}
        <div className="flex flex-wrap items-center gap-1.5">
          {CHANNEL_OPTIONS.map((ch) => {
            const Icon = ch.icon;
            const isSelected = activeChannel === ch.id;
            return (
              <button
                key={ch.id}
                type="button"
                onClick={() => setActiveChannel(ch.id)}
                className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  isSelected
                    ? "bg-[#EF4444] text-white shadow-lg shadow-[#EF4444]/25"
                    : "bg-[#1B1E2F] border border-[#242F49] text-slate-300 hover:border-[#EF4444]/50 hover:text-white"
                }`}
              >
                <span
                  className="h-1.5 w-1.5 rounded-full shrink-0 shadow-sm"
                  style={{ backgroundColor: ch.dotColor }}
                />
                <Icon className="h-3 w-3" />
                <span>{ch.labelAr}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Product Catalog Quick Add */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-white flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-[#EF4444]" />
            <span>اختر المنتجات المطلوبة من كتالوج {brand}:</span>
          </span>
          <span className="text-[11px] font-mono text-slate-400">
            خصم الجملة يبدأ من {WHOLESALE_MIN_PIECES} قطع
          </span>
        </div>

        <div className="flex flex-wrap gap-2">
          {catalog.map((p) => (
            <button
              key={p.sku}
              type="button"
              onClick={() =>
                setLines((prev) =>
                  prev.some((l) => l.sku === p.sku)
                    ? prev.map((l) => (l.sku === p.sku ? { ...l, qty: l.qty + 1 } : l))
                    : [...prev, { sku: p.sku, qty: 1 }]
                )
              }
              className="inline-flex items-center gap-2 rounded-xl bg-[#121418] border border-white/15 hover:border-[#EF4444] px-3 py-2 text-xs text-white transition-all cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5 text-[#EF4444]" />
              <span className="font-medium">{p.name}</span>
              <span dir="ltr" className="font-mono text-[#EF4444] font-bold tabular-nums">
                {p.retailPriceMAD} DH
              </span>
            </button>
          ))}
        </div>

        {/* Selected Lines */}
        {lines.length > 0 && (
          <div className="rounded-xl border border-white/10 p-3 space-y-2 bg-white/[0.02]">
            {lines.map((l) => {
              const p = catalog.find((c) => c.sku === l.sku);
              const unitPrice = priceFor(l.sku, l.qty);
              return (
                <div key={l.sku} className="flex items-center gap-3 text-xs">
                  <span className="font-mono text-[#EF4444] font-bold w-28 shrink-0">{l.sku}</span>
                  <span className="flex-1 text-white truncate font-medium">{p?.name}</span>
                  <div className="flex items-center gap-1.5">
                    <span className="text-[10px] text-slate-400">الكمية:</span>
                    <input
                      type="number"
                      min={1}
                      value={l.qty}
                      onChange={(e) => {
                        const qty = Math.max(1, Number(e.target.value) || 1);
                        setLines((prev) => prev.map((x) => (x.sku === l.sku ? { ...x, qty } : x)));
                      }}
                      className="w-16 rounded-lg bg-[#121418] border border-white/15 px-2 py-1 font-mono text-center text-white focus:border-[#EF4444] focus:outline-none"
                    />
                  </div>
                  <span dir="ltr" className="w-24 text-right font-mono font-bold text-white tabular-nums">
                    {unitPrice * l.qty} DH
                  </span>
                  <button
                    type="button"
                    onClick={() => setLines((prev) => prev.filter((x) => x.sku !== l.sku))}
                    className="p-1 text-slate-400 hover:text-[#EF4444] transition-colors"
                    title="حذف المنتج"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* 6 Mandatory Lead Capture Fields */}
      <div className="space-y-3 pt-2 border-t border-white/10">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-white flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-[#EF4444]" />
            <span>بيانات الطلبية الـ 6 الإلزامية (Lead Capture Workflow):</span>
          </span>
          <span className="text-[10px] font-mono text-slate-400">
            القناة: <span className="text-[#EF4444] font-bold">{activeChannel}</span>
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {/* Field 1: Full Name */}
          <div className="space-y-1">
            <label className="text-[11px] font-bold text-slate-300">
              1. الاسم الكامل (Full Name) <span className="text-[#EF4444]">*</span>
            </label>
            <input
              className={inputCls}
              placeholder="مثال: لالة مريم الفاسي"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              required
            />
          </div>

          {/* Field 2: Active Phone Number */}
          <div className="space-y-1">
            <label className="text-[11px] font-bold text-slate-300">
              2. رقم الهاتف النشط (Active Phone) <span className="text-[#EF4444]">*</span>
            </label>
            <input
              className={`${inputCls} font-mono`}
              dir="ltr"
              placeholder="06XXXXXXXX / +212..."
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              required
            />
          </div>

          {/* Field 3: City */}
          <div className="space-y-1">
            <label className="text-[11px] font-bold text-slate-300">
              3. المدينة (City) <span className="text-[#EF4444]">*</span>
            </label>
            <input
              className={inputCls}
              placeholder="مثال: الدار البيضاء، العيون، مراكش..."
              value={city}
              onChange={(e) => setCity(e.target.value)}
              required
            />
          </div>

          {/* Field 4: Exact Address & Location */}
          <div className="space-y-1 sm:col-span-2 lg:col-span-1">
            <label className="text-[11px] font-bold text-slate-300">
              4. العنوان الدقيق ومكان الاستلام <span className="text-[#EF4444]">*</span>
            </label>
            <input
              className={inputCls}
              placeholder="الحي، الشارع، رقم الإقامة أو مكان اللقاء"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              required
            />
          </div>

          {/* Field 5: Preferred Delivery Date */}
          <div className="space-y-1">
            <label className="text-[11px] font-bold text-slate-300">
              5. نهار التوصيل المفضل (Date) <span className="text-[#EF4444]">*</span>
            </label>
            <input
              type="date"
              className={`${inputCls} font-mono`}
              value={deliveryDate}
              min={new Date().toISOString().slice(0, 10)}
              onChange={(e) => setDeliveryDate(e.target.value)}
              required
            />
          </div>

          {/* Field 6: Preferred Time Slot */}
          <div className="space-y-1">
            <label className="text-[11px] font-bold text-slate-300">
              6. الوقت المناسب للتوصيل (Time Slot) <span className="text-[#EF4444]">*</span>
            </label>
            <div className="flex gap-2">
              <select
                className={inputCls}
                value={timeSlot}
                onChange={(e) => setTimeSlot(e.target.value as DeliveryTimeSlot)}
              >
                {TIME_SLOTS.map((s) => (
                  <option key={s} value={s} className="bg-[#121418] text-white">
                    {TIME_SLOT_LABELS[s]}
                  </option>
                ))}
              </select>
              {timeSlot === "PRECIS" && (
                <input
                  type="time"
                  className={`${inputCls} font-mono w-28`}
                  value={exactTime}
                  onChange={(e) => setExactTime(e.target.value)}
                  required
                />
              )}
            </div>
          </div>
        </div>

        {/* Optional Note */}
        <div className="space-y-1">
          <label className="text-[11px] font-medium text-slate-400">
            ملاحظات إضافية (ألوان معينة، كود الباب، توجيهات الشحن)
          </label>
          <input
            className={inputCls}
            placeholder="مثلاً: الاتصال قبل نصف ساعة من الوصول، تفضيل اللون الذهبي..."
            value={note}
            onChange={(e) => setNote(e.target.value)}
          />
        </div>
      </div>

      {/* Total & Submit Action */}
      <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-white/10">
        <div className="flex items-center gap-3">
          <span dir="ltr" className="text-xs font-mono text-slate-400 tabular-nums">
            {subtotal} DH +{" "}
            {activeChannel === "POS"
              ? "0 DH (POS)"
              : shippingFee > 0
              ? `${shippingFee} DH شحن`
              : "شحن مجاني"}{" "}
            ={" "}
            <span className="text-base font-bold text-white font-mono">{total} DH COD</span>
          </span>
          <span className="text-[11px] text-slate-400 border-r border-white/10 pr-3">
            المسؤول: <strong className="text-white">وداد بلساوي (المتابعة والتتبع)</strong>
          </span>
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#EF4444] hover:bg-[#DC2626] px-6 py-2.5 text-xs font-bold text-white cursor-pointer shadow-lg shadow-[#EF4444]/25 disabled:opacity-50 transition-all"
        >
          <ClipboardCheck className="h-4 w-4" />
          <span>
            {isSubmitting ? "جاري تسجيل الطلبية فـ CRM..." : "تأكيد الطلبية وإرسالها لوداد بلساوي"}
          </span>
        </button>
      </div>

      {/* Error Feedback */}
      {error && (
        <div className="flex items-start gap-2.5 rounded-xl border border-[#EF4444] bg-[#EF4444]/15 px-4 py-3 text-xs text-[#EF4444]">
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {/* Success Notification & Order Summary */}
      {result && (
        <div className="rounded-xl border border-[#EF4444]/40 bg-white/[0.03] p-4 space-y-3 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2 font-mono">
            <span className="flex items-center gap-2 font-bold text-white">
              <CheckCircle2 className="h-4 w-4 text-[#EF4444]" />
              <span className="text-[#EF4444]">{result.orderNumber}</span>
              <span className="text-slate-400">• {result.trackingCode}</span>
              <span className="rounded-full bg-[#EF4444]/20 px-2 py-0.5 text-[10px] text-[#EF4444]">
                {result.channel ?? activeChannel}
              </span>
            </span>
            <span className={result.suiviAssigned ? "text-white" : "text-[#EF4444]"}>
              {result.suiviAssigned
                ? `المتابعة ➔ ${result.suiviAssignee}`
                : "تم التسجيل فـ CRM — في انتظار ربط حساب المشرفة وداد"}
            </span>
          </div>
          <p className="text-xs text-slate-200 leading-relaxed bg-[#121418] border border-white/10 p-3 rounded-xl font-sans">
            {result.confirmationText}
          </p>
        </div>
      )}
    </form>
  );
}

export { BRAND_AGENT_REGISTRY };
