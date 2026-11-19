"use client";

import React, { useState, useEffect } from "react";
import QRCode from "qrcode";
import {
  QrCode,
  Download,
  Printer,
  ExternalLink,
  Copy,
  Check,
  ShieldCheck,
  Sparkles,
  Save,
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  MessageSquare,
  Globe,
} from "lucide-react";
import type { HoldingBrandRecord } from "@/lib/brands/holding-brands-store";
import {
  buildDefaultLandingBundle,
  getBrandLandingBundle,
  saveBrandLandingBundle,
  type BrandInquiryPreset,
  type BrandLandingBundle,
  type BrandSocialChannel,
  type InquiryChannelPlatform,
  type InsertCardFormat,
  type SocialChannelPlatform,
} from "@/lib/brands/brand-landing-store";

type StudioSubTab = "CONTENT" | "CHANNELS" | "PRESETS" | "QR_STUDIO";

const PLATFORMS: Array<{ id: SocialChannelPlatform; label: string }> = [
  { id: "whatsapp", label: "WhatsApp" },
  { id: "instagram", label: "Instagram" },
  { id: "tiktok", label: "TikTok" },
  { id: "facebook", label: "Facebook" },
  { id: "messenger", label: "Messenger" },
  { id: "snapchat", label: "Snapchat" },
  { id: "x", label: "X" },
  { id: "website", label: "Website" },
];

const inputCls =
  "w-full rounded-xl bg-[#121418] border border-white/10 px-3 py-2 text-xs text-white placeholder:text-slate-500 focus:border-[#EF4444] focus:outline-none transition-colors";

export function BrandQrStudioPanel({ brand }: { brand: HoldingBrandRecord }) {
  const [bundle, setBundle] = useState<BrandLandingBundle>(() =>
    getBrandLandingBundle(brand.slug) ?? buildDefaultLandingBundle(brand)
  );
  const [prevBrandSlug, setPrevBrandSlug] = useState(brand.slug);
  if (prevBrandSlug !== brand.slug) {
    setPrevBrandSlug(brand.slug);
    setBundle(getBrandLandingBundle(brand.slug) ?? buildDefaultLandingBundle(brand));
  }

  const [studioTab, setStudioTab] = useState<StudioSubTab>("CONTENT");
  const [qrMode, setQrMode] = useState<"INSERT_CARD" | "RAW_QR">("INSERT_CARD");
  const [qrDataUrl, setQrDataUrl] = useState<string>("");
  const [qrSvgString, setQrSvgString] = useState<string>("");
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const [previewPresetIdx, setPreviewPresetIdx] = useState(0);

  const origin =
    typeof window !== "undefined" ? window.location.origin : "https://dash.mlahfna.com";
  const landingUrl = `${origin}/b/${brand.slug}`;

  useEffect(() => {
    let active = true;
    QRCode.toDataURL(landingUrl, {
      width: 480,
      margin: 2,
      color: { dark: "#121418", light: "#FFFFFF" },
    })
      .then((url) => {
        if (active) setQrDataUrl(url);
      })
      .catch(() => {});

    QRCode.toString(landingUrl, {
      type: "svg",
      margin: 2,
      color: { dark: "#121418", light: "#FFFFFF" },
    })
      .then((svg) => {
        if (active) setQrSvgString(svg);
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, [landingUrl]);

  const persistBundle = (next: BrandLandingBundle) => {
    setBundle(next);
    saveBrandLandingBundle(next);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2500);
  };

  const handleSaveForm = (e: React.FormEvent) => {
    e.preventDefault();
    persistBundle(bundle);
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(landingUrl);
      setCopiedUrl(true);
      setTimeout(() => setCopiedUrl(false), 2000);
    } catch {
      // Ignore clipboard failure
    }
  };

  const handleDownloadPng = () => {
    if (!qrDataUrl) return;
    const a = document.createElement("a");
    a.href = qrDataUrl;
    a.download = `${brand.slug}-qr-highres.png`;
    a.click();
  };

  const handleDownloadSvg = () => {
    if (!qrSvgString) return;
    const blob = new Blob([qrSvgString], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${brand.slug}-qr-vector.svg`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Spec Row Handlers
  const addSpecRow = () => {
    setBundle((prev) => ({
      ...prev,
      landingConfig: {
        ...prev.landingConfig,
        referenceSpecs: [
          ...prev.landingConfig.referenceSpecs,
          { id: `spec-${Date.now()}`, label: "", value: "" },
        ],
      },
    }));
  };

  const updateSpecRow = (id: string, field: "label" | "value", val: string) => {
    setBundle((prev) => ({
      ...prev,
      landingConfig: {
        ...prev.landingConfig,
        referenceSpecs: prev.landingConfig.referenceSpecs.map((s) =>
          s.id === id ? { ...s, [field]: val } : s
        ),
      },
    }));
  };

  const removeSpecRow = (id: string) => {
    setBundle((prev) => ({
      ...prev,
      landingConfig: {
        ...prev.landingConfig,
        referenceSpecs: prev.landingConfig.referenceSpecs.filter((s) => s.id !== id),
      },
    }));
  };

  // Social Channels Handlers
  const addChannelRow = () => {
    const newCh: BrandSocialChannel = {
      id: `ch-${Date.now()}`,
      platform: "website",
      label: "الموقع الرسمي",
      handle: `@${brand.slug}`,
      url: `https://mlahfna.com/${brand.slug}`,
      active: true,
      order: bundle.socialChannels.length + 1,
      supportRole: "الدعم العام",
      availabilityNote: "24/7",
    };
    setBundle((prev) => ({
      ...prev,
      socialChannels: [...prev.socialChannels, newCh],
    }));
  };

  const updateChannel = (
    id: string,
    patch: Partial<BrandSocialChannel>
  ) => {
    setBundle((prev) => ({
      ...prev,
      socialChannels: prev.socialChannels.map((c) =>
        c.id === id ? { ...c, ...patch } : c
      ),
    }));
  };

  const moveChannel = (index: number, dir: -1 | 1) => {
    const target = index + dir;
    if (target < 0 || target >= bundle.socialChannels.length) return;
    const copy = [...bundle.socialChannels];
    const [item] = copy.splice(index, 1);
    copy.splice(target, 0, item);
    const reordered = copy.map((c, idx) => ({ ...c, order: idx + 1 }));
    setBundle((prev) => ({ ...prev, socialChannels: reordered }));
  };

  const removeChannel = (id: string) => {
    setBundle((prev) => ({
      ...prev,
      socialChannels: prev.socialChannels.filter((c) => c.id !== id),
    }));
  };

  // Inquiry Presets Handlers
  const addPresetRow = () => {
    const newPreset: BrandInquiryPreset = {
      id: `inq-${Date.now()}`,
      topic: "استفسار جديد",
      channelPlatform: "whatsapp",
      prefilledTemplate: `السلام عليكم فريق ${brand.nameAr}، بغيت مساعدة بخصوص...`,
      active: true,
    };
    setBundle((prev) => ({
      ...prev,
      inquiryPresets: [...prev.inquiryPresets, newPreset],
    }));
  };

  const updatePreset = (id: string, patch: Partial<BrandInquiryPreset>) => {
    setBundle((prev) => ({
      ...prev,
      inquiryPresets: prev.inquiryPresets.map((p) =>
        p.id === id ? { ...p, ...patch } : p
      ),
    }));
  };

  const removePreset = (id: string) => {
    setBundle((prev) => ({
      ...prev,
      inquiryPresets: prev.inquiryPresets.filter((p) => p.id !== id),
    }));
  };

  const activePresetForPreview =
    bundle.inquiryPresets[previewPresetIdx] ?? bundle.inquiryPresets[0];

  return (
    <div className="space-y-5">
      {/* Studio Top Bar */}
      <div className="rounded-2xl bg-[#121418] border border-white/10 p-4 flex flex-wrap items-center justify-between gap-3 print:hidden">
        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              { id: "CONTENT", label: "1. المحتوى والمواصفات", icon: Sparkles },
              { id: "CHANNELS", label: "2. القنوات والتوجيه", icon: Globe },
              { id: "PRESETS", label: "3. قوالب استفسارات خدمة العملاء", icon: MessageSquare },
              { id: "QR_STUDIO", label: "4. استوديو QR وبطاقة التغليف", icon: QrCode },
            ] as const
          ).map((t) => {
            const Icon = t.icon;
            const active = studioTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setStudioTab(t.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold cursor-pointer transition-all ${
                  active
                    ? "bg-[#EF4444] text-white"
                    : "bg-white/[0.03] border border-white/10 text-[#94A3B8] hover:text-white"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {savedNotice && (
            <span className="text-xs font-semibold text-emerald-400">
              ✓ تم الحفظ والمزامنة مع خدمة العملاء
            </span>
          )}
          <button
            type="button"
            onClick={handleCopyLink}
            className="inline-flex items-center gap-1 rounded-xl bg-white/[0.04] border border-white/10 hover:border-white/25 px-3 py-2 text-xs text-white cursor-pointer"
          >
            {copiedUrl ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
            <span>{copiedUrl ? "تم نسخ الرابط" : "نسخ رابط /b/"}</span>
          </button>
          <a
            href={`/b/${brand.slug}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 rounded-xl bg-white/[0.04] border border-white/10 hover:border-[#EF4444] px-3 py-2 text-xs font-semibold text-white"
          >
            <ExternalLink className="h-3.5 w-3.5 text-[#EF4444]" />
            <span>فتح الصفحة العامة</span>
          </a>
        </div>
      </div>

      {/* TAB 1: LANDING CONTENT & REFERENCE SPECS */}
      {studioTab === "CONTENT" && (
        <form
          onSubmit={handleSaveForm}
          className="rounded-2xl bg-[#121418] border border-white/10 p-6 space-y-5"
        >
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <div>
              <h3 className="text-sm font-bold text-white">
                محتوى صفحة الهبوط والمواصفات المرجعية — {brand.name}
              </h3>
              <p className="text-xs text-[#94A3B8] mt-0.5">
                آخر مزامنة:{" "}
                <span dir="ltr" className="font-mono tabular-nums">
                  {bundle.lastChannelSyncAt.slice(0, 19).replace("T", " ")}
                </span>
              </p>
            </div>
            <label className="inline-flex items-center gap-2 text-xs text-white cursor-pointer">
              <input
                type="checkbox"
                checked={bundle.landingConfig.enabled}
                onChange={(e) =>
                  setBundle({
                    ...bundle,
                    landingConfig: { ...bundle.landingConfig, enabled: e.target.checked },
                  })
                }
                className="accent-[#EF4444] rounded"
              />
              <span>تفعيل الصفحة العامة</span>
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[11px] font-bold text-[#94A3B8] mb-1">
                العنوان الرئيسي (Headline)
              </label>
              <input
                className={inputCls}
                value={bundle.landingConfig.headline}
                onChange={(e) =>
                  setBundle({
                    ...bundle,
                    landingConfig: { ...bundle.landingConfig, headline: e.target.value },
                  })
                }
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[11px] font-bold text-[#94A3B8] mb-1">
                  الهاتف الأساسي
                </label>
                <input
                  dir="ltr"
                  className={`${inputCls} font-mono tabular-nums`}
                  value={bundle.landingConfig.primaryPhone}
                  onChange={(e) =>
                    setBundle({
                      ...bundle,
                      landingConfig: { ...bundle.landingConfig, primaryPhone: e.target.value },
                    })
                  }
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-[#94A3B8] mb-1">
                  رقم واتساب
                </label>
                <input
                  dir="ltr"
                  className={`${inputCls} font-mono tabular-nums`}
                  value={bundle.landingConfig.whatsappNumber}
                  onChange={(e) =>
                    setBundle({
                      ...bundle,
                      landingConfig: { ...bundle.landingConfig, whatsappNumber: e.target.value },
                    })
                  }
                />
              </div>
            </div>
            <div className="sm:col-span-2">
              <label className="block text-[11px] font-bold text-[#94A3B8] mb-1">
                نبذة تعريفية (Bio)
              </label>
              <textarea
                rows={2}
                className={inputCls}
                value={bundle.landingConfig.bio}
                onChange={(e) =>
                  setBundle({
                    ...bundle,
                    landingConfig: { ...bundle.landingConfig, bio: e.target.value },
                  })
                }
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-[11px] font-bold text-[#94A3B8] mb-1">
                ملاحظة العناية بالمنتج وضمان الأصالة (Care &amp; Guarantee Note)
              </label>
              <textarea
                rows={2}
                className={inputCls}
                value={bundle.landingConfig.careAndGuaranteeNote}
                onChange={(e) =>
                  setBundle({
                    ...bundle,
                    landingConfig: {
                      ...bundle.landingConfig,
                      careAndGuaranteeNote: e.target.value,
                    },
                  })
                }
              />
            </div>
          </div>

          {/* Structured Reference Specs Editor */}
          <div className="rounded-xl bg-white/[0.02] border border-white/10 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-white flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-emerald-400" />
                <span>المواصفات المرجعية (Reference Specs)</span>
              </span>
              <button
                type="button"
                onClick={addSpecRow}
                className="inline-flex items-center gap-1 rounded-lg bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 px-2.5 py-1 text-[11px] text-white cursor-pointer"
              >
                <Plus className="h-3 w-3 text-[#EF4444]" />
                <span>إضافة مواصفة</span>
              </button>
            </div>

            <div className="space-y-2">
              {bundle.landingConfig.referenceSpecs.map((spec) => (
                <div key={spec.id} className="grid grid-cols-12 gap-2 items-center">
                  <input
                    className={`${inputCls} col-span-5`}
                    placeholder="التسمية (مثال: الأبعاد القياسية)"
                    value={spec.label}
                    onChange={(e) => updateSpecRow(spec.id, "label", e.target.value)}
                  />
                  <input
                    dir="ltr"
                    className={`${inputCls} col-span-6 font-mono tabular-nums`}
                    placeholder="القيمة (مثال: 4.50m × 1.50m)"
                    value={spec.value}
                    onChange={(e) => updateSpecRow(spec.id, "value", e.target.value)}
                  />
                  <button
                    type="button"
                    onClick={() => removeSpecRow(spec.id)}
                    className="col-span-1 flex justify-center text-[#94A3B8] hover:text-[#EF4444] cursor-pointer"
                    title="حذف"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#EF4444] hover:bg-[#DC2626] px-5 py-2.5 text-xs font-bold text-white cursor-pointer"
            >
              <Save className="h-4 w-4" />
              <span>حفظ ومزامنة المحتوى</span>
            </button>
          </div>
        </form>
      )}

      {/* TAB 2: SOCIAL CHANNELS & CUSTOMER SERVICE ROUTING */}
      {studioTab === "CHANNELS" && (
        <form
          onSubmit={handleSaveForm}
          className="rounded-2xl bg-[#121418] border border-white/10 p-6 space-y-4"
        >
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <div>
              <h3 className="text-sm font-bold text-white">
                قنوات التواصل الاجتماعي وتوجيه خدمة العملاء ({bundle.socialChannels.length})
              </h3>
              <p className="text-xs text-[#94A3B8]">
                إضافة، تعديل، إعادة ترتيب، وتفعيل القنوات مع دور خدمة العملاء وأوقات التوافر
              </p>
            </div>
            <button
              type="button"
              onClick={addChannelRow}
              className="inline-flex items-center gap-1 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 px-3 py-1.5 text-xs font-bold text-white cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5 text-[#EF4444]" />
              <span>إضافة قناة</span>
            </button>
          </div>

          <div className="space-y-2.5">
            {bundle.socialChannels.map((ch, idx) => (
              <div
                key={ch.id}
                className="rounded-xl bg-white/[0.02] border border-white/10 p-3 grid grid-cols-1 md:grid-cols-12 gap-2.5 items-center"
              >
                <div className="md:col-span-2">
                  <select
                    className={inputCls}
                    value={ch.platform}
                    onChange={(e) =>
                      updateChannel(ch.id, {
                        platform: e.target.value as SocialChannelPlatform,
                      })
                    }
                  >
                    {PLATFORMS.map((p) => (
                      <option key={p.id} value={p.id} className="bg-[#121418]">
                        {p.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="md:col-span-2">
                  <input
                    className={inputCls}
                    placeholder="التسمية"
                    value={ch.label}
                    onChange={(e) => updateChannel(ch.id, { label: e.target.value })}
                  />
                </div>
                <div className="md:col-span-2">
                  <input
                    dir="ltr"
                    className={`${inputCls} font-mono tabular-nums`}
                    placeholder="Handle / Phone"
                    value={ch.handle}
                    onChange={(e) => updateChannel(ch.id, { handle: e.target.value })}
                  />
                </div>
                <div className="md:col-span-2">
                  <input
                    className={inputCls}
                    placeholder="دور خدمة العملاء"
                    value={ch.supportRole}
                    onChange={(e) => updateChannel(ch.id, { supportRole: e.target.value })}
                  />
                </div>
                <div className="md:col-span-2">
                  <input
                    className={inputCls}
                    placeholder="التوافر"
                    value={ch.availabilityNote}
                    onChange={(e) =>
                      updateChannel(ch.id, { availabilityNote: e.target.value })
                    }
                  />
                </div>
                <div className="md:col-span-2 flex items-center justify-end gap-1.5">
                  <label className="inline-flex items-center gap-1 text-[11px] text-white cursor-pointer">
                    <input
                      type="checkbox"
                      checked={ch.active}
                      onChange={(e) => updateChannel(ch.id, { active: e.target.checked })}
                      className="accent-[#EF4444]"
                    />
                    <span>مفعّل</span>
                  </label>
                  <button
                    type="button"
                    onClick={() => moveChannel(idx, -1)}
                    className="p-1 rounded bg-white/[0.04] text-[#94A3B8] hover:text-white cursor-pointer"
                    title="أعلى"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveChannel(idx, 1)}
                    className="p-1 rounded bg-white/[0.04] text-[#94A3B8] hover:text-white cursor-pointer"
                    title="أسفل"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => removeChannel(ch.id)}
                    className="p-1 rounded text-[#94A3B8] hover:text-[#EF4444] cursor-pointer"
                    title="حذف"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#EF4444] hover:bg-[#DC2626] px-5 py-2.5 text-xs font-bold text-white cursor-pointer"
            >
              <Save className="h-4 w-4" />
              <span>حفظ القنوات ومزامنة خدمة العملاء</span>
            </button>
          </div>
        </form>
      )}

      {/* TAB 3: CUSTOMER SERVICE INQUIRY PRESETS BUILDER */}
      {studioTab === "PRESETS" && (
        <form
          onSubmit={handleSaveForm}
          className="rounded-2xl bg-[#121418] border border-white/10 p-6 space-y-5"
        >
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <div>
              <h3 className="text-sm font-bold text-white">
                قوالب الاستفسار السريع لخدمة العملاء (Inquiry Presets)
              </h3>
              <p className="text-xs text-[#94A3B8]">
                تضاف إليها تلقائياً شارة مصدر الـ QR لتوجيه وكلاء خدمة العملاء فوراً
              </p>
            </div>
            <button
              type="button"
              onClick={addPresetRow}
              className="inline-flex items-center gap-1 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 px-3 py-1.5 text-xs font-bold text-white cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5 text-[#EF4444]" />
              <span>إضافة قالب استفسار</span>
            </button>
          </div>

          <div className="space-y-3">
            {bundle.inquiryPresets.map((preset, idx) => (
              <div
                key={preset.id}
                className="rounded-xl bg-white/[0.02] border border-white/10 p-3.5 space-y-2.5"
              >
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-center">
                  <div className="sm:col-span-4">
                    <input
                      className={inputCls}
                      placeholder="الموضوع (Topic)"
                      value={preset.topic}
                      onChange={(e) => updatePreset(preset.id, { topic: e.target.value })}
                    />
                  </div>
                  <div className="sm:col-span-3">
                    <select
                      className={inputCls}
                      value={preset.channelPlatform}
                      onChange={(e) =>
                        updatePreset(preset.id, {
                          channelPlatform: e.target.value as InquiryChannelPlatform,
                        })
                      }
                    >
                      <option value="whatsapp" className="bg-[#121418]">WhatsApp</option>
                      <option value="instagram" className="bg-[#121418]">Instagram</option>
                      <option value="messenger" className="bg-[#121418]">Messenger</option>
                      <option value="general" className="bg-[#121418]">عام (General)</option>
                    </select>
                  </div>
                  <div className="sm:col-span-5 flex items-center justify-end gap-3">
                    <button
                      type="button"
                      onClick={() => setPreviewPresetIdx(idx)}
                      className="text-[11px] font-mono text-emerald-400 hover:underline cursor-pointer"
                    >
                      معاينة الرسالة
                    </button>
                    <label className="inline-flex items-center gap-1 text-xs text-white cursor-pointer">
                      <input
                        type="checkbox"
                        checked={preset.active}
                        onChange={(e) => updatePreset(preset.id, { active: e.target.checked })}
                        className="accent-[#EF4444]"
                      />
                      <span>مفعّل</span>
                    </label>
                    <button
                      type="button"
                      onClick={() => removePreset(preset.id)}
                      className="text-[#94A3B8] hover:text-[#EF4444] cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
                <textarea
                  rows={2}
                  className={inputCls}
                  value={preset.prefilledTemplate}
                  onChange={(e) =>
                    updatePreset(preset.id, { prefilledTemplate: e.target.value })
                  }
                />
              </div>
            ))}
          </div>

          {activePresetForPreview && (
            <div className="rounded-xl bg-white/[0.03] border border-white/10 p-4 space-y-1.5 text-xs">
              <span className="text-[10px] font-mono uppercase text-[#94A3B8]">
                معاينة رسالة واتساب المولّدة تلقائياً:
              </span>
              <p className="text-white leading-relaxed whitespace-pre-line">
                {`${activePresetForPreview.prefilledTemplate}\n[المصدر: بطاقة QR - براند ${bundle.brandName} | الموضوع: ${activePresetForPreview.topic}]`}
              </p>
            </div>
          )}

          <div className="flex justify-end">
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#EF4444] hover:bg-[#DC2626] px-5 py-2.5 text-xs font-bold text-white cursor-pointer"
            >
              <Save className="h-4 w-4" />
              <span>حفظ القوالب ومزامنة خدمة العملاء</span>
            </button>
          </div>
        </form>
      )}

      {/* TAB 4: QR CODE & PACKAGING / GIFT INSERT CARD STUDIO */}
      {studioTab === "QR_STUDIO" && (
        <div className="rounded-2xl bg-[#121418] border border-white/10 p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4 print:hidden">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setQrMode("INSERT_CARD")}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer ${
                  qrMode === "INSERT_CARD"
                    ? "bg-[#EF4444] text-white"
                    : "bg-white/[0.04] border border-white/10 text-[#94A3B8] hover:text-white"
                }`}
              >
                بطاقة التغليف والهدايا (Insert Card)
              </button>
              <button
                type="button"
                onClick={() => setQrMode("RAW_QR")}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer ${
                  qrMode === "RAW_QR"
                    ? "bg-[#EF4444] text-white"
                    : "bg-white/[0.04] border border-white/10 text-[#94A3B8] hover:text-white"
                }`}
              >
                رمز QR خام عالي الدقة (Raw High-Res)
              </button>
            </div>

            {qrMode === "INSERT_CARD" && (
              <div className="flex items-center gap-1.5">
                {(["85x55mm", "A6"] as const).map((fmt: InsertCardFormat) => (
                  <button
                    key={fmt}
                    type="button"
                    onClick={() => persistBundle({ ...bundle, insertCardFormat: fmt })}
                    className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold cursor-pointer ${
                      bundle.insertCardFormat === fmt
                        ? "bg-white text-[#121418]"
                        : "bg-white/[0.04] border border-white/10 text-[#94A3B8]"
                    }`}
                  >
                    {fmt}
                  </button>
                ))}
              </div>
            )}
          </div>

          {qrMode === "RAW_QR" ? (
            <div className="flex flex-col items-center justify-center py-6 space-y-4">
              {qrDataUrl && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={qrDataUrl}
                  alt="High-Res Brand QR"
                  className="h-56 w-56 rounded-2xl bg-white p-3 border border-white/15 shadow-xl"
                />
              )}
              <div dir="ltr" className="text-xs font-mono text-[#94A3B8] tabular-nums">
                {landingUrl}
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={handleCopyLink}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-white/[0.04] border border-white/10 px-4 py-2 text-xs font-semibold text-white cursor-pointer"
                >
                  <Copy className="h-3.5 w-3.5" />
                  <span>نسخ الرابط</span>
                </button>
                <button
                  type="button"
                  onClick={handleDownloadPng}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-white/[0.04] border border-white/10 px-4 py-2 text-xs font-semibold text-white cursor-pointer"
                >
                  <Download className="h-3.5 w-3.5 text-emerald-400" />
                  <span>تحميل PNG</span>
                </button>
                <button
                  type="button"
                  onClick={handleDownloadSvg}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-white/[0.04] border border-white/10 px-4 py-2 text-xs font-semibold text-white cursor-pointer"
                >
                  <Download className="h-3.5 w-3.5 text-sky-400" />
                  <span>تحميل SVG</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-5">
              {/* PRINT-READY INSERT CARD */}
              <div className="flex justify-center py-2">
                <div
                  className={`rounded-2xl bg-white text-[#121418] border border-slate-200 shadow-2xl overflow-hidden print:shadow-none print:border-slate-400 ${
                    bundle.insertCardFormat === "85x55mm"
                      ? "w-full max-w-[440px] p-5"
                      : "w-full max-w-[500px] p-6"
                  }`}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="space-y-2 flex-1 min-w-0">
                      <div className="flex items-center gap-2.5">
                        {bundle.logoDataUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={bundle.logoDataUrl}
                            alt={bundle.brandName}
                            className="h-10 w-10 rounded-xl object-cover border border-slate-200 shrink-0"
                          />
                        ) : (
                          <div className="h-10 w-10 rounded-xl bg-[#121418] text-white flex items-center justify-center font-black text-sm shrink-0">
                            {bundle.logoInitials}
                          </div>
                        )}
                        <div>
                          <div className="text-sm font-black text-[#121418]">
                            {bundle.brandName}
                          </div>
                          <div className="text-xs font-bold text-[#EF4444]" dir="rtl">
                            {bundle.brandNameAr}
                          </div>
                        </div>
                      </div>

                      <div className="text-xs font-bold text-[#121418]">
                        {bundle.landingConfig.headline}
                      </div>
                      <p className="text-[11px] text-slate-600 leading-relaxed">
                        {bundle.landingConfig.careAndGuaranteeNote}
                      </p>

                      <div className="pt-2 border-t border-slate-200 space-y-1 text-[10px] font-mono text-slate-700 tabular-nums">
                        <div dir="ltr" className="font-bold text-[#121418]">
                          WhatsApp: {bundle.landingConfig.whatsappNumber}
                        </div>
                        <div dir="ltr" className="truncate">
                          {bundle.socialChannels
                            .filter((c) => c.active && c.platform !== "whatsapp")
                            .slice(0, 2)
                            .map((c) => `${c.platform.toUpperCase()}: ${c.handle}`)
                            .join(" • ")}
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-col items-center shrink-0 space-y-1">
                      {qrDataUrl && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={qrDataUrl}
                          alt="Packaging QR Code"
                          className="h-28 w-28 rounded-xl border border-slate-200 p-1 bg-white"
                        />
                      )}
                      <span className="text-[9px] font-mono font-bold text-slate-500 uppercase">
                        Scan for Care &amp; Support
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-white/10 print:hidden">
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={handleDownloadPng}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-white/[0.04] border border-white/10 px-3 py-2 text-xs font-semibold text-white cursor-pointer"
                  >
                    <Download className="h-3.5 w-3.5 text-emerald-400" />
                    <span>PNG</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleDownloadSvg}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-white/[0.04] border border-white/10 px-3 py-2 text-xs font-semibold text-white cursor-pointer"
                  >
                    <Download className="h-3.5 w-3.5 text-sky-400" />
                    <span>SVG</span>
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#EF4444] hover:bg-[#DC2626] px-4 py-2 text-xs font-bold text-white cursor-pointer"
                >
                  <Printer className="h-3.5 w-3.5" />
                  <span>طباعة البطاقة ({bundle.insertCardFormat})</span>
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
