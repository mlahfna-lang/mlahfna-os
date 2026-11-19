"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  ShieldCheck,
  MessageCircle,
  Share2,
  Download,
  WifiOff,
  CheckCircle2,
  Copy,
  Check,
  Sparkles,
  ArrowLeft,
  Globe,
  Phone,
  ExternalLink,
} from "lucide-react";
import {
  buildAttributedInquiryWhatsAppUrl,
  buildBrandVCardPayload,
  getBrandLandingBundle,
  loadOfflineBrandSnapshot,
  saveOfflineBrandSnapshot,
  type BrandLandingBundle,
  type BrandSocialChannel,
  type OfflineBrandSnapshot,
  type SocialChannelPlatform,
} from "@/lib/brands/brand-landing-store";
import { BRANDS_UPDATED_EVENT } from "@/lib/brands/holding-brands-store";
import {
  BrandSocialIcon,
  type BrandSocialIconKey,
} from "@/components/ui/BrandSocialIcons";

const PLATFORM_TO_ICON: Partial<Record<SocialChannelPlatform, BrandSocialIconKey>> = {
  whatsapp: "WHATSAPP",
  instagram: "INSTAGRAM",
  tiktok: "TIKTOK",
  facebook: "FACEBOOK",
  messenger: "MESSENGER",
  snapchat: "SNAPCHAT",
  x: "X",
};

function snapshotToBundle(snap: OfflineBrandSnapshot): BrandLandingBundle {
  return {
    brandSlug: snap.brand.slug,
    brandName: snap.brand.name,
    brandNameAr: snap.brand.nameAr,
    logoDataUrl: snap.brand.logoDataUrl,
    logoInitials: snap.brand.logoInitials,
    landingConfig: snap.landingConfig,
    socialChannels: snap.socialChannels,
    inquiryPresets: snap.inquiryPresets,
    insertCardFormat: "85x55mm",
    lastChannelSyncAt: snap.savedAt,
  };
}

export function BrandPublicLandingView({ slug }: { slug: string }) {
  const [bundle, setBundle] = useState<BrandLandingBundle | null>(() => {
    const live = getBrandLandingBundle(slug);
    if (live) return live;
    const snap = loadOfflineBrandSnapshot(slug);
    return snap ? snapshotToBundle(snap) : null;
  });

  const [isOnline, setIsOnline] = useState<boolean>(
    typeof navigator !== "undefined" ? navigator.onLine : true
  );
  const [offlineCardView, setOfflineCardView] = useState(false);
  const [isCached, setIsCached] = useState(false);
  const [selectedPresetId, setSelectedPresetId] = useState<string>("");
  const [shareToast, setShareToast] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  useEffect(() => {
    const sync = () => {
      const live = getBrandLandingBundle(slug);
      if (live) {
        setBundle(live);
        saveOfflineBrandSnapshot(live);
        setIsCached(true);
      } else {
        const snap = loadOfflineBrandSnapshot(slug);
        if (snap) {
          setBundle(snapshotToBundle(snap));
          setIsCached(true);
        }
      }
    };
    sync();
    window.addEventListener(BRANDS_UPDATED_EVENT, sync);

    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    window.addEventListener("online", onOnline);
    window.addEventListener("offline", onOffline);

    return () => {
      window.removeEventListener(BRANDS_UPDATED_EVENT, sync);
      window.removeEventListener("online", onOnline);
      window.removeEventListener("offline", onOffline);
    };
  }, [slug]);

  if (!bundle) {
    return (
      <div className="min-h-screen bg-[#121418] text-white flex items-center justify-center p-6">
        <div className="max-w-md w-full rounded-2xl bg-white/[0.03] border border-white/10 p-6 text-center space-y-4">
          <h1 className="text-lg font-bold text-[#EF4444]">الصفحة غير متوفرة</h1>
          <p className="text-xs text-[#94A3B8]">
            لم يتم العثور على بيانات هذه العلامة التجارية ({slug}).
          </p>
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-xl bg-[#EF4444] px-4 py-2 text-xs font-bold text-white"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>العودة</span>
          </Link>
        </div>
      </div>
    );
  }

  const activePresets = bundle.inquiryPresets.filter((p) => p.active);
  const selectedPreset =
    activePresets.find((p) => p.id === selectedPresetId) ?? activePresets[0];
  const activeChannels: BrandSocialChannel[] = [...bundle.socialChannels]
    .filter((c) => c.active)
    .sort((a, b) => a.order - b.order);

  const whatsappDeepLink = buildAttributedInquiryWhatsAppUrl(bundle, selectedPreset);
  const landingUrl =
    typeof window !== "undefined"
      ? window.location.href
      : `https://dash.mlahfna.com/b/${bundle.brandSlug}`;

  const handleCopy = async (key: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      // Ignore clipboard failure
    }
  };

  const handleShare = async () => {
    const shareData = {
      title: `${bundle.brandName} (${bundle.brandNameAr})`,
      text: bundle.landingConfig.headline,
      url: landingUrl,
    };

    try {
      if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
        await navigator.share(shareData);
        setShareToast("تمت مشاركة بطاقة البراند بنجاح");
      } else {
        await navigator.clipboard.writeText(landingUrl);
        setShareToast("تم نسخ رابط بطاقة البراند للمشاركة");
      }
    } catch {
      try {
        await navigator.clipboard.writeText(landingUrl);
        setShareToast("تم نسخ رابط بطاقة البراند للمشاركة");
      } catch {
        setShareToast("تعذرت المشاركة التلقائية");
      }
    }
    setTimeout(() => setShareToast(null), 2800);
  };

  const handleDownloadVCard = () => {
    const vcf = buildBrandVCardPayload(bundle, landingUrl);
    const blob = new Blob([vcf], { type: "text/vcard;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${bundle.brandSlug}-contact.vcf`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const showOfflineBanner = !isOnline || offlineCardView;

  return (
    <div className="min-h-screen bg-[#121418] text-white py-8 px-4 flex justify-center">
      <div className="w-full max-w-lg space-y-5">
        {/* Top Offline Ready & Toggle Strip */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 px-3 py-1 text-[11px] font-semibold text-emerald-400">
            <CheckCircle2 className="h-3.5 w-3.5" />
            <span>
              {isCached
                ? "نسخة محفوظة للعمل بدون إنترنت (Offline Ready)"
                : "جاري الحفظ للعمل بدون إنترنت..."}
            </span>
          </span>

          <button
            type="button"
            onClick={() => setOfflineCardView((v) => !v)}
            className="text-[11px] font-mono text-[#94A3B8] hover:text-white underline cursor-pointer"
          >
            {offlineCardView ? "الوضع العادي" : "معاينة بطاقة Offline"}
          </button>
        </div>

        {showOfflineBanner && (
          <div className="flex items-center gap-2 rounded-xl bg-amber-500/15 border border-amber-500/30 px-3.5 py-2.5 text-xs text-amber-200">
            <WifiOff className="h-4 w-4 shrink-0 text-amber-400" />
            <span>
              أنت تشاهد النسخة المحفوظة محلياً. أرقام الهاتف، بطاقة .vcf، والحسابات متاحة للنسخ بدون إنترنت.
            </span>
          </div>
        )}

        {/* 1. BRAND MASTHEAD & REFERENCE SPECS CARD */}
        <div className="rounded-2xl bg-white/[0.03] border border-white/10 p-6 text-center space-y-4 shadow-2xl">
          <div className="flex justify-center">
            {bundle.logoDataUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={bundle.logoDataUrl}
                alt={bundle.brandName}
                className="h-20 w-20 rounded-2xl object-cover border border-white/15 shadow-lg"
              />
            ) : (
              <div className="h-20 w-20 rounded-2xl bg-[#EF4444]/15 border border-[#EF4444]/40 flex items-center justify-center text-2xl font-black font-mono text-white">
                {bundle.logoInitials}
              </div>
            )}
          </div>

          <div className="space-y-1.5">
            <h1 className="text-xl font-black text-white">{bundle.landingConfig.headline}</h1>
            <p className="text-xs text-[#94A3B8] leading-relaxed">{bundle.landingConfig.bio}</p>
          </div>

          {/* Care & Guarantee Note */}
          <div className="rounded-xl bg-[#121418] border border-white/10 p-4 text-start space-y-2">
            <div className="flex items-center gap-1.5 text-xs font-bold text-white">
              <ShieldCheck className="h-4 w-4 text-emerald-400 shrink-0" />
              <span>ضمان الأصالة والعناية بالمنتوج</span>
            </div>
            <p className="text-xs text-[#94A3B8] leading-relaxed">
              {bundle.landingConfig.careAndGuaranteeNote}
            </p>
          </div>

          {/* Reference Specs Pills */}
          {bundle.landingConfig.referenceSpecs.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-start">
              {bundle.landingConfig.referenceSpecs.map((spec) => (
                <div
                  key={spec.id}
                  className="rounded-xl bg-[#121418] border border-white/10 px-3 py-2 flex items-center justify-between gap-2 text-xs"
                >
                  <span className="text-[#94A3B8]">{spec.label}:</span>
                  <span dir="ltr" className="font-mono font-bold text-white tabular-nums">
                    {spec.value}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* 2. SMART INQUIRY TRIAGE + DIRECT SOCIAL BUTTONS */}
        <div className="rounded-2xl bg-white/[0.03] border border-white/10 p-5 space-y-4">
          <div className="flex items-center gap-2 text-xs font-bold text-white">
            <Sparkles className="h-4 w-4 text-[#EF4444]" />
            <span>اختر موضوع الاستفسار للتوجيه المباشر:</span>
          </div>

          {activePresets.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {activePresets.map((preset) => {
                const selected = selectedPreset?.id === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => setSelectedPresetId(preset.id)}
                    className={`px-3 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                      selected
                        ? "bg-[#EF4444] text-white shadow-md shadow-[#EF4444]/25"
                        : "bg-[#121418] border border-white/10 text-[#94A3B8] hover:text-white"
                    }`}
                  >
                    {preset.topic}
                  </button>
                );
              })}
            </div>
          )}

          {/* Primary WhatsApp CTA with QR Attribution */}
          <a
            href={whatsappDeepLink}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#EF4444] hover:bg-[#DC2626] px-4 py-3 text-xs font-bold text-white shadow-lg shadow-[#EF4444]/25 transition-all"
          >
            <MessageCircle className="h-4 w-4" />
            <span>
              إرسال رسالة واتساب ({selectedPreset?.topic ?? "دعم"})
            </span>
          </a>

          {/* Active Social Channels Touch Buttons */}
          <div className="space-y-2 pt-1">
            {activeChannels.map((ch) => {
              const iconKey = PLATFORM_TO_ICON[ch.platform];
              return (
                <a
                  key={ch.id}
                  href={ch.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full min-h-[48px] rounded-xl bg-[#121418] border border-white/10 hover:border-[#EF4444]/50 px-4 py-2.5 flex items-center justify-between gap-3 transition-all"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    {iconKey ? (
                      <BrandSocialIcon name={iconKey} className="h-5 w-5 shrink-0" />
                    ) : (
                      <Globe className="h-5 w-5 text-[#94A3B8] shrink-0" />
                    )}
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-white truncate">{ch.label}</div>
                      <div className="text-[11px] text-[#94A3B8] truncate">
                        {ch.supportRole} • {ch.availabilityNote}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span dir="ltr" className="text-[11px] font-mono text-[#94A3B8] tabular-nums hidden sm:inline">
                      {ch.handle}
                    </span>
                    <ExternalLink className="h-3.5 w-3.5 text-[#94A3B8]" />
                  </div>
                </a>
              );
            })}
          </div>

          {/* Share & Save vCard Actions */}
          <div className="grid grid-cols-2 gap-2.5 pt-2 border-t border-white/10">
            <button
              type="button"
              onClick={handleDownloadVCard}
              className="min-h-[48px] inline-flex items-center justify-center gap-1.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 px-3 text-xs font-bold text-white cursor-pointer"
            >
              <Download className="h-4 w-4 text-emerald-400" />
              <span>حفظ جهة الاتصال (.vcf)</span>
            </button>
            <button
              type="button"
              onClick={handleShare}
              className="min-h-[48px] inline-flex items-center justify-center gap-1.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 px-3 text-xs font-bold text-white cursor-pointer"
            >
              <Share2 className="h-4 w-4 text-[#EF4444]" />
              <span>مشاركة بطاقة البراند</span>
            </button>
          </div>

          {shareToast && (
            <p className="text-center text-xs font-semibold text-emerald-400">{shareToast}</p>
          )}
        </div>

        {/* 3. OFFLINE QUICK COPY KIT (PHONES & HANDLES) */}
        <div className="rounded-2xl bg-white/[0.03] border border-white/10 p-5 space-y-2.5">
          <h2 className="text-xs font-bold text-white">نسخ سريع للاتصال (يعمل بدون إنترنت)</h2>

          <div className="flex items-center justify-between rounded-xl bg-[#121418] border border-white/10 px-3.5 py-2.5 text-xs">
            <span className="flex items-center gap-2 text-[#94A3B8]">
              <Phone className="h-3.5 w-3.5" />
              <span>الهاتف / واتساب:</span>
            </span>
            <div className="flex items-center gap-2">
              <span dir="ltr" className="font-mono font-bold text-white tabular-nums">
                {bundle.landingConfig.whatsappNumber}
              </span>
              <button
                type="button"
                onClick={() => handleCopy("wa", bundle.landingConfig.whatsappNumber)}
                className="text-[#94A3B8] hover:text-white cursor-pointer"
              >
                {copiedKey === "wa" ? (
                  <Check className="h-3.5 w-3.5 text-emerald-400" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
              </button>
            </div>
          </div>

          {activeChannels.map((ch) => (
            <div
              key={`copy-${ch.id}`}
              className="flex items-center justify-between rounded-xl bg-[#121418] border border-white/10 px-3.5 py-2 text-xs"
            >
              <span className="text-[#94A3B8]">{ch.label}:</span>
              <div className="flex items-center gap-2">
                <span dir="ltr" className="font-mono text-white tabular-nums">
                  {ch.handle}
                </span>
                <button
                  type="button"
                  onClick={() => handleCopy(ch.id, ch.handle)}
                  className="text-[#94A3B8] hover:text-white cursor-pointer"
                >
                  {copiedKey === ch.id ? (
                    <Check className="h-3.5 w-3.5 text-emerald-400" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
