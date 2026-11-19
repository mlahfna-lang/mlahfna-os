"use client";

import React, { useState, useEffect, useRef } from "react";
import QRCode from "qrcode";
import {
  QrCode,
  Download,
  Printer,
  ExternalLink,
  Copy,
  Check,
  Sparkles,
  Save,
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  Globe,
  Upload,
  Eye,
  X,
  FileImage,
  FileText,
} from "lucide-react";
import type { HoldingBrandRecord } from "@/lib/brands/holding-brands-store";
import {
  addBrandPackagingDesign,
  buildDefaultLandingBundle,
  getBrandLandingBundle,
  getBrandPackagingDesigns,
  PACKAGING_DESIGN_TYPE_LABELS,
  removeBrandPackagingDesign,
  saveBrandLandingBundle,
  type BrandLandingBundle,
  type BrandPackagingDesignItem,
  type BrandPackagingDesignType,
  type BrandSocialChannel,
  type InsertCardFormat,
  type SocialChannelPlatform,
} from "@/lib/brands/brand-landing-store";

type StudioSubTab = "CONTENT" | "CHANNELS" | "QR_STUDIO";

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
  const [packagingDesigns, setPackagingDesigns] = useState<
    BrandPackagingDesignItem[]
  >(() => getBrandPackagingDesigns(brand.slug));
  const [studioTab, setStudioTab] = useState<StudioSubTab>("CONTENT");
  const [qrMode, setQrMode] = useState<"INSERT_CARD" | "RAW_QR">("INSERT_CARD");
  const [qrDataUrl, setQrDataUrl] = useState<string>("");
  const [qrSvgString, setQrSvgString] = useState<string>("");
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);

  // Saved Packaging, Gift Cards & Logos Vault state
  const [designTitle, setDesignTitle] = useState("");
  const [designType, setDesignType] =
    useState<BrandPackagingDesignType>("packaging_card");
  const [designNotes, setDesignNotes] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [previewDesign, setPreviewDesign] =
    useState<BrandPackagingDesignItem | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [prevBrandSlug, setPrevBrandSlug] = useState(brand.slug);
  if (prevBrandSlug !== brand.slug) {
    setPrevBrandSlug(brand.slug);
    setBundle(getBrandLandingBundle(brand.slug) ?? buildDefaultLandingBundle(brand));
    setPackagingDesigns(getBrandPackagingDesigns(brand.slug));
    setStudioTab("CONTENT");
    setDesignTitle("");
    setDesignNotes("");
    setSelectedFile(null);
    setUploadError(null);
    setPreviewDesign(null);
  }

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

  const formatFileSize = (bytes: number): string => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  const handleUploadDesign = (e: React.FormEvent) => {
    e.preventDefault();
    setUploadError(null);

    if (!designTitle.trim()) {
      setUploadError("يرجى إدخال عنوان التصميم أو البطاقة.");
      return;
    }
    if (!selectedFile) {
      setUploadError("يرجى اختيار ملف التصميم (صورة أو PDF).");
      return;
    }

    const saveItem = (fileUrl: string) => {
      const nextItem: BrandPackagingDesignItem = {
        id: `pkg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        title: designTitle.trim(),
        type: designType,
        notes: designNotes.trim() || undefined,
        fileName: selectedFile.name,
        fileSize: formatFileSize(selectedFile.size),
        fileUrl,
        createdAt: new Date().toISOString().slice(0, 10),
      };
      const updated = addBrandPackagingDesign(brand.slug, nextItem);
      setPackagingDesigns(updated);
      setDesignTitle("");
      setDesignNotes("");
      setSelectedFile(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
    };

    if (selectedFile.size <= 3 * 1024 * 1024) {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === "string") {
          saveItem(reader.result);
        }
      };
      reader.readAsDataURL(selectedFile);
    } else {
      saveItem(URL.createObjectURL(selectedFile));
    }
  };

  const handleRemoveDesign = (id: string) => {
    const updated = removeBrandPackagingDesign(brand.slug, id);
    setPackagingDesigns(updated);
    if (previewDesign?.id === id) setPreviewDesign(null);
  };

  return (
    <div className="space-y-5">
      {/* Studio Top Bar */}
      <div className="rounded-2xl bg-[#121418] border border-white/10 p-4 flex flex-wrap items-center justify-between gap-3 print:hidden">
        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              { id: "CONTENT", label: "1. محتوى صفحة الهبوط", icon: Sparkles },
              { id: "CHANNELS", label: "2. القنوات والتوجيه", icon: Globe },
              { id: "QR_STUDIO", label: "3. استوديو QR وبطاقات التغليف والهدايا", icon: QrCode },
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

      {/* TAB 1: LANDING CONTENT */}
      {studioTab === "CONTENT" && (
        <form
          onSubmit={handleSaveForm}
          className="rounded-2xl bg-[#121418] border border-white/10 p-6 space-y-5"
        >
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <div>
              <h3 className="text-sm font-bold text-white">
                محتوى صفحة الهبوط — {brand.name}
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

      {/* TAB 3: QR CODE & PACKAGING / GIFT INSERT CARD STUDIO */}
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
                        {(brand.logoDataUrl ?? bundle.logoDataUrl) ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={brand.logoDataUrl ?? bundle.logoDataUrl}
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
          {/* SAVED PACKAGING CARDS, GIFT CARDS & LOGOS VAULT */}
          <div className="pt-6 border-t border-white/10 space-y-4 print:hidden">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h4 className="text-sm font-bold text-white">
                  تصاميم التغليف والهدايا وشعاراتها المحفوظة ({packagingDesigns.length})
                </h4>
                <p className="text-xs text-[#94A3B8] mt-0.5">
                  رفع وحفظ بطاقات التغليف، بطاقات الهدايا، والشعارات الجاهزة للطباعة الخاصة بـ{" "}
                  <span className="text-white font-semibold">{brand.name}</span>
                </p>
              </div>
            </div>

            {/* Upload Form */}
            <form
              onSubmit={handleUploadDesign}
              className="rounded-xl bg-white/[0.02] border border-white/10 p-4 space-y-3"
            >
              <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
                <div className="md:col-span-4 min-w-0">
                  <label className="block text-[11px] font-bold text-[#94A3B8] mb-1">
                    عنوان التصميم / البطاقة
                  </label>
                  <input
                    className={inputCls}
                    placeholder="مثال: بطاقة تغليف رسمية V2"
                    value={designTitle}
                    onChange={(e) => setDesignTitle(e.target.value)}
                  />
                </div>
                <div className="md:col-span-3 min-w-0">
                  <label className="block text-[11px] font-bold text-[#94A3B8] mb-1">
                    التصنيف
                  </label>
                  <select
                    className={inputCls}
                    value={designType}
                    onChange={(e) =>
                      setDesignType(e.target.value as BrandPackagingDesignType)
                    }
                  >
                    <option value="packaging_card" className="bg-[#121418]">
                      {PACKAGING_DESIGN_TYPE_LABELS.packaging_card}
                    </option>
                    <option value="gift_card" className="bg-[#121418]">
                      {PACKAGING_DESIGN_TYPE_LABELS.gift_card}
                    </option>
                    <option value="logo_artwork" className="bg-[#121418]">
                      {PACKAGING_DESIGN_TYPE_LABELS.logo_artwork}
                    </option>
                  </select>
                </div>
                <div className="md:col-span-5 min-w-0">
                  <label className="block text-[11px] font-bold text-[#94A3B8] mb-1">
                    ملف التصميم (PNG, JPG, SVG, WebP, PDF)
                  </label>
                  <label className="flex items-center justify-between gap-2 w-full rounded-xl bg-[#121418] border border-dashed border-white/20 hover:border-[#EF4444] px-3 py-2 text-xs text-white cursor-pointer transition-colors overflow-hidden">
                    <span className="truncate text-[#94A3B8]">
                      {selectedFile ? selectedFile.name : "اختر ملف التصميم..."}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-lg bg-white/[0.06] border border-white/10 px-2.5 py-0.5 text-[11px] font-semibold text-white shrink-0">
                      <Upload className="h-3 w-3 text-[#EF4444]" />
                      <span>استعراض</span>
                    </span>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*,.pdf,.svg"
                      onChange={(e) =>
                        setSelectedFile(e.target.files?.[0] ?? null)
                      }
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                <div className="flex-1">
                  <label className="block text-[11px] font-bold text-[#94A3B8] mb-1">
                    ملاحظات الطباعة / المقاس (اختياري)
                  </label>
                  <input
                    className={inputCls}
                    placeholder="مثال: 85×55mm ورق 350g مطفي"
                    value={designNotes}
                    onChange={(e) => setDesignNotes(e.target.value)}
                  />
                </div>
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#EF4444] hover:bg-[#DC2626] px-4 py-2 text-xs font-bold text-white cursor-pointer shrink-0"
                >
                  <Upload className="h-3.5 w-3.5" />
                  <span>رفع وحفظ التصميم</span>
                </button>
              </div>

              {uploadError && (
                <p className="text-xs font-semibold text-[#EF4444]">
                  {uploadError}
                </p>
              )}
            </form>

            {/* Saved Designs Grid */}
            {packagingDesigns.length === 0 ? (
              <div className="rounded-xl border border-dashed border-white/10 p-6 text-center text-xs text-[#94A3B8]">
                لا توجد تصاميم محفوظة لهذا البراند بعد. يمكنك رفع بطاقات التغليف أو الهدايا أو الشعارات أعلاه.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {packagingDesigns.map((item) => {
                  const isPdf = item.fileName.toLowerCase().endsWith(".pdf");
                  return (
                    <div
                      key={item.id}
                      className="rounded-xl bg-white/[0.02] border border-white/10 p-3 flex flex-col justify-between gap-3"
                    >
                      <div className="space-y-2">
                        <div className="h-32 rounded-lg bg-[#0B0D10] border border-white/10 overflow-hidden flex items-center justify-center">
                          {isPdf ? (
                            <div className="flex flex-col items-center gap-1 text-[#94A3B8]">
                              <FileText className="h-8 w-8 text-[#EF4444]" />
                              <span className="text-[10px] font-mono">PDF</span>
                            </div>
                          ) : (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={item.fileUrl}
                              alt={item.title}
                              className="h-full w-full object-contain p-1.5"
                            />
                          )}
                        </div>
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <h5 className="text-xs font-bold text-white truncate">
                              {item.title}
                            </h5>
                            <span className="inline-flex items-center gap-1 mt-1 rounded-md bg-white/[0.06] border border-white/10 px-2 py-0.5 text-[10px] font-semibold text-[#94A3B8]">
                              <FileImage className="h-3 w-3 text-[#EF4444]" />
                              {PACKAGING_DESIGN_TYPE_LABELS[item.type]}
                            </span>
                          </div>
                          <span
                            dir="ltr"
                            className="text-[10px] font-mono text-[#94A3B8] tabular-nums shrink-0"
                          >
                            {item.fileSize}
                          </span>
                        </div>
                        {item.notes && (
                          <p className="text-[11px] text-[#94A3B8] line-clamp-2">
                            {item.notes}
                          </p>
                        )}
                      </div>

                      <div className="flex items-center justify-between gap-1.5 pt-2 border-t border-white/10">
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setPreviewDesign(item)}
                            className="inline-flex items-center gap-1 rounded-lg bg-white/[0.04] hover:bg-white/[0.1] border border-white/10 px-2.5 py-1 text-[11px] font-semibold text-white cursor-pointer"
                          >
                            <Eye className="h-3 w-3" />
                            <span>معاينة</span>
                          </button>
                          <a
                            href={item.fileUrl}
                            download={item.fileName}
                            className="inline-flex items-center gap-1 rounded-lg bg-white/[0.04] hover:bg-white/[0.1] border border-white/10 px-2.5 py-1 text-[11px] font-semibold text-white"
                          >
                            <Download className="h-3 w-3 text-emerald-400" />
                            <span>تحميل</span>
                          </a>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleRemoveDesign(item.id)}
                          className="p-1.5 rounded-lg text-[#94A3B8] hover:text-[#EF4444] hover:bg-white/[0.04] cursor-pointer"
                          title="حذف"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Preview Modal for Saved Packaging / Gift Card / Logo */}
      {previewDesign && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-2xl rounded-2xl bg-[#121418] border border-white/15 p-5 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div>
                <h4 className="text-sm font-bold text-white">
                  {previewDesign.title}
                </h4>
                <p className="text-xs text-[#94A3B8] mt-0.5">
                  {PACKAGING_DESIGN_TYPE_LABELS[previewDesign.type]} •{" "}
                  <span dir="ltr" className="font-mono tabular-nums">
                    {previewDesign.fileName} ({previewDesign.fileSize})
                  </span>
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewDesign(null)}
                className="p-1.5 rounded-lg bg-white/[0.04] text-[#94A3B8] hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="rounded-xl bg-[#0B0D10] border border-white/10 p-3 flex items-center justify-center max-h-[65vh] overflow-auto">
              {previewDesign.fileName.toLowerCase().endsWith(".pdf") ? (
                <iframe
                  src={previewDesign.fileUrl}
                  title={previewDesign.title}
                  className="w-full h-[55vh] rounded-lg"
                />
              ) : (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={previewDesign.fileUrl}
                  alt={previewDesign.title}
                  className="max-h-[58vh] w-auto object-contain rounded-lg"
                />
              )}
            </div>

            <div className="flex items-center justify-between pt-2">
              <span className="text-xs text-[#94A3B8]">
                {previewDesign.notes ?? ""}
              </span>
              <a
                href={previewDesign.fileUrl}
                download={previewDesign.fileName}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#EF4444] hover:bg-[#DC2626] px-4 py-2 text-xs font-bold text-white"
              >
                <Download className="h-3.5 w-3.5" />
                <span>تحميل الملف</span>
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
