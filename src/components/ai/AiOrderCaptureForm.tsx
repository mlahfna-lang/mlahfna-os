"use client";

import React, { useState } from "react";
import { ClipboardCheck, Plus, Trash2, AlertCircle, CheckCircle2 } from "lucide-react";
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
} from "@/lib/ai/brand-agent-registry";

interface OrderLine {
  sku: string;
  qty: number;
}

const inputCls =
  "w-full rounded-xl bg-[#121418] border border-white/15 px-3 py-2 text-xs text-white placeholder:text-slate-500 focus:border-[#EF4444] focus:outline-none";

function tomorrowIso(): string {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return d.toISOString().slice(0, 10);
}

export function AiOrderCaptureForm({ brand }: { brand: BrandKey }) {
  const catalog = BRAND_CATALOG_ITEMS[brand] ?? [];
  const shippingFee = getBrandShippingFeeMAD(brand);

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
  const total = lines.length > 0 ? subtotal + shippingFee : 0;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setResult(null);
    if (lines.length === 0) {
      setError("اختر منتجاً واحداً على الأقل.");
      return;
    }
    setIsSubmitting(true);
    try {
      const res = await fetch("/api/ai-agent/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          brand,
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
      setError("تعذر الاتصال بالخادم.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="rounded-xl bg-[#121418] border border-white/10 p-4 space-y-4">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-bold text-white flex items-center gap-2">
          <ClipboardCheck className="h-4 w-4 text-[#EF4444]" />
          <span>تأكيد الطلبية وتسجيلها فـ CRM ({brand})</span>
        </span>
        <span className="text-[10px] font-mono text-slate-400">POST /api/ai-agent/orders</span>
      </div>

      {/* Product selection */}
      <div className="space-y-2">
        <div className="flex flex-wrap gap-1.5">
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
              className="inline-flex items-center gap-1 rounded-lg border border-white/15 hover:border-[#EF4444] px-2.5 py-1 text-[11px] text-white cursor-pointer"
            >
              <Plus className="h-3 w-3 text-[#EF4444]" />
              <span>{p.name}</span>
              <span dir="ltr" className="font-mono text-slate-400 tabular-nums">{p.retailPriceMAD} DH</span>
            </button>
          ))}
        </div>

        {lines.map((l) => {
          const p = catalog.find((c) => c.sku === l.sku);
          return (
            <div key={l.sku} className="flex items-center gap-2 text-xs">
              <span className="font-mono text-[#EF4444] w-28 shrink-0">{l.sku}</span>
              <span className="flex-1 text-white truncate">{p?.name}</span>
              <input
                type="number"
                min={1}
                value={l.qty}
                onChange={(e) => {
                  const qty = Math.max(1, Number(e.target.value) || 1);
                  setLines((prev) => prev.map((x) => (x.sku === l.sku ? { ...x, qty } : x)));
                }}
                className="w-16 rounded-lg bg-[#121418] border border-white/15 px-2 py-1 font-mono text-white"
              />
              <span dir="ltr" className="w-20 text-right font-mono font-bold text-white tabular-nums">
                {priceFor(l.sku, l.qty) * l.qty} DH
              </span>
              <button
                type="button"
                onClick={() => setLines((prev) => prev.filter((x) => x.sku !== l.sku))}
                className="text-slate-400 hover:text-[#EF4444]"
                aria-label="Supprimer"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          );
        })}
      </div>

      {/* 6 mandatory fields, in collection order */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <input className={inputCls} placeholder="1. الاسم الكامل" value={fullName} onChange={(e) => setFullName(e.target.value)} required />
        <input className={`${inputCls} font-mono`} dir="ltr" placeholder="2. رقم الهاتف (06XXXXXXXX)" value={phone} onChange={(e) => setPhone(e.target.value)} required />
        <input className={inputCls} placeholder="3. المدينة" value={city} onChange={(e) => setCity(e.target.value)} required />
        <input className={inputCls} placeholder="4. العنوان الدقيق ومكان الاستلام" value={address} onChange={(e) => setAddress(e.target.value)} required />
        <div>
          <label className="block text-[10px] text-slate-400 mb-1">5. نهار التوصيل المفضل</label>
          <input type="date" className={`${inputCls} font-mono`} value={deliveryDate} min={new Date().toISOString().slice(0, 10)} onChange={(e) => setDeliveryDate(e.target.value)} required />
        </div>
        <div>
          <label className="block text-[10px] text-slate-400 mb-1">6. الوقت المناسب للتوصيل</label>
          <div className="flex gap-2">
            <select className={inputCls} value={timeSlot} onChange={(e) => setTimeSlot(e.target.value as DeliveryTimeSlot)}>
              {TIME_SLOTS.map((s) => (
                <option key={s} value={s}>{TIME_SLOT_LABELS[s]}</option>
              ))}
            </select>
            {timeSlot === "PRECIS" && (
              <input type="time" className={`${inputCls} font-mono w-28`} value={exactTime} onChange={(e) => setExactTime(e.target.value)} required />
            )}
          </div>
        </div>
      </div>
      <input className={inputCls} placeholder="ملاحظة (اختياري)" value={note} onChange={(e) => setNote(e.target.value)} />

      <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-white/10">
        <span dir="ltr" className="text-xs font-mono text-slate-400 tabular-nums">
          {subtotal} DH + {shippingFee > 0 ? `${shippingFee} DH livraison` : "livraison incluse"} ={" "}
          <span className="font-bold text-white">{total} DH COD</span>
        </span>
        <button
          type="submit"
          disabled={isSubmitting}
          className="rounded-xl bg-[#EF4444] hover:bg-[#DC2626] px-5 py-2 text-xs font-bold text-white cursor-pointer disabled:opacity-50"
        >
          {isSubmitting ? "جاري التسجيل..." : "تأكيد الطلبية وإرسالها لوداد"}
        </button>
      </div>

      {error && (
        <div className="flex items-start gap-2 rounded-xl border border-[#EF4444] bg-[#EF4444]/15 px-3 py-2 text-xs text-[#EF4444]">
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {result && (
        <div className="rounded-xl border border-[#EF4444]/40 p-3 space-y-2 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2 font-mono">
            <span className="flex items-center gap-1.5 font-bold text-white">
              <CheckCircle2 className="h-4 w-4 text-[#EF4444]" />
              <span className="text-[#EF4444]">{result.orderNumber}</span>
              <span className="text-slate-400">• {result.trackingCode}</span>
            </span>
            <span className={result.suiviAssigned ? "text-white" : "text-[#EF4444]"}>
              {result.suiviAssigned
                ? `Suivi ➔ ${result.suiviAssignee}`
                : "Aucun compte utilisateur « Widad » trouvé — suivi non assigné"}
            </span>
          </div>
          <p className="text-sm text-white leading-relaxed">{result.confirmationText}</p>
        </div>
      )}
    </form>
  );
}

export { BRAND_AGENT_REGISTRY };
