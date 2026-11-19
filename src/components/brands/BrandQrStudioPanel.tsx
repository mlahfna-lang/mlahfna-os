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
} from "lucide-react";
import type { HoldingBrandRecord } from "@/lib/brands/holding-brands-store";
import {
  buildDefaultLandingConfig,
  getBrandLandingConfig,
  saveBrandLandingConfig,
  type BrandLandingConfig,
  type InsertCardFormat,
} from "@/lib/brands/brand-landing-store";

const inputCls =
  "w-full rounded-xl bg-[#121418] border border-white/10 px-3 py-2 text-xs text-white placeholder:text-slate-500 focus:border-[#EF4444] focus:outline-none transition-colors";

export function BrandQrStudioPanel({ brand }: { brand: HoldingBrandRecord }) {
  const [config, setConfig] = useState<BrandLandingConfig>(() =>
    getBrandLandingConfig(brand.slug) ?? buildDefaultLandingConfig(brand)
  );
  const [qrDataUrl, setQrDataUrl] = useState<string>("");
  const [qrSvgString, setQrSvgString] = useState<string>("");
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);

  const origin =
    typeof window !== "undefined" ? window.location.origin : "https://dash.mlahfna.com";
  const landingUrl = `${origin}/b/${brand.slug}?src=pkg_qr`;

  const [prevBrandSlug, setPrevBrandSlug] = useState(brand.slug);
  if (prevBrandSlug !== brand.slug) {
    setPrevBrandSlug(brand.slug);
    setConfig(getBrandLandingConfig(brand.slug) ?? buildDefaultLandingConfig(brand));
  }

  useEffect(() => {
    let active = true;
    QRCode.toDataURL(landingUrl, {
      width: 320,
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

  const handleSaveConfig = (e: React.FormEvent) => {
    e.preventDefault();
    saveBrandLandingConfig(config);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 3000);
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
    a.download = `${brand.slug}-packaging-qr.png`;
    a.click();
  };

  const handleDownloadSvg = () => {
    if (!qrSvgString) return;
    const blob = new Blob([qrSvgString], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${brand.slug}-packaging-qr.svg`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleFormatChange = (fmt: InsertCardFormat) => {
    const updated = { ...config, insertCardFormat: fmt };
    setConfig(updated);
    saveBrandLandingConfig(updated);
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT: LANDING PAGE & CARE BLOCK BUILDER (6 cols) */}
        <form
          onSubmit={handleSaveConfig}
          className="lg:col-span-6 rounded-2xl bg-[#121418] border border-white/10 p-5 space-y-4 print:hidden"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3.5">
            <div>
              <h2 className="text-sm font-bold text-white flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-[#EF4444]" />
                <span>منشئ صفحة الهبوط ومعلومات العناية ({brand.name})</span>
              </h2>
              <p className="text-[11px] text-[#94A3B8] mt-0.5">
                تظهر للعميل عند مسح QR التغليف وتعمل حتى بدون إنترنت (Offline-Resilient)
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleCopyLink}
                className="inline-flex items-center gap-1 rounded-lg bg-white/[0.04] border border-white/10 hover:border-white/25 px-2.5 py-1.5 text-[11px] text-white cursor-pointer"
              >
                {copiedUrl ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                <span>{copiedUrl ? "تم النسخ" : "نسخ الرابط"}</span>
              </button>
              <a
                href={`/b/${brand.slug}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 rounded-lg bg-white/[0.04] border border-white/10 hover:border-[#EF4444] px-2.5 py-1.5 text-[11px] text-white"
              >
                <ExternalLink className="h-3.5 w-3.5 text-[#EF4444]" />
                <span>معاينة الصفحة</span>
              </a>
            </div>
          </div>

          <div className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-[#94A3B8] mb-1">
                  عنوان الترحيب
                </label>
                <input
                  className={inputCls}
                  value={config.welcomeTitleAr}
                  onChange={(e) => setConfig({ ...config, welcomeTitleAr: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-[#94A3B8] mb-1">
                  شارة الأصالة (Authenticity Badge)
                </label>
                <input
                  className={inputCls}
                  value={config.authenticityBadgeAr}
                  onChange={(e) => setConfig({ ...config, authenticityBadgeAr: e.target.value })}
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-[#94A3B8] mb-1">
                رسالة الترحيب والشكر على التغليف
              </label>
              <textarea
                rows={2}
                className={inputCls}
                value={config.welcomeMessageAr}
                onChange={(e) => setConfig({ ...config, welcomeMessageAr: e.target.value })}
              />
            </div>

            <div className="rounded-xl bg-white/[0.02] border border-white/10 p-3.5 space-y-2.5">
              <span className="text-xs font-bold text-white flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-emerald-400" />
                <span>بطاقة العناية بالمنتج والضمان (Brand Care &amp; Guarantee)</span>
              </span>
              <input
                className={inputCls}
                placeholder="عنوان العناية بالمنتج"
                value={config.careTitleAr}
                onChange={(e) => setConfig({ ...config, careTitleAr: e.target.value })}
              />
              <textarea
                rows={3}
                className={inputCls}
                placeholder="مواصفات المقاس (4.50m x 1.50m) وإرشادات الغسل والعناية..."
                value={config.careDetailsAr}
                onChange={(e) => setConfig({ ...config, careDetailsAr: e.target.value })}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-[#94A3B8] mb-1">
                  رقم واتساب الرسمي (WhatsApp)
                </label>
                <input
                  dir="ltr"
                  className={`${inputCls} font-mono tabular-nums`}
                  value={config.whatsappNumber}
                  onChange={(e) => setConfig({ ...config, whatsappNumber: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-[#94A3B8] mb-1">
                  حساب إنستغرام (Instagram)
                </label>
                <input
                  dir="ltr"
                  className={`${inputCls} font-mono`}
                  value={config.instagramHandle}
                  onChange={(e) => setConfig({ ...config, instagramHandle: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-[#94A3B8] mb-1">
                  حساب تيك توك (TikTok)
                </label>
                <input
                  dir="ltr"
                  className={`${inputCls} font-mono`}
                  value={config.tiktokHandle}
                  onChange={(e) => setConfig({ ...config, tiktokHandle: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-[#94A3B8] mb-1">
                  صفحة فيسبوك (Facebook)
                </label>
                <input
                  dir="ltr"
                  className={`${inputCls} font-mono`}
                  value={config.facebookHandle}
                  onChange={(e) => setConfig({ ...config, facebookHandle: e.target.value })}
                />
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-white/10">
            {savedNotice ? (
              <span className="text-xs font-semibold text-emerald-400">
                ✓ تم حفظ الإعدادات وتحديث الذاكرة المحلية للعمل بدون إنترنت
              </span>
            ) : (
              <span className="text-[11px] font-mono text-[#94A3B8] truncate" dir="ltr">
                /b/{brand.slug}
              </span>
            )}
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#EF4444] hover:bg-[#DC2626] px-4 py-2 text-xs font-bold text-white cursor-pointer shadow-lg shadow-[#EF4444]/20"
            >
              <Save className="h-3.5 w-3.5" />
              <span>حفظ صفحة الهبوط</span>
            </button>
          </div>
        </form>

        {/* RIGHT: PRINT-READY PACKAGING & THANK-YOU INSERT CARD GENERATOR (6 cols) */}
        <div className="lg:col-span-6 rounded-2xl bg-[#121418] border border-white/10 p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3.5 print:hidden">
            <div>
              <h2 className="text-sm font-bold text-white flex items-center gap-2">
                <QrCode className="h-4 w-4 text-[#EF4444]" />
                <span>بطاقة التغليف والشكر الجاهزة للطباعة (Insert Card)</span>
              </h2>
              <p className="text-[11px] text-[#94A3B8] mt-0.5">
                تصميم جاهز للطباعة بمقاس 85×55mm أو A6 مع تصدير QR بصيغة PNG و SVG
              </p>
            </div>

            <div className="flex items-center gap-1.5">
              {(["85x55mm", "A6"] as const).map((fmt) => (
                <button
                  key={fmt}
                  type="button"
                  onClick={() => handleFormatChange(fmt)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-mono font-bold cursor-pointer transition-colors ${
                    config.insertCardFormat === fmt
                      ? "bg-[#EF4444] text-white"
                      : "bg-white/[0.04] border border-white/10 text-[#94A3B8] hover:text-white"
                  }`}
                >
                  {fmt}
                </button>
              ))}
            </div>
          </div>

          {/* LIVE PRINT-READY INSERT CARD PREVIEW */}
          <div className="flex justify-center py-2">
            <div
              className={`rounded-2xl bg-white text-[#121418] border border-slate-200 shadow-2xl overflow-hidden print:shadow-none print:border-slate-400 ${
                config.insertCardFormat === "85x55mm"
                  ? "w-full max-w-[420px] p-5"
                  : "w-full max-w-[460px] p-6"
              }`}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-2 flex-1 min-w-0">
                  {/* Brand Logo + Name */}
                  <div className="flex items-center gap-2.5">
                    {config.logoDataUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={config.logoDataUrl}
                        alt={config.brandName}
                        className="h-10 w-10 rounded-xl object-cover border border-slate-200 shrink-0"
                      />
                    ) : (
                      <div className="h-10 w-10 rounded-xl bg-[#121418] text-white flex items-center justify-center font-black text-sm shrink-0">
                        {config.logoInitials}
                      </div>
                    )}
                    <div>
                      <div className="text-sm font-black text-[#121418] leading-tight">
                        {config.brandName}
                      </div>
                      <div className="text-xs font-bold text-[#EF4444]" dir="rtl">
                        {config.brandNameAr}
                      </div>
                    </div>
                  </div>

                  {/* Welcome & Care Message */}
                  <div className="space-y-1 pt-1">
                    <div className="text-xs font-bold text-[#121418]">{config.welcomeTitleAr}</div>
                    <p className="text-[11px] text-slate-600 leading-relaxed">
                      {config.welcomeMessageAr}
                    </p>
                  </div>

                  {config.insertCardFormat === "A6" && (
                    <div className="rounded-xl bg-slate-100 border border-slate-200 p-2.5 space-y-1">
                      <div className="text-[11px] font-bold text-[#121418]">
                        {config.careTitleAr}
                      </div>
                      <p className="text-[10px] text-slate-600 leading-relaxed">
                        {config.careDetailsAr}
                      </p>
                    </div>
                  )}

                  {/* Readable Handles & WhatsApp for Manual Lookup */}
                  <div className="pt-2 border-t border-slate-200 space-y-1 text-[10px] font-mono text-slate-700 tabular-nums">
                    <div dir="ltr" className="font-bold text-[#121418]">
                      WhatsApp: {config.whatsappNumber}
                    </div>
                    <div dir="ltr" className="truncate">
                      IG: {config.instagramHandle} • TikTok: {config.tiktokHandle}
                    </div>
                  </div>
                </div>

                {/* Scannable QR Code */}
                <div className="flex flex-col items-center shrink-0 space-y-1">
                  {qrDataUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={qrDataUrl}
                      alt="Brand Landing QR Code"
                      className="h-28 w-28 rounded-xl border border-slate-200 p-1 bg-white"
                    />
                  ) : (
                    <div className="h-28 w-28 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center">
                      <QrCode className="h-10 w-10 text-slate-400" />
                    </div>
                  )}
                  <span className="text-[9px] font-mono font-bold text-slate-500 uppercase">
                    Scan for Care &amp; Support
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Export & Print Controls */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-white/10 print:hidden">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleDownloadPng}
                className="inline-flex items-center gap-1.5 rounded-xl bg-white/[0.04] border border-white/10 hover:border-white/25 px-3 py-2 text-xs font-semibold text-white cursor-pointer"
              >
                <Download className="h-3.5 w-3.5 text-emerald-400" />
                <span>تحميل QR (PNG)</span>
              </button>
              <button
                type="button"
                onClick={handleDownloadSvg}
                className="inline-flex items-center gap-1.5 rounded-xl bg-white/[0.04] border border-white/10 hover:border-white/25 px-3 py-2 text-xs font-semibold text-white cursor-pointer"
              >
                <Download className="h-3.5 w-3.5 text-sky-400" />
                <span>تحميل QR (SVG)</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#EF4444] hover:bg-[#DC2626] px-4 py-2 text-xs font-bold text-white cursor-pointer shadow-lg shadow-[#EF4444]/20"
            >
              <Printer className="h-3.5 w-3.5" />
              <span>طباعة بطاقة التغليف ({config.insertCardFormat})</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
