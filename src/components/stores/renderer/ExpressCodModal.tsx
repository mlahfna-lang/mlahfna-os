"use client";

import React, { useState } from "react";
import {
  X,
  CheckCircle2,
  Truck,
  Phone,
  User,
  MapPin,
  Calendar,
  Clock,
  ShieldCheck,
  PackageCheck,
  Send,
} from "lucide-react";
import type { CartItem, ExpressCodSubmission, StorefrontThemeSettings } from "@/types/storefront-builder";

interface ExpressCodModalProps {
  isOpen: boolean;
  onClose: () => void;
  items: CartItem[];
  theme: StorefrontThemeSettings;
  brandCode: string;
  onOrderSuccess: (submission: ExpressCodSubmission) => void;
}

const MOROCCAN_CITIES = [
  "العيون (Laâyoune)",
  "الداخلة (Dakhla)",
  "الدار البيضاء (Casablanca)",
  "الرباط (Rabat)",
  "مراكش (Marrakech)",
  "فاس (Fès)",
  "طنجة (Tanger)",
  "أكادير (Agadir)",
  "مكناس (Meknès)",
  "وجدة (Oujda)",
  "القنيطرة (Kénitra)",
  "تطوان (Tétouan)",
  "آسفي (Safi)",
  "الجديدة (El Jadida)",
  "بني ملال (Béni Mellal)",
  "كلميم (Guelmim)",
  "طانطان (Tan-Tan)",
  "السمارة (Es-Semara)",
  "بوجدور (Boujdour)",
];

export function ExpressCodModal({
  isOpen,
  onClose,
  items,
  theme,
  brandCode,
  onOrderSuccess,
}: ExpressCodModalProps) {
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [city, setCity] = useState("العيون (Laâyoune)");
  const [address, setAddress] = useState("");
  const [deliveryDate, setDeliveryDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 2);
    return d.toISOString().split("T")[0];
  });
  const [timeSlot, setTimeSlot] = useState("14:00 - 18:00 (الفترة المسائية)");
  const [carrier, setCarrier] = useState<"OZON_EXPRESS" | "CATHEDIS">("OZON_EXPRESS");
  const [notes, setNotes] = useState("");

  const [isSubmitted, setIsSubmitted] = useState(false);
  const [orderReference, setOrderReference] = useState("");

  if (!isOpen) return null;

  const threshold = theme.freeShippingThresholdMad || 500;
  const subtotal = items.reduce((acc, it) => acc + it.priceMad * it.quantity, 0);
  const isFreeShipping = subtotal >= threshold;
  const shippingFee = isFreeShipping ? 0 : 35;
  const totalAmount = subtotal + shippingFee;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !phone.trim() || !address.trim()) return;

    const ref = `MLH-COD-${Date.now().toString().slice(-6)}`;
    setOrderReference(ref);

    const submission: ExpressCodSubmission = {
      fullName,
      phone,
      city,
      address,
      deliveryDate,
      timeSlot,
      notes,
      carrier,
      items,
      totalMad: totalAmount,
      brandCode,
    };

    onOrderSuccess(submission);
    setIsSubmitted(true);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
      <div
        dir="rtl"
        className="relative w-full max-w-xl rounded-3xl bg-[#121418] border border-white/[0.1] shadow-2xl p-6 sm:p-8 text-white overflow-hidden my-8"
      >
        {/* Glow */}
        <div
          className="absolute -top-24 -left-24 w-72 h-72 rounded-full blur-3xl opacity-20 pointer-events-none"
          style={{ backgroundColor: theme.accentColor }}
        />

        {/* Close button */}
        <button
          type="button"
          onClick={onClose}
          className="absolute top-6 left-6 h-8 w-8 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center text-white/70 hover:text-white transition-colors cursor-pointer z-10"
        >
          <X className="h-4 w-4" />
        </button>

        {isSubmitted ? (
          /* Confirmation Receipt View */
          <div className="text-center py-6 space-y-5">
            <div className="h-20 w-20 mx-auto rounded-full bg-[#10B981]/20 border border-[#10B981]/40 flex items-center justify-center text-[#10B981] animate-bounce">
              <PackageCheck className="h-10 w-10" />
            </div>

            <div className="space-y-1">
              <span className="text-xs font-mono font-bold text-[#7DA0CA]">
                ORDER CONFIRMED #{orderReference}
              </span>
              <h3 className="text-2xl font-bold text-white">
                تم تسجيل طلبك بنجاح! شكراً لثقتك
              </h3>
              <p className="text-xs sm:text-sm text-white/70 max-w-md mx-auto">
                سيتصل بك موظف خدمة العملاء ({carrier === "OZON_EXPRESS" ? "Ozon Express" : "Cathedis"}) على الرقم{" "}
                <span dir="ltr" className="font-mono font-bold text-white">
                  {phone}
                </span>{" "}
                لتأكيد موعد التسليم والمعاينة قبل الدفع.
              </p>
            </div>

            {/* Receipt Summary Card */}
            <div className="rounded-2xl bg-[#0B0B0C] border border-white/[0.08] p-4 text-right space-y-2 text-xs">
              <div className="flex justify-between border-b border-white/5 pb-2">
                <span className="text-white/60">الاسم والمدينة:</span>
                <span className="font-semibold text-white">
                  {fullName} • {city}
                </span>
              </div>
              <div className="flex justify-between border-b border-white/5 pb-2">
                <span className="text-white/60">طريقة الأداء:</span>
                <span className="font-semibold text-[#10B981]">الدفع نقداً عند الاستلام (COD)</span>
              </div>
              <div className="flex justify-between items-baseline pt-1">
                <span className="text-white/60">المبلغ الإجمالي للدفع:</span>
                <div className="flex items-baseline gap-1 font-mono font-black text-lg text-[#7DA0CA] tabular-nums">
                  <span>{totalAmount}</span>
                  <span className="text-xs text-white/70 font-sans">درهم</span>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="w-full rounded-2xl bg-white/10 hover:bg-white/15 py-3 text-sm font-bold text-white transition-colors cursor-pointer"
            >
              إغلاق ومتابعة التصفح
            </button>
          </div>
        ) : (
          /* 6-Field Form View */
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Header */}
            <div className="space-y-1">
              <div className="inline-flex items-center gap-2 rounded-full bg-[#10B981]/15 border border-[#10B981]/30 px-3 py-0.5 text-xs font-semibold text-[#10B981]">
                <Truck className="h-3.5 w-3.5" />
                <span>طلب سريع عبر الدفع عند الاستلام (6 حقول)</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-bold text-white">
                تأكيد الطلب وشحن الملحفة لمنزلك
              </h2>
              <p className="text-xs text-white/60">
                أدخلي معلومات التوصيل وسنقوم بشحن طلبك فوراً مع حق فتح الطرد والمعاينة قبل الأداء.
              </p>
            </div>

            {/* Mini Order Summary */}
            <div className="rounded-2xl bg-[#0B0B0C] border border-white/[0.08] p-3.5 flex items-center justify-between text-xs">
              <div className="space-y-0.5">
                <span className="text-white/60 block">عدد القطع: {items.reduce((acc, i) => acc + i.quantity, 0)}</span>
                <span className="font-bold text-white">
                  {items.map((i) => `${i.nameAr} (${i.quantity})`).join(" + ")}
                </span>
              </div>
              <div className="text-left font-mono">
                <span className="text-[10px] text-white/50 block">المجموع مع التوصيل</span>
                <span className="text-base font-extrabold text-[#7DA0CA] tabular-nums">
                  {totalAmount} MAD
                </span>
              </div>
            </div>

            {/* Form Fields (6 Essential Fields) */}
            <div className="space-y-3.5 text-xs">
              {/* Field 1: Full Name */}
              <div>
                <label className="block text-white/80 font-medium mb-1">
                  1. الاسم واللقب الكامل <span className="text-[#EF4444]">*</span>
                </label>
                <div className="relative">
                  <User className="h-4 w-4 text-white/40 absolute top-3 right-3 pointer-events-none" />
                  <input
                    type="text"
                    required
                    placeholder="مثال: ليلى الصحراوي"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full rounded-xl bg-[#0B0B0C] border border-white/[0.1] pr-9 pl-3.5 py-2.5 text-white placeholder-white/30 focus:border-[#7DA0CA] focus:outline-none"
                  />
                </div>
              </div>

              {/* Field 2: Phone */}
              <div>
                <label className="block text-white/80 font-medium mb-1">
                  2. رقم الهاتف (واتساب للتأكيد والتوصيل) <span className="text-[#EF4444]">*</span>
                </label>
                <div className="relative">
                  <Phone className="h-4 w-4 text-white/40 absolute top-3 right-3 pointer-events-none" />
                  <input
                    type="tel"
                    required
                    dir="ltr"
                    placeholder="06 XX XX XX XX"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full rounded-xl bg-[#0B0B0C] border border-white/[0.1] pr-3.5 pl-3.5 py-2.5 text-white placeholder-white/30 focus:border-[#7DA0CA] focus:outline-none font-mono text-right"
                  />
                </div>
              </div>

              {/* Field 3: City */}
              <div>
                <label className="block text-white/80 font-medium mb-1">
                  3. المدينة <span className="text-[#EF4444]">*</span>
                </label>
                <div className="relative">
                  <MapPin className="h-4 w-4 text-white/40 absolute top-3 right-3 pointer-events-none" />
                  <select
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full rounded-xl bg-[#0B0B0C] border border-white/[0.1] pr-9 pl-3.5 py-2.5 text-white focus:border-[#7DA0CA] focus:outline-none appearance-none"
                  >
                    {MOROCCAN_CITIES.map((c) => (
                      <option key={c} value={c} className="bg-[#121418] text-white">
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Field 4: Exact Address */}
              <div>
                <label className="block text-white/80 font-medium mb-1">
                  4. عنوان التوصيل بالتفصيل (الحي / رقم الزنقة / المنزل) <span className="text-[#EF4444]">*</span>
                </label>
                <textarea
                  required
                  rows={2}
                  placeholder="مثال: حي الوفاق، زنقة 14، قرب مسجد النور، المنزل رقم 22"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full rounded-xl bg-[#0B0B0C] border border-white/[0.1] p-3 text-white placeholder-white/30 focus:border-[#7DA0CA] focus:outline-none"
                />
              </div>

              {/* Optional Notes */}
              <div>
                <label className="block text-white/80 font-medium mb-1">
                  ملاحظات إضافية للتوصيل (اختياري)
                </label>
                <input
                  type="text"
                  placeholder="مثال: الاتصال قبل المجيء بساعة"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full rounded-xl bg-[#0B0B0C] border border-white/[0.1] p-2.5 text-white placeholder-white/30 focus:border-[#7DA0CA] focus:outline-none"
                />
              </div>

              {/* Field 5 & 6: Preferred Date and Time Slot */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-white/80 font-medium mb-1">
                    5. تاريخ الاستلام المفضل
                  </label>
                  <div className="relative">
                    <Calendar className="h-4 w-4 text-white/40 absolute top-3 right-3 pointer-events-none" />
                    <input
                      type="date"
                      value={deliveryDate}
                      onChange={(e) => setDeliveryDate(e.target.value)}
                      className="w-full rounded-xl bg-[#0B0B0C] border border-white/[0.1] pr-9 pl-3 py-2.5 text-white font-mono focus:border-[#7DA0CA] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-white/80 font-medium mb-1">
                    6. الفترة الزمنية المناسبة
                  </label>
                  <div className="relative">
                    <Clock className="h-4 w-4 text-white/40 absolute top-3 right-3 pointer-events-none" />
                    <select
                      value={timeSlot}
                      onChange={(e) => setTimeSlot(e.target.value)}
                      className="w-full rounded-xl bg-[#0B0B0C] border border-white/[0.1] pr-9 pl-3 py-2.5 text-white focus:border-[#7DA0CA] focus:outline-none appearance-none"
                    >
                      <option value="10:00 - 13:00 (الفترة الصباحية)" className="bg-[#121418]">
                        10:00 - 13:00 (صباحاً)
                      </option>
                      <option value="14:00 - 18:00 (الفترة المسائية)" className="bg-[#121418]">
                        14:00 - 18:00 (مساءً)
                      </option>
                      <option value="أي وقت يناسب الموزع" className="bg-[#121418]">
                        أي وقت متاح
                      </option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Carrier Selection */}
              <div>
                <label className="block text-white/80 font-medium mb-1">
                  شركة التوصيل المعتمدة
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setCarrier("OZON_EXPRESS")}
                    className={`rounded-xl border p-2.5 text-right flex items-center justify-between cursor-pointer transition-all ${
                      carrier === "OZON_EXPRESS"
                        ? "bg-[#052659]/20 border-[#052659] text-white"
                        : "bg-[#0B0B0C] border-white/10 text-white/60"
                    }`}
                  >
                    <div>
                      <span className="font-bold text-xs block">Ozon Express</span>
                      <span className="text-[10px] text-white/50">توصيل سريع 24-48h</span>
                    </div>
                    {carrier === "OZON_EXPRESS" && <CheckCircle2 className="h-4 w-4 text-[#7DA0CA]" />}
                  </button>

                  <button
                    type="button"
                    onClick={() => setCarrier("CATHEDIS")}
                    className={`rounded-xl border p-2.5 text-right flex items-center justify-between cursor-pointer transition-all ${
                      carrier === "CATHEDIS"
                        ? "bg-[#052659]/20 border-[#052659] text-white"
                        : "bg-[#0B0B0C] border-white/10 text-white/60"
                    }`}
                  >
                    <div>
                      <span className="font-bold text-xs block">Cathedis</span>
                      <span className="text-[10px] text-white/50">تغطية لكافة القرى</span>
                    </div>
                    {carrier === "CATHEDIS" && <CheckCircle2 className="h-4 w-4 text-[#7DA0CA]" />}
                  </button>
                </div>
              </div>
            </div>

            {/* Submit Action */}
            <div className="pt-2 space-y-2">
              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-2 rounded-2xl py-3.5 text-sm font-bold text-white shadow-xl transition-all hover:scale-[1.01] active:scale-[0.98] cursor-pointer"
                style={{
                  background: `linear-gradient(135deg, ${theme.darkAccent || "#021024"}, ${theme.accentColor || "#052659"})`,
                }}
              >
                <Send className="h-4 w-4" />
                <span>تأكيد الطلبية الآن (الدفع عند الاستلام {totalAmount} درهم)</span>
              </button>

              <div className="flex items-center justify-center gap-2 text-[10px] text-white/50">
                <ShieldCheck className="h-3 w-3 text-[#10B981]" />
                <span>حق المعاينة الكاملة للطرد قبل أداء المبلغ لشركة الشحن</span>
              </div>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
