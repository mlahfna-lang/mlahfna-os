"use client";

import React, { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import {
  X,
  Plus,
  CheckCircle2,
  AlertTriangle,
  ArrowDownUp,
  RotateCw,
  FileCheck2,
  QrCode,
  ChevronDown,
  Phone,
  MessageCircle,
  MapPin,
  Truck,
  Clock,
  Coins,
  Ship,
} from "lucide-react";
import { HOLDING_BRAND_NAMES, type HoldingBrandName } from "@/features/carriers/types";
import {
  buildColis360Lifecycle,
  COLIS_CATALOG_SKUS,
  recommendCarrierForCity,
} from "@/features/colis/colis-engine";
import {
  buildVirementReconciliationPreview,
  createSampleOzonVirementBatch,
  type VirementReconciliationPreview,
} from "@/features/colis/virement-reconciler";
import {
  CreateColisOrderSchema,
  type ColisChannel,
  type ColisLifecycleDomain,
  type ColisParcelRecord,
  type ColisPriorityBadge,
  type CreateColisOrderInput,
} from "@/features/colis/types";

const emptySubscribe = () => () => {};

// ============================================================================
// 1. 6-FIELD ORDER CREATION MODAL (+ طلبية جديدة)
// ============================================================================
export function CreateColisOrderModal({
  isOpen,
  onClose,
  onCreate,
}: {
  isOpen: boolean;
  onClose: () => void;
  onCreate: (input: CreateColisOrderInput) => void;
}) {
  const isClient = useSyncExternalStore(emptySubscribe, () => true, () => false);

  const [customerName, setCustomerName] = useState("");
  const [activePhone, setActivePhone] = useState("");
  const [city, setCity] = useState("Casablanca");
  const [exactAddress, setExactAddress] = useState("");
  const [preferredDeliveryDate, setPreferredDeliveryDate] = useState("2026-11-24");
  const [preferredTimeSlot, setPreferredTimeSlot] = useState("14:00 - 17:00");
  const [brand, setBrand] = useState<HoldingBrandName>("MLAHFNA");
  const [sku, setSku] = useState("MLH-MHJ-450");
  const [quantity, setQuantity] = useState(1);
  const [orderType, setOrderType] = useState<"RETAIL" | "WHOLESALE">("RETAIL");
  const [codAmountMad, setCodAmountMad] = useState(480);
  const [carrierSlug, setCarrierSlug] = useState("ozon-express");
  const [channel, setChannel] = useState<ColisChannel>("WhatsApp");
  const [priorityBadges, setPriorityBadges] = useState<ColisPriorityBadge[]>([]);
  const [error, setError] = useState<string | null>(null);

  const selectedSkuObj = useMemo(
    () => COLIS_CATALOG_SKUS.find((s) => s.sku === sku) ?? COLIS_CATALOG_SKUS[0],
    [sku]
  );

  const cityRecommendation = useMemo(() => recommendCarrierForCity(city), [city]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, onClose]);

  if (!isOpen || !isClient) return null;

  const toggleBadge = (badge: ColisPriorityBadge) => {
    setPriorityBadges((prev) =>
      prev.includes(badge) ? prev.filter((b) => b !== badge) : [...prev, badge]
    );
  };

  const handleSelectSku = (nextSku: string) => {
    setSku(nextSku);
    const obj = COLIS_CATALOG_SKUS.find((s) => s.sku === nextSku);
    if (obj) {
      setBrand(obj.brand);
      const unit = orderType === "WHOLESALE" ? obj.wholesalePriceMad : obj.unitPriceMad;
      setCodAmountMad(unit * quantity);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const parsed = CreateColisOrderSchema.safeParse({
      customerName,
      activePhone,
      city,
      exactAddress,
      preferredDeliveryDate,
      preferredTimeSlot,
      brand,
      sku,
      quantity,
      orderType,
      codAmountMad,
      carrierSlug,
      priorityBadges,
      channel,
    });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "يرجى إكمال الحقول الـ 6 الإلزامية.");
      return;
    }
    onCreate(parsed.data);
    setCustomerName("");
    setActivePhone("");
    setExactAddress("");
    setPriorityBadges([]);
    onClose();
  };

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl max-h-[92vh] overflow-y-auto rounded-2xl bg-[#1A1D24] border border-[#262A34] shadow-2xl text-white"
      >
        <div className="h-1 w-full bg-gradient-to-r from-[#021024] via-[#052659] to-[#7DA0CA]" />
        <div className="p-5 border-b border-[#262A34] flex items-center justify-between">
          <div>
            <h3 className="text-base font-black text-white">+ طلبية جديدة (نموذج الـ 6 حقول الموحد)</h3>
            <p className="text-xs text-slate-400">
              يولّد تلقائياً كود طلبية موحد <span dir="ltr" className="font-mono text-[#7DA0CA]">MLH-2026-XXXX</span> مرتبط بالـ QR و BL وشركات التوصيل
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="h-8 w-8 rounded-xl bg-[#121418] border border-[#262A34] flex items-center justify-center text-slate-400 hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4 text-xs">
          {error && (
            <div className="rounded-xl bg-[#EF4444]/15 border border-[#EF4444]/40 px-3.5 py-2 text-[#EF4444] font-bold">
              {error}
            </div>
          )}

          {/* 6 Standardized Customer Fields */}
          <div className="rounded-xl bg-[#121418] border border-[#262A34] p-4 space-y-3">
            <p className="text-[11px] font-bold text-[#7DA0CA]">
              الحقول الـ 6 القياسية للزبون (6-Field Order Capture)
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-slate-300 mb-1">1. الاسم الكامل *</label>
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="مثال: فاطمة الزهراء العلوي"
                  className="w-full rounded-xl bg-[#1A1D24] border border-[#262A34] px-3 py-2 text-white focus:border-[#052659] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-slate-300 mb-1">2. رقم الهاتف النشط *</label>
                <input
                  type="tel"
                  required
                  value={activePhone}
                  onChange={(e) => setActivePhone(e.target.value)}
                  placeholder="06XXXXXXXX"
                  dir="ltr"
                  className="w-full rounded-xl bg-[#1A1D24] border border-[#262A34] px-3 py-2 font-mono text-white focus:border-[#052659] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-slate-300 mb-1">3. المدينة *</label>
                <input
                  type="text"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full rounded-xl bg-[#1A1D24] border border-[#262A34] px-3 py-2 text-white focus:border-[#052659] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-slate-300 mb-1">4. العنوان الدقيق *</label>
                <input
                  type="text"
                  required
                  value={exactAddress}
                  onChange={(e) => setExactAddress(e.target.value)}
                  placeholder="الحي، الشارع، رقم الإقامة والشقة"
                  className="w-full rounded-xl bg-[#1A1D24] border border-[#262A34] px-3 py-2 text-white focus:border-[#052659] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-slate-300 mb-1">5. تاريخ التوصيل المفضل *</label>
                <input
                  type="date"
                  required
                  value={preferredDeliveryDate}
                  onChange={(e) => setPreferredDeliveryDate(e.target.value)}
                  dir="ltr"
                  className="w-full rounded-xl bg-[#1A1D24] border border-[#262A34] px-3 py-2 font-mono text-white focus:border-[#052659] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-slate-300 mb-1">6. الفترة الزمنية *</label>
                <select
                  value={preferredTimeSlot}
                  onChange={(e) => setPreferredTimeSlot(e.target.value)}
                  className="w-full rounded-xl bg-[#1A1D24] border border-[#262A34] px-3 py-2 font-mono text-white focus:border-[#052659] focus:outline-none"
                >
                  <option value="09:00 - 12:00">09:00 - 12:00</option>
                  <option value="12:00 - 14:00">12:00 - 14:00</option>
                  <option value="14:00 - 17:00">14:00 - 17:00</option>
                  <option value="17:00 - 20:00">17:00 - 20:00</option>
                </select>
              </div>
            </div>
          </div>

          {/* Product, SKU Reference Visual & Pricing */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-slate-300 mb-1">العلامة التجارية</label>
              <select
                value={brand}
                onChange={(e) => setBrand(e.target.value as HoldingBrandName)}
                className="w-full rounded-xl bg-[#121418] border border-[#262A34] px-3 py-2 text-white"
              >
                {HOLDING_BRAND_NAMES.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="block text-slate-300 mb-1">المنتج / SKU (مع المخزون الحي)</label>
              <select
                value={sku}
                onChange={(e) => handleSelectSku(e.target.value)}
                className="w-full rounded-xl bg-[#121418] border border-[#262A34] px-3 py-2 text-white"
              >
                {COLIS_CATALOG_SKUS.map((s) => (
                  <option key={s.sku} value={s.sku}>
                    {s.sku} — {s.nameAr} ({s.dimensions}) • متوفر: {s.availableStock}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Reference Photo Preview Card */}
          <div className="rounded-xl bg-[#121418] border border-[#262A34] p-3 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div
                className="h-12 w-12 rounded-xl border border-white/15 flex flex-col items-center justify-center font-mono text-[9px] font-black shrink-0"
                style={{
                  backgroundColor: selectedSkuObj.thumbnailBg,
                  color: selectedSkuObj.thumbnailAccent,
                }}
              >
                <span>{selectedSkuObj.brand.slice(0, 3)}</span>
                <span className="opacity-80">{selectedSkuObj.dimensions.slice(0, 5)}</span>
              </div>
              <div>
                <p className="font-bold text-white">
                  {selectedSkuObj.name} ({selectedSkuObj.dimensions})
                </p>
                <p className="text-[11px] text-slate-400 font-mono">
                  Stock: <span className="text-[#10B981] font-bold">{selectedSkuObj.availableStock} pcs</span> • Container: {selectedSkuObj.containerId}
                </p>
              </div>
            </div>
            <span className="rounded-full bg-emerald-500/15 border border-emerald-500/30 px-2.5 py-0.5 text-[10px] font-bold text-[#10B981]">
              صورة مرجعية للـ QR
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label className="block text-slate-300 mb-1">الكمية</label>
              <input
                type="number"
                min={1}
                value={quantity}
                onChange={(e) => {
                  const q = Math.max(1, Number(e.target.value) || 1);
                  setQuantity(q);
                  const unit =
                    orderType === "WHOLESALE"
                      ? selectedSkuObj.wholesalePriceMad
                      : selectedSkuObj.unitPriceMad;
                  setCodAmountMad(unit * q);
                }}
                dir="ltr"
                className="w-full rounded-xl bg-[#121418] border border-[#262A34] px-3 py-2 font-mono text-white tabular-nums"
              />
            </div>
            <div>
              <label className="block text-slate-300 mb-1">النوع</label>
              <select
                value={orderType}
                onChange={(e) => {
                  const nextType = e.target.value as "RETAIL" | "WHOLESALE";
                  setOrderType(nextType);
                  const unit =
                    nextType === "WHOLESALE"
                      ? selectedSkuObj.wholesalePriceMad
                      : selectedSkuObj.unitPriceMad;
                  setCodAmountMad(unit * quantity);
                }}
                className="w-full rounded-xl bg-[#121418] border border-[#262A34] px-3 py-2 text-white"
              >
                <option value="RETAIL">تجزئة (Retail)</option>
                <option value="WHOLESALE">جملة (GROS)</option>
              </select>
            </div>
            <div>
              <label className="block text-slate-300 mb-1">مبلغ COD (MAD)</label>
              <input
                type="number"
                min={0}
                value={codAmountMad}
                onChange={(e) => setCodAmountMad(Number(e.target.value) || 0)}
                dir="ltr"
                className="w-full rounded-xl bg-[#121418] border border-[#262A34] px-3 py-2 font-mono text-[#10B981] font-bold tabular-nums"
              />
            </div>
            <div>
              <label className="block text-slate-300 mb-1">قناة الطلبية</label>
              <select
                value={channel}
                onChange={(e) => setChannel(e.target.value as ColisChannel)}
                className="w-full rounded-xl bg-[#121418] border border-[#262A34] px-3 py-2 text-white"
              >
                {["WhatsApp", "Instagram", "TikTok", "Facebook", "Messenger", "Snapchat", "X"].map(
                  (ch) => (
                    <option key={ch} value={ch}>
                      {ch}
                    </option>
                  )
                )}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-300 mb-1">
                شركة التوصيل (توصية ذكية: {cityRecommendation.carrierName})
              </label>
              <select
                value={carrierSlug}
                onChange={(e) => setCarrierSlug(e.target.value)}
                className="w-full rounded-xl bg-[#121418] border border-[#262A34] px-3 py-2 text-white"
              >
                <option value="ozon-express">Ozon Express (أوزون إكسبريس)</option>
                <option value="cathedis">Cathedis (كاتيديس)</option>
                <option value="aramex">Aramex (أرامكس)</option>
              </select>
            </div>
            <div>
              <label className="block text-slate-300 mb-1">شارات الأولوية والسياق</label>
              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    { id: "URGENT", label: "URGENT 🚨" },
                    { id: "GROS", label: "GROS" },
                    { id: "CADEAU_PACKAGING", label: "CADEAU / PACKAGING" },
                    { id: "ECHANGE_PARTIEL", label: "ÉCHANGE / PARTIEL" },
                  ] as const
                ).map((b) => {
                  const active = priorityBadges.includes(b.id);
                  return (
                    <button
                      key={b.id}
                      type="button"
                      onClick={() => toggleBadge(b.id)}
                      className={`rounded-full border px-2.5 py-1 text-[10px] font-bold cursor-pointer ${
                        active
                          ? "bg-[#052659] border-[#052659] text-white"
                          : "bg-[#121418] border-[#262A34] text-slate-300"
                      }`}
                    >
                      {b.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="pt-3 border-t border-[#262A34] flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl bg-[#121418] border border-[#262A34] px-4 py-2 font-bold text-slate-300 cursor-pointer"
            >
              إلغاء
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#052659] hover:bg-[#021024] px-4 py-2 font-bold text-white cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              <span>إنشاء الطلبية بكود موحد</span>
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body
  );
}

// ============================================================================
// 2. VISUAL RETURN INSPECTION MODAL (التحقق البصري للمرتجع QR)
// ============================================================================
export function VisualReturnInspectionModal({
  parcel,
  onClose,
  onConfirmRestock,
  onFlagBlocked,
}: {
  parcel: ColisParcelRecord | null;
  onClose: () => void;
  onConfirmRestock: (unifiedCode: string) => void;
  onFlagBlocked: (unifiedCode: string, reason: string) => void;
}) {
  const isClient = useSyncExternalStore(emptySubscribe, () => true, () => false);
  const [photoConfirmed, setPhotoConfirmed] = useState(false);
  const [discrepancyNote, setDiscrepancyNote] = useState("");

  if (!parcel || !isClient) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg rounded-2xl bg-[#1A1D24] border border-[#262A34] shadow-2xl text-white overflow-hidden"
      >
        <div className="h-1.5 w-full bg-gradient-to-r from-[#EF4444] via-[#052659] to-[#7DA0CA]" />
        <div className="p-5 border-b border-[#262A34] flex items-center justify-between">
          <div>
            <h3 className="text-base font-black text-white">
              التحقق البصري للمرتجع (Retour QR Inspection)
            </h3>
            <p dir="ltr" className="text-xs font-mono text-[#7DA0CA] mt-0.5">
              {parcel.unifiedCode} • {parcel.brand} • {parcel.carrierName}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="h-8 w-8 rounded-xl bg-[#121418] border border-[#262A34] flex items-center justify-center text-slate-400 hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-5 space-y-4 text-xs">
          {/* Reference Product Photo & Spec */}
          <div className="rounded-2xl bg-[#121418] border border-[#262A34] p-4 flex items-center gap-4">
            <div
              className="h-24 w-24 rounded-2xl border-2 border-[#7DA0CA]/40 flex flex-col items-center justify-center font-mono text-xs font-black shrink-0 shadow-lg"
              style={{
                backgroundColor: parcel.thumbnailBg,
                color: parcel.thumbnailAccent,
              }}
            >
              <QrCode className="h-7 w-7 mb-1" />
              <span>{parcel.brand}</span>
              <span className="text-[10px] opacity-80">{parcel.productDimensions}</span>
            </div>
            <div className="space-y-1">
              <span className="inline-block rounded bg-[#021024] px-2 py-0.5 text-[10px] font-mono text-[#7DA0CA]">
                الصورة المرجعية الأصلية
              </span>
              <p className="text-sm font-bold text-white">{parcel.productName}</p>
              <p className="font-mono text-slate-300">
                SKU: {parcel.sku} • الأبعاد: {parcel.productDimensions}
              </p>
              <p className="font-mono text-slate-300">
                الكمية الأصلية: <strong className="text-white">{parcel.quantity} قطعة</strong> • COD:{" "}
                <strong className="text-[#7DA0CA]">{parcel.codAmountMad} MAD</strong>
              </p>
            </div>
          </div>

          <label className="flex items-start gap-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 p-3 cursor-pointer">
            <input
              type="checkbox"
              checked={photoConfirmed}
              onChange={(e) => setPhotoConfirmed(e.target.checked)}
              className="mt-0.5 accent-[#10B981] h-4 w-4"
            />
            <span className="text-emerald-200 font-semibold leading-relaxed">
              أؤكد بصرياً أن القطعة المرتجعة تطابق الصورة المرجعية الأصلية والكمية ({parcel.quantity} قطعة) وسليمة تماماً لإعادة إدماجها في المخزون.
            </span>
          </label>

          <div>
            <label className="block text-slate-400 mb-1">
              ملاحظة فرق / تلف (في حال عدم المطابقة لتصنيف Retours Bloqués)
            </label>
            <input
              type="text"
              value={discrepancyNote}
              onChange={(e) => setDiscrepancyNote(e.target.value)}
              placeholder="مثال: قطعة ناقصة أو قماش متضرر أو تبديل غير مطابق..."
              className="w-full rounded-xl bg-[#121418] border border-[#262A34] px-3 py-2 text-white focus:border-[#EF4444] focus:outline-none"
            />
          </div>

          <div className="pt-2 flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => {
                onFlagBlocked(
                  parcel.unifiedCode,
                  discrepancyNote.trim() || "فرق بصري أو نقص في القطع عند الفحص بالمستودع"
                );
                onClose();
              }}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#EF4444]/15 border border-[#EF4444]/50 hover:bg-[#EF4444]/25 px-3.5 py-2 font-bold text-[#EF4444] cursor-pointer"
            >
              <AlertTriangle className="h-4 w-4" />
              <span>تصنيف Retours Bloqués / Écart</span>
            </button>

            <button
              type="button"
              disabled={!photoConfirmed}
              onClick={() => {
                onConfirmRestock(parcel.unifiedCode);
                onClose();
              }}
              className="inline-flex items-center gap-1.5 rounded-xl bg-brand-primary text-brand-canvas hover:bg-brand-muted disabled:opacity-40 px-4 py-2 font-bold transition-colors cursor-pointer"
            >
              <CheckCircle2 className="h-4 w-4" />
              <span>تأكيد Stock Réintégré (إغلاق في الغايب)</span>
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}

// ============================================================================
// 4. HUMAN-IN-THE-LOOP VIREMENT PDF RECONCILIATION PREVIEW MODAL
// ============================================================================
export function VirementReconciliationModal({
  isOpen,
  onClose,
  parcels,
  onCommitApprovedVirement,
}: {
  isOpen: boolean;
  onClose: () => void;
  parcels: ColisParcelRecord[];
  onCommitApprovedVirement: (preview: VirementReconciliationPreview) => void;
}) {
  const isClient = useSyncExternalStore(emptySubscribe, () => true, () => false);
  const [uploadedFileName, setUploadedFileName] = useState("VRT-N-20261122-041-CIH.pdf");

  const preview = useMemo(() => {
    const batch = createSampleOzonVirementBatch();
    return buildVirementReconciliationPreview(
      { ...batch, fileName: uploadedFileName },
      parcels,
      45
    );
  }, [parcels, uploadedFileName]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, onClose]);

  if (!isOpen || !isClient) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-3xl max-h-[92vh] overflow-y-auto rounded-2xl bg-[#1A1D24] border border-[#262A34] shadow-2xl text-white"
      >
        <div className="h-1.5 w-full bg-gradient-to-r from-[#10B981] via-[#7DA0CA] to-[#052659]" />
        <div className="p-5 border-b border-[#262A34] flex items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-black text-white">
              معاينة وتأكيد فيرمون PDF (Human-in-the-Loop Reconciliation)
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              تطبيع تلقائي للأكواد الملتفة على عدة أسطر ومطابقة Crbt و Frais قبل الاعتماد البنكي النهائي
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="h-8 w-8 rounded-xl bg-[#121418] border border-[#262A34] flex items-center justify-center text-slate-400 hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-5 space-y-4 text-xs">
          {/* File Upload & Parsed Header */}
          <div className="rounded-xl bg-[#121418] border border-[#262A34] p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="inline-flex items-center gap-2 rounded-xl bg-[#1A1D24] border border-[#262A34] hover:border-[#7DA0CA] px-3 py-1.5 font-bold text-[#7DA0CA] cursor-pointer">
                <FileCheck2 className="h-4 w-4" />
                <span>اختيار ملف PDF (فيرمون شركة التوصيل)</span>
                <input
                  type="file"
                  accept="application/pdf,.pdf"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) setUploadedFileName(f.name);
                  }}
                />
              </label>
              <span dir="ltr" className="font-mono text-slate-300">
                {preview.fileName}
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 font-mono tabular-nums text-center">
              <div className="rounded-lg bg-[#1A1D24] border border-[#262A34] p-2">
                <span className="block text-[10px] text-slate-400">Virement ID</span>
                <span className="font-bold text-[#7DA0CA]">{preview.virementId}</span>
              </div>
              <div className="rounded-lg bg-[#1A1D24] border border-[#262A34] p-2">
                <span className="block text-[10px] text-slate-400">Bank</span>
                <span className="font-bold text-white">{preview.bankName}</span>
              </div>
              <div className="rounded-lg bg-[#1A1D24] border border-[#262A34] p-2">
                <span className="block text-[10px] text-slate-400">Total Colis</span>
                <span className="font-bold text-white">{preview.totalColis}</span>
              </div>
              <div className="rounded-lg bg-[#1A1D24] border border-[#262A34] p-2">
                <span className="block text-[10px] text-slate-400">Total Frais</span>
                <span className="font-bold text-[#EF4444]">-{preview.totalFraisMad} MAD</span>
              </div>
              <div className="rounded-lg bg-[#1A1D24] border border-[#262A34] p-2">
                <span className="block text-[10px] text-slate-400">Total Net</span>
                <span className="font-bold text-[#10B981]">
                  {preview.totalNetMad.toLocaleString("en-US")} MAD
                </span>
              </div>
            </div>
          </div>

          {/* Preview Rows (Green Exact / Amber Discrepancy / Red Unrecognized) */}
          <div className="space-y-2">
            {preview.rows.map((row) => (
              <div
                key={row.normalizedCode}
                className={`rounded-xl border p-3 flex flex-wrap items-center justify-between gap-3 ${
                  row.status === "EXACT_MATCH"
                    ? "bg-emerald-500/10 border-emerald-500/40"
                    : row.status === "DISCREPANCY"
                    ? "bg-amber-500/10 border-amber-500/40"
                    : "bg-[#EF4444]/10 border-[#EF4444]/40"
                }`}
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span dir="ltr" className="font-mono font-black text-white">
                      {row.normalizedCode}
                    </span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-mono font-bold ${
                        row.status === "EXACT_MATCH"
                          ? "bg-[#10B981] text-black"
                          : row.status === "DISCREPANCY"
                          ? "bg-amber-400 text-black"
                          : "bg-[#EF4444] text-white"
                      }`}
                    >
                      {row.status}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-200 mt-1">{row.reasonAr}</p>
                </div>

                <div dir="ltr" className="font-mono text-end tabular-nums">
                  <div className="text-white font-bold">
                    Crbt: {row.crbtMad} MAD | Frais: -{row.fraisMad} MAD
                  </div>
                  <div className="text-[#10B981] font-black">Net: {row.netMad} MAD</div>
                </div>
              </div>
            ))}
          </div>

          <div className="pt-3 border-t border-[#262A34] flex flex-wrap items-center justify-between gap-3">
            <span className="text-[11px] text-slate-400">
              مطابق تماماً (أخضر): <strong className="text-[#10B981]">{preview.exactMatchCount}</strong> • فروقات (برتقالي):{" "}
              <strong className="text-amber-300">{preview.discrepancyCount}</strong> • غير معروف (أحمر):{" "}
              <strong className="text-[#EF4444]">{preview.unrecognizedCount}</strong>
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl bg-[#121418] border border-[#262A34] px-4 py-2 font-bold text-slate-300 cursor-pointer"
              >
                إلغاء
              </button>
              <button
                type="button"
                disabled={preview.exactMatchCount === 0}
                onClick={() => {
                  onCommitApprovedVirement(preview);
                  onClose();
                }}
                className="inline-flex items-center gap-1.5 rounded-xl bg-brand-primary text-brand-canvas hover:bg-brand-muted disabled:opacity-40 px-4 py-2 font-bold transition-colors cursor-pointer"
              >
                <CheckCircle2 className="h-4 w-4" />
                <span>تأكيد واعتماد الفيرمون ({preview.exactMatchCount} طلبية)</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}

// ============================================================================
// 3. EXECUTIVE 360° ORDER LIFECYCLE SLIDE-OVER DRAWER (دورة حياة الطلبية 360°)
// ============================================================================
type ExecutiveFilterGroup =
  | "ALL"
  | "CONTAINER_STOCK"
  | "CHANNEL_6FIELDS"
  | "SHIPPING_BL"
  | "TRACKING_COURIER"
  | "ACCOUNTING_BANK";

const EXECUTIVE_FILTER_TABS: ReadonlyArray<{
  id: ExecutiveFilterGroup;
  label: string;
  domains: ColisLifecycleDomain[];
}> = [
  { id: "ALL", label: "الكل", domains: [] },
  {
    id: "CONTAINER_STOCK",
    label: "الحاوية والمخزون",
    domains: ["CONTAINER_MFG", "INVENTORY_QR_PHOTO"],
  },
  {
    id: "CHANNEL_6FIELDS",
    label: "القناة والـ 6 حقول",
    domains: ["OMNICHANNEL_6FIELDS"],
  },
  {
    id: "SHIPPING_BL",
    label: "الشحن والـ BL",
    domains: ["HANDOVER_BL_TICKET"],
  },
  {
    id: "TRACKING_COURIER",
    label: "التتبع والموزع",
    domains: ["SYNC_ALERTS_SUIVI", "RETURN_INSPECTION"],
  },
  {
    id: "ACCOUNTING_BANK",
    label: "المحاسبة والبنك",
    domains: ["ACCOUNTING_VIREMENT"],
  },
];

const SOURCE_LABELS: Record<string, string> = {
  "5m_poll": "5m Sync",
  webhook: "Webhook",
  agent: "Agent",
  system: "System",
  qr_scan: "QR Scan",
};

function getExecutiveStatusLabel(status: ColisParcelRecord["status"]): {
  label: string;
  cls: string;
} {
  switch (status) {
    case "FACTURE_VIRE":
      return {
        label: "FACTURÉ & VIRÉ — مؤكد بنكي",
        cls: "bg-emerald-500/15 text-[#10B981] border-emerald-500/35",
      };
    case "LIVRE_ATTENTE_VIREMENT":
      return {
        label: "LIVRÉ — بانتظار التحويل البنكي",
        cls: "bg-emerald-500/15 text-[#10B981] border-emerald-500/35",
      };
    case "EN_TRANSIT":
      return {
        label: "في الغايب — قيد التوصيل",
        cls: "bg-amber-500/15 text-amber-300 border-amber-500/35",
      };
    case "REPORTE":
      return {
        label: "مؤجّل — متابعة Widad",
        cls: "bg-amber-500/15 text-amber-300 border-amber-500/35",
      };
    case "RETOUR_EN_ROUTE":
      return {
        label: "مرتجع في الطريق",
        cls: "bg-[#EF4444]/15 text-[#EF4444] border-[#EF4444]/35",
      };
    case "STOCK_REINTEGRE":
      return {
        label: "STOCK RÉINTÉGRÉ — معاد للمخزون",
        cls: "bg-emerald-500/15 text-[#10B981] border-emerald-500/35",
      };
    case "RETOURS_BLOQUES":
      return {
        label: "RETOURS BLOQUÉS — فرق بصري",
        cls: "bg-[#EF4444]/15 text-[#EF4444] border-[#EF4444]/35",
      };
    default:
      return {
        label: "في الانتظار — بالمستودع",
        cls: "bg-white/10 text-slate-200 border-white/15",
      };
  }
}

function formatExecutiveTimestamp(displayTime: string): string {
  // Convert "YYYY-MM-DD HH:mm:ss" -> "YYYY-MM-DD • HH:mm"
  const parts = displayTime.split(" ");
  if (parts.length === 2) {
    return `${parts[0]} • ${parts[1].slice(0, 5)}`;
  }
  return displayTime;
}

export function Colis360LifecycleModal({
  parcel,
  onClose,
  onMatchVirementPdf,
  onManualResendLivre,
  onCreateVersionedShipment,
}: {
  parcel: ColisParcelRecord | null;
  onClose: () => void;
  onMatchVirementPdf: (unifiedCode: string) => void;
  onManualResendLivre: (unifiedCode: string) => void;
  onCreateVersionedShipment?: (
    parentCode: string,
    kind: "EXCHANGE" | "RESHIP"
  ) => void;
}) {
  const isClient = useSyncExternalStore(emptySubscribe, () => true, () => false);
  const [sortOrder, setSortOrder] = useState<"NEWEST_FIRST" | "OLDEST_FIRST">(
    "NEWEST_FIRST"
  );
  const [activeFilter, setActiveFilter] = useState<ExecutiveFilterGroup>("ALL");
  const [actionsMenuOpen, setActionsMenuOpen] = useState(false);

  const allEvents = useMemo(
    () => (parcel ? buildColis360Lifecycle(parcel, sortOrder) : []),
    [parcel, sortOrder]
  );

  const visibleEvents = useMemo(() => {
    if (activeFilter === "ALL") return allEvents;
    const tab = EXECUTIVE_FILTER_TABS.find((t) => t.id === activeFilter);
    if (!tab) return allEvents;
    return allEvents.filter((ev) => tab.domains.includes(ev.domain));
  }, [allEvents, activeFilter]);

  useEffect(() => {
    if (!parcel) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setActionsMenuOpen(false);
        onClose();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [parcel, onClose]);

  if (!parcel || !isClient) return null;

  const statusMeta = getExecutiveStatusLabel(parcel.status);
  const carrierFeeMad = parcel.bankVirementProof?.carrierFeesMad ?? 45;
  const estimatedNetProfit =
    parcel.codAmountMad -
    parcel.cogsMad -
    carrierFeeMad -
    parcel.pieceCommissionMad;

  // 6-Stage Horizontal DNA Progress Stepper
  const isDispatched = Boolean(parcel.ramassageScannedAtIso || parcel.blRef);
  const isWithCourier =
    isDispatched &&
    (parcel.status !== "EN_ATTENTE" || Boolean(parcel.livreurPhone));
  const isDelivered =
    parcel.status === "LIVRE_ATTENTE_VIREMENT" ||
    parcel.status === "FACTURE_VIRE";
  const isBankVerified =
    parcel.status === "FACTURE_VIRE" && Boolean(parcel.bankVirementProof?.verified);

  const dnaStages: Array<{
    step: number;
    label: string;
    state: "completed" | "active" | "pending";
  }> = [
    { step: 1, label: "الحاوية والمخزون", state: "completed" },
    { step: 2, label: "التأكيد والـ 6 حقول", state: "completed" },
    {
      step: 3,
      label: "مسح الخروج (Ramassage)",
      state: isDispatched ? "completed" : "active",
    },
    {
      step: 4,
      label: "التوصيل والموزع",
      state: isDelivered ? "completed" : isWithCourier ? "active" : "pending",
    },
    {
      step: 5,
      label: "تم التسليم (Livré)",
      state: isDelivered ? "completed" : "pending",
    },
    {
      step: 6,
      label: "التحويل البنكي (CIH BANK)",
      state: isBankVerified ? "completed" : isDelivered ? "active" : "pending",
    },
  ];

  const cleanPhoneIntl = parcel.activePhone.replace(/\D/g, "").startsWith("0")
    ? `212${parcel.activePhone.replace(/\D/g, "").slice(1)}`
    : parcel.activePhone.replace(/\D/g, "");

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/65 backdrop-blur-[8px]"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      {/* Executive Slide-Over Drawer (78vw on desktop, full viewport height, refined 1px #262A34 border) */}
      <div
        onClick={(e) => {
          e.stopPropagation();
          if (actionsMenuOpen) setActionsMenuOpen(false);
        }}
        style={{
          width: "min(78vw, 1280px)",
          maxWidth: "100vw",
          backgroundColor: "#121418",
          borderInlineStart: "1px solid #262A34",
        }}
        className="no-glass flex flex-col h-full text-white shadow-2xl overflow-hidden"
      >
        {/* 1. CLEAN SINGLE-ROW TOP HEADER BAR */}
        <header className="shrink-0 bg-[#1A1D24] border-b border-[#262A34] px-6 py-4 flex flex-wrap items-center justify-between gap-4">
          {/* Right (RTL Start): Unified Code, Brand Pill, Status Badge, Customer + City */}
          <div className="flex flex-wrap items-center gap-3 min-w-0">
            <span
              dir="ltr"
              className="text-lg font-black font-mono text-white tracking-tight"
            >
              {parcel.unifiedCode}
            </span>
            <span className="rounded-lg bg-[#021024]/70 border border-[#052659]/50 px-2.5 py-0.5 text-[11px] font-mono font-bold text-[#7DA0CA]">
              {parcel.brand}
            </span>
            <span
              className={`rounded-full border px-3 py-0.5 text-[11px] font-bold ${statusMeta.cls}`}
            >
              {statusMeta.label}
            </span>
            <span className="hidden sm:inline text-slate-600">|</span>
            <span className="text-xs font-medium text-[#94A3B8] truncate">
              {parcel.customerName} • {parcel.city}
            </span>
          </div>

          {/* Left (RTL End): Sort Toggle, Actions Dropdown, Primary Bank PDF CTA, Close */}
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() =>
                setSortOrder((p) =>
                  p === "NEWEST_FIRST" ? "OLDEST_FIRST" : "NEWEST_FIRST"
                )
              }
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#121418] border border-[#262A34] hover:border-slate-500 px-3 py-2 text-xs font-semibold text-slate-200 transition-colors cursor-pointer"
            >
              <ArrowDownUp className="h-3.5 w-3.5 text-[#7DA0CA]" />
              <span>
                {sortOrder === "NEWEST_FIRST"
                  ? "من الأحدث إلى الأقدم"
                  : "من الأقدم إلى الأحدث"}
              </span>
            </button>

            {/* Clean Single Actions Dropdown */}
            <div className="relative" onClick={(e) => e.stopPropagation()}>
              <button
                type="button"
                onClick={() => setActionsMenuOpen((prev) => !prev)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#121418] border border-[#262A34] hover:border-slate-500 px-3 py-2 text-xs font-semibold text-slate-200 transition-colors cursor-pointer"
              >
                <span>إجراءات الطلبية</span>
                <ChevronDown className="h-3.5 w-3.5 text-[#94A3B8]" />
              </button>

              {actionsMenuOpen && (
                <div className="absolute left-0 mt-2 w-56 rounded-xl bg-[#1A1D24] border border-[#262A34] shadow-2xl p-1.5 z-30 space-y-1 text-xs">
                  {onCreateVersionedShipment && (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          setActionsMenuOpen(false);
                          onCreateVersionedShipment(parcel.unifiedCode, "EXCHANGE");
                          onClose();
                        }}
                        className="w-full text-start px-3 py-2 rounded-lg hover:bg-white/[0.06] text-slate-200 font-semibold cursor-pointer"
                      >
                        + استبدال (-EX1)
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setActionsMenuOpen(false);
                          onCreateVersionedShipment(parcel.unifiedCode, "RESHIP");
                          onClose();
                        }}
                        className="w-full text-start px-3 py-2 rounded-lg hover:bg-white/[0.06] text-slate-200 font-semibold cursor-pointer"
                      >
                        + إعادة شحن (-R1)
                      </button>
                    </>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setActionsMenuOpen(false);
                      onManualResendLivre(parcel.unifiedCode);
                    }}
                    className="w-full text-start px-3 py-2 rounded-lg hover:bg-white/[0.06] text-[#7DA0CA] font-semibold flex items-center gap-2 cursor-pointer"
                  >
                    <RotateCw className="h-3.5 w-3.5" />
                    <span>إعادة إرسال رسالة التسليم ({parcel.manualResendCount})</span>
                  </button>
                </div>
              )}
            </div>

            {!isBankVerified && (
              <button
                type="button"
                onClick={() => onMatchVirementPdf(parcel.unifiedCode)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-brand-primary text-brand-canvas hover:bg-brand-muted px-3.5 py-2 text-xs font-bold transition-colors cursor-pointer"
              >
                <FileCheck2 className="h-4 w-4" />
                <span>مطابقة إثبات تحويل بنكي PDF</span>
              </button>
            )}

            <button
              type="button"
              onClick={onClose}
              aria-label="إغلاق"
              className="h-9 w-9 rounded-xl bg-[#121418] border border-[#262A34] hover:border-slate-500 flex items-center justify-center text-[#94A3B8] hover:text-white transition-colors cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </header>

        {/* 2. VISUAL 6-STAGE HORIZONTAL PROGRESS STEPPER (DNA BAR) */}
        <div
          style={{ backgroundColor: "#121418" }}
          className="shrink-0 border-b border-[#262A34] px-6 py-3.5 overflow-x-auto"
        >
          <div className="flex items-center justify-between gap-2">
            {dnaStages.map((stage, idx) => {
              const isDone = stage.state === "completed";
              const isActive = stage.state === "active";
              return (
                <React.Fragment key={stage.step}>
                  <div className="flex items-center gap-2 shrink-0">
                    <div
                      className={`h-6 w-6 rounded-full flex items-center justify-center text-[11px] font-mono font-bold border ${
                        isDone
                          ? "bg-[#10B981]/15 border-[#10B981] text-[#10B981]"
                          : isActive
                          ? "bg-[#7DA0CA]/15 border-[#7DA0CA] text-[#7DA0CA]"
                          : "bg-[#1A1D24] border-[#262A34] text-slate-500"
                      }`}
                    >
                      {isDone ? "✓" : isActive ? "⏳" : stage.step}
                    </div>
                    <span
                      className={`text-[11px] font-semibold whitespace-nowrap ${
                        isDone
                          ? "text-white"
                          : isActive
                          ? "text-[#7DA0CA]"
                          : "text-slate-500"
                      }`}
                    >
                      {stage.label}
                    </span>
                  </div>
                  {idx < dnaStages.length - 1 && (
                    <div
                      className={`flex-1 min-w-[12px] h-[2px] rounded-full ${
                        isDone ? "bg-[#10B981]/50" : "bg-[#262A34]"
                      }`}
                    />
                  )}
                </React.Fragment>
              );
            })}
          </div>
        </div>

        {/* 3. TWO-COLUMN EXECUTIVE SPLIT LAYOUT (34% Right Summary | 66% Left Timeline) */}
        <div style={{ backgroundColor: "#121418" }} className="flex-1 overflow-y-auto p-6">
          <div className="flex flex-wrap lg:flex-nowrap gap-6 items-start">
            {/* RIGHT STICKY SUMMARY COLUMN (~34% width) */}
            <aside
              style={{ flex: "0 0 34%", minWidth: "290px", maxWidth: "380px" }}
              className="shrink-0 space-y-4 lg:sticky lg:top-0"
            >
              {/* Card A: Product & Container */}
              <div className="rounded-2xl bg-[#1A1D24] border border-[#262A34] p-4 space-y-3">
                <div className="flex items-center justify-between text-xs text-[#94A3B8]">
                  <span className="font-bold text-white flex items-center gap-1.5">
                    <Ship className="h-3.5 w-3.5 text-[#7DA0CA]" />
                    <span>المنتج والحاوية</span>
                  </span>
                  <span dir="ltr" className="font-mono text-[11px] text-[#7DA0CA]">
                    {parcel.brand}
                  </span>
                </div>

                <div className="flex items-center gap-3.5">
                  <div
                    className="h-14 w-14 rounded-xl border border-[#262A34] flex flex-col items-center justify-center font-mono text-[10px] font-black shrink-0"
                    style={{
                      backgroundColor: parcel.thumbnailBg,
                      color: parcel.thumbnailAccent,
                    }}
                  >
                    <span>×{parcel.quantity}</span>
                    <span className="text-[9px] opacity-80">
                      {parcel.productDimensions.slice(0, 5)}
                    </span>
                  </div>
                  <div className="min-w-0 space-y-1">
                    <p className="text-sm font-bold text-white leading-snug">
                      {parcel.productName}
                    </p>
                    <p dir="ltr" className="text-[11px] font-mono text-[#94A3B8]">
                      SKU: <span className="text-white">{parcel.sku}</span> •{" "}
                      {parcel.productDimensions}
                    </p>
                    <p dir="ltr" className="text-[11px] font-mono text-[#94A3B8]">
                      Container:{" "}
                      <span className="text-slate-200">{parcel.containerId}</span>
                    </p>
                  </div>
                </div>
              </div>

              {/* Card B: Financial & Profit Breakdown (Tabular Numbers) */}
              <div className="rounded-2xl bg-[#1A1D24] border border-[#262A34] p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-white flex items-center gap-1.5">
                    <Coins className="h-3.5 w-3.5 text-[#10B981]" />
                    <span>الملخص المالي والربح الصافي</span>
                  </span>
                  <span className="text-[10px] font-mono text-[#94A3B8]">
                    {parcel.orderType}
                  </span>
                </div>

                <div className="space-y-2 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-[#94A3B8]">COD المتوقع</span>
                    <span dir="ltr" className="font-mono font-bold text-white tabular-nums">
                      {parcel.codAmountMad.toLocaleString("en-US")} MAD
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[#94A3B8]">تكلفة المنتج (COGS)</span>
                    <span dir="ltr" className="font-mono text-slate-300 tabular-nums">
                      -{parcel.cogsMad.toLocaleString("en-US")} MAD
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[#94A3B8]">مصاريف الشحن</span>
                    <span dir="ltr" className="font-mono text-slate-300 tabular-nums">
                      -{carrierFeeMad.toLocaleString("en-US")} MAD
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[#94A3B8]">عمولة المبيعات</span>
                    <span dir="ltr" className="font-mono text-slate-300 tabular-nums">
                      -{parcel.pieceCommissionMad.toLocaleString("en-US")} MAD
                    </span>
                  </div>
                </div>

                <div className="pt-3 border-t border-[#262A34] flex items-center justify-between">
                  <span className="text-xs font-bold text-white">
                    صافي الربح التقديري
                  </span>
                  <span
                    dir="ltr"
                    className="text-base font-black font-mono text-[#10B981] tabular-nums"
                  >
                    {estimatedNetProfit.toLocaleString("en-US")} MAD
                  </span>
                </div>
              </div>

              {/* Card C: Customer 6 Fields & Assigned Carrier / Courier */}
              <div className="rounded-2xl bg-[#1A1D24] border border-[#262A34] p-4 space-y-3 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-white flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5 text-[#7DA0CA]" />
                    <span>بيانات الزبون والموزع</span>
                  </span>
                  <span className="rounded-md bg-[#121418] border border-[#262A34] px-2 py-0.5 text-[10px] font-mono text-slate-300">
                    {parcel.channel}
                  </span>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[#94A3B8]">الزبون</span>
                    <span className="font-bold text-white">{parcel.customerName}</span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[#94A3B8]">الهاتف</span>
                    <div className="flex items-center gap-1.5">
                      <span dir="ltr" className="font-mono text-white tabular-nums">
                        {parcel.activePhone}
                      </span>
                      <a
                        href={`tel:${parcel.activePhone}`}
                        title="اتصال"
                        className="h-6 w-6 rounded-lg bg-[#121418] border border-[#262A34] hover:border-[#7DA0CA] flex items-center justify-center text-slate-300 hover:text-white"
                      >
                        <Phone className="h-3 w-3" />
                      </a>
                      <a
                        href={`https://wa.me/${cleanPhoneIntl}`}
                        target="_blank"
                        rel="noreferrer"
                        title="واتساب"
                        className="h-6 w-6 rounded-lg bg-[#121418] border border-[#262A34] hover:border-[#10B981] flex items-center justify-center text-[#10B981]"
                      >
                        <MessageCircle className="h-3 w-3" />
                      </a>
                    </div>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[#94A3B8]">المدينة</span>
                    <span className="font-semibold text-white">{parcel.city}</span>
                  </div>
                  <div className="flex items-start justify-between gap-3">
                    <span className="text-[#94A3B8] shrink-0">العنوان</span>
                    <span className="text-end text-slate-200 leading-relaxed">
                      {parcel.exactAddress}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[#94A3B8] flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      <span>الموعد المفضل</span>
                    </span>
                    <span dir="ltr" className="font-mono text-[11px] text-[#7DA0CA] tabular-nums">
                      {parcel.preferredDeliveryDate} • {parcel.preferredTimeSlot}
                    </span>
                  </div>
                </div>

                <div className="pt-3 border-t border-[#262A34] space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[#94A3B8] flex items-center gap-1">
                      <Truck className="h-3 w-3 text-[#7DA0CA]" />
                      <span>شركة التوصيل</span>
                    </span>
                    <span className="font-bold text-white">{parcel.carrierName}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[#94A3B8]">هاتف الموزع</span>
                    <span dir="ltr" className="font-mono text-amber-300 tabular-nums">
                      {parcel.livreurPhone ?? "قيد الإسناد"}
                    </span>
                  </div>
                </div>
              </div>
            </aside>

            {/* LEFT MAIN COLUMN (~66% width — Spacious Vertical Timeline) */}
            <section style={{ flex: "1 1 60%", minWidth: "320px" }} className="space-y-4">
              {/* Single-Row Clean Filter Pills (No Multi-Line Pile) */}
              <div className="flex items-center gap-2 overflow-x-auto pb-1">
                {EXECUTIVE_FILTER_TABS.map((tab) => {
                  const isActive = activeFilter === tab.id;
                  const count =
                    tab.id === "ALL"
                      ? allEvents.length
                      : allEvents.filter((ev) => tab.domains.includes(ev.domain))
                          .length;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveFilter(tab.id)}
                      className={`shrink-0 whitespace-nowrap rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                        isActive
                          ? "bg-[#052659] border-[#052659] text-white"
                          : "bg-[#1A1D24] border-[#262A34] text-[#94A3B8] hover:text-white"
                      }`}
                    >
                      {tab.id === "ALL" ? `${tab.label} (${count})` : tab.label}
                    </button>
                  );
                })}
              </div>

              {/* Connected Vertical Timeline Track */}
              <div className="relative ps-7">
                {/* Vertical Connecting Line (#262A34) */}
                <div
                  aria-hidden="true"
                  className="absolute top-3 bottom-3 start-2.5 w-[2px] bg-[#262A34]"
                />

                <div className="space-y-3.5">
                  {visibleEvents.map((ev) => {
                    const dotColor =
                      ev.tone === "emerald"
                        ? "#10B981"
                        : ev.tone === "red"
                        ? "#EF4444"
                        : ev.tone === "amber"
                        ? "#7DA0CA"
                        : "#052659";

                    return (
                      <article
                        key={ev.id}
                        className="relative rounded-2xl bg-[#1A1D24] border border-[#262A34] p-4 space-y-2.5 transition-colors hover:border-slate-600"
                      >
                        {/* Color-coded circular milestone dot on vertical track */}
                        <span
                          aria-hidden="true"
                          className="absolute top-5 -start-[23px] h-3 w-3 rounded-full ring-4 ring-[#121418]"
                          style={{ backgroundColor: dotColor }}
                        />

                        {/* Top Row: Clear Bold Title (Right) + Clean Timestamp & Source Tag (Left) */}
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <h4 className="text-sm font-bold text-white leading-snug">
                            {ev.titleAr}
                          </h4>
                          <div className="flex items-center gap-2 shrink-0">
                            <span
                              dir="ltr"
                              className="rounded-md bg-[#121418] border border-[#262A34] px-2 py-0.5 text-[10px] font-mono text-[#94A3B8]"
                            >
                              {SOURCE_LABELS[ev.source] ?? ev.source}
                            </span>
                            <span
                              dir="ltr"
                              className="text-[11px] font-mono text-[#94A3B8] tabular-nums"
                            >
                              {formatExecutiveTimestamp(ev.displayTime)}
                            </span>
                          </div>
                        </div>

                        {/* Body: Readable 1-2 line summary with 1.6 line-height */}
                        <p className="text-xs text-slate-300 leading-[1.6]">
                          {ev.description}
                        </p>

                        {/* Footer Metadata Chips */}
                        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#262A34]/80 text-[11px]">
                          <span className="rounded-lg bg-[#121418] border border-[#262A34] px-2.5 py-0.5 text-[#94A3B8]">
                            المسؤول: <strong className="text-slate-200">{ev.actor}</strong>
                          </span>
                          {ev.meta &&
                            Object.entries(ev.meta).map(([k, v]) => (
                              <span
                                key={k}
                                dir="ltr"
                                className="rounded-lg bg-[#121418] border border-[#262A34] px-2.5 py-0.5 font-mono text-[#94A3B8] tabular-nums"
                              >
                                {k}: <strong className="text-slate-200">{v}</strong>
                              </span>
                            ))}
                        </div>
                      </article>
                    );
                  })}
                </div>
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
