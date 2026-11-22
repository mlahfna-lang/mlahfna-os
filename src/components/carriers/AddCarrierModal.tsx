"use client";

import React, { useEffect, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { Truck, X, Plus, ShieldCheck } from "lucide-react";
import { AddCarrierSchema, type AddCarrierInput } from "@/features/carriers/types";

export interface AddCarrierModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreateCarrier: (input: AddCarrierInput) => void;
}

const emptySubscribe = () => () => {};

const ACCENT_PRESETS = ["#B51A2B", "#FFA586", "#10B981", "#EF4444", "#F59E0B", "#38BDF8"];

export function AddCarrierModal({
  isOpen,
  onClose,
  onCreateCarrier,
}: AddCarrierModalProps) {
  const isClient = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  const [name, setName] = useState("");
  const [nameAr, setNameAr] = useState("");
  const [code, setCode] = useState("");
  const [baseUrl, setBaseUrl] = useState("https://api.carrier.ma/v1");
  const [customerId, setCustomerId] = useState("");
  const [apiKey, setApiKey] = useState("");
  const [webhookSecret, setWebhookSecret] = useState("");
  const [defaultFeeMad, setDefaultFeeMad] = useState("45");
  const [slaHours, setSlaHours] = useState("24");
  const [accentColor, setAccentColor] = useState("#B51A2B");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || !isClient) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const parsed = AddCarrierSchema.safeParse({
      name,
      nameAr,
      code,
      baseUrl,
      customerId,
      apiKey,
      webhookSecret,
      defaultFeeMad: Number(defaultFeeMad),
      slaHours: Number(slaHours),
      accentColor,
    });

    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "يرجى التحقق من جميع الحقول المطلوبة");
      return;
    }

    onCreateCarrier(parsed.data);
    setName("");
    setNameAr("");
    setCode("");
    setCustomerId("");
    setApiKey("");
    setWebhookSecret("");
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
        className="w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-2xl bg-[#1A1D24] border border-[#262A34] shadow-2xl text-white"
      >
        <div className="h-1 w-full bg-gradient-to-r from-[#690C25] via-[#B51A2B] to-[#FFA586]" />

        <div className="p-5 border-b border-[#262A34] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-[#B51A2B]/20 border border-[#B51A2B]/40 flex items-center justify-center text-[#FFA586]">
              <Truck className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">إضافة شركة توصيل جديدة</h3>
              <p className="text-xs text-slate-400">
                ربط API، ويب هوك، مزامنة 5 دقائق، وإنشاء BL / تيكيت تلقائياً
              </p>
            </div>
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
            <div className="rounded-xl bg-[#EF4444]/15 border border-[#EF4444]/40 px-3.5 py-2.5 text-[#EF4444] font-semibold">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-300 font-semibold mb-1">
                الاسم التجاري (Latin) *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="مثال: Digylog Express"
                className="w-full rounded-xl bg-[#121418] border border-[#262A34] px-3 py-2 text-white focus:border-[#B51A2B] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-slate-300 font-semibold mb-1">
                الاسم بالعربية *
              </label>
              <input
                type="text"
                required
                value={nameAr}
                onChange={(e) => setNameAr(e.target.value)}
                placeholder="مثال: ديجيلوغ إكسبريس"
                className="w-full rounded-xl bg-[#121418] border border-[#262A34] px-3 py-2 text-white focus:border-[#B51A2B] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-slate-300 font-semibold mb-1">
                رمز الشركة (BL Code) *
              </label>
              <input
                type="text"
                required
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
                placeholder="DGL"
                maxLength={8}
                dir="ltr"
                className="w-full rounded-xl bg-[#121418] border border-[#262A34] px-3 py-2 font-mono text-white focus:border-[#B51A2B] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-slate-300 font-semibold mb-1">
                تعريفة التوصيل (MAD)
              </label>
              <input
                type="number"
                min={0}
                value={defaultFeeMad}
                onChange={(e) => setDefaultFeeMad(e.target.value)}
                dir="ltr"
                className="w-full rounded-xl bg-[#121418] border border-[#262A34] px-3 py-2 font-mono text-white tabular-nums focus:border-[#B51A2B] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-slate-300 font-semibold mb-1">
                مدة التسليم SLA (ساعة)
              </label>
              <input
                type="number"
                min={6}
                value={slaHours}
                onChange={(e) => setSlaHours(e.target.value)}
                dir="ltr"
                className="w-full rounded-xl bg-[#121418] border border-[#262A34] px-3 py-2 font-mono text-white tabular-nums focus:border-[#B51A2B] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-slate-300 font-semibold mb-1">
              رابط API الأساسي (Base URL) *
            </label>
            <input
              type="url"
              required
              value={baseUrl}
              onChange={(e) => setBaseUrl(e.target.value)}
              dir="ltr"
              className="w-full rounded-xl bg-[#121418] border border-[#262A34] px-3 py-2 font-mono text-white focus:border-[#B51A2B] focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-300 font-semibold mb-1">
                معرّف الحساب (Customer ID) *
              </label>
              <input
                type="text"
                required
                value={customerId}
                onChange={(e) => setCustomerId(e.target.value)}
                placeholder="MLH-CARRIER-01"
                dir="ltr"
                className="w-full rounded-xl bg-[#121418] border border-[#262A34] px-3 py-2 font-mono text-white focus:border-[#B51A2B] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-slate-300 font-semibold mb-1">
                مفتاح API (API Key / Token) *
              </label>
              <input
                type="password"
                required
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder="••••••••••••"
                dir="ltr"
                className="w-full rounded-xl bg-[#121418] border border-[#262A34] px-3 py-2 font-mono text-white focus:border-[#B51A2B] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-slate-300 font-semibold mb-1">
              سر توقيع الويب هوك (Webhook HMAC Secret) *
            </label>
            <input
              type="password"
              required
              value={webhookSecret}
              onChange={(e) => setWebhookSecret(e.target.value)}
              placeholder="whsec_••••••••"
              dir="ltr"
              className="w-full rounded-xl bg-[#121418] border border-[#262A34] px-3 py-2 font-mono text-white focus:border-[#B51A2B] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-slate-300 font-semibold mb-1.5">
              اللون المميز للشركة
            </label>
            <div className="flex items-center gap-2">
              {ACCENT_PRESETS.map((hex) => (
                <button
                  key={hex}
                  type="button"
                  onClick={() => setAccentColor(hex)}
                  className={`h-7 w-7 rounded-full border-2 cursor-pointer transition-transform ${
                    accentColor === hex ? "border-white scale-110" : "border-transparent"
                  }`}
                  style={{ backgroundColor: hex }}
                  aria-label={`Color ${hex}`}
                />
              ))}
            </div>
          </div>

          <div className="pt-3 border-t border-[#262A34] flex items-center justify-between gap-3">
            <span className="inline-flex items-center gap-1.5 text-[11px] text-emerald-400">
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>تفعيل مزامنة 5 دقائق + رسالة Livré تلقائية</span>
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl bg-[#121418] border border-[#262A34] px-4 py-2 font-bold text-slate-300 hover:text-white cursor-pointer"
              >
                إلغاء
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#B51A2B] hover:bg-[#690C25] px-4 py-2 font-bold text-white cursor-pointer"
              >
                <Plus className="h-4 w-4" />
                <span>إضافة وتفعيل الشركة</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>,
    document.body
  );
}
