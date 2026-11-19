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
} from "lucide-react";
import {
  buildAttributedWhatsAppUrl,
  buildBrandVCard,
  cacheOfflineLandingPayload,
  getBrandLandingConfig,
  loadOfflineLandingPayload,
  type BrandLandingConfig,
} from "@/lib/brands/brand-landing-store";
import { BRANDS_UPDATED_EVENT } from "@/lib/brands/holding-brands-store";
import { BrandSocialIcon } from "@/components/ui/BrandSocialIcons";

export function BrandPublicLandingView({
  slug,
  sourceTag = "pkg_qr",
}: {
  slug: string;
  sourceTag?: string;
}) {
  const [config, setConfig] = useState<BrandLandingConfig | null>(() =>
    getBrandLandingConfig(slug) ?? loadOfflineLandingPayload(slug)
  );
  const [isOnline, setIsOnline] = useState<boolean>(
    typeof navigator !== "undefined" ? navigator.onLine : true
  );
  const [isOfflineCached, setIsOfflineCached] = useState<boolean>(false);
  const [shareFeedback, setShareFeedback] = useState<string | null>(null);
  const [copiedPhone, setCopiedPhone] = useState<boolean>(false);

  useEffect(() => {
    const sync = () => {
      const resolved =
        getBrandLandingConfig(slug) ?? loadOfflineLandingPayload(slug);
      if (resolved) {
        setConfig(resolved);
        cacheOfflineLandingPayload(resolved);
        setIsOfflineCached(true);
      }
    };
    sync();
    window.addEventListener(BRANDS_UPDATED_EVENT, sync);

    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    return () => {
      window.removeEventListener(BRANDS_UPDATED_EVENT, sync);
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, [slug]);

  if (!config) {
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

  const whatsappUrl = buildAttributedWhatsAppUrl(config, sourceTag);

  const handleNativeShare = async () => {
    const url = typeof window !== "undefined" ? window.location.href : "";
    const shareData = {
      title: `${config.brandName} (${config.brandNameAr})`,
      text: `${config.welcomeTitleAr} — ${config.authenticityBadgeAr}`,
      url,
    };

    try {
      if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
        await navigator.share(shareData);
        setShareFeedback("تمت مشاركة صفحة البراند بنجاح");
      } else if (typeof navigator !== "undefined" && navigator.clipboard) {
        await navigator.clipboard.writeText(url);
        setShareFeedback("تم نسخ رابط صفحة البراند للمشاركة");
      }
    } catch {
      try {
        await navigator.clipboard.writeText(url);
        setShareFeedback("تم نسخ رابط صفحة البراند للمشاركة");
      } catch {
        setShareFeedback("تعذرت المشاركة التلقائية");
      }
    }
    setTimeout(() => setShareFeedback(null), 3000);
  };

  const handleDownloadVCard = () => {
    const vcard = buildBrandVCard(config);
    const blob = new Blob([vcard], { type: "text/vcard;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${config.brandSlug}-contact.vcf`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleCopyPhone = async () => {
    try {
      await navigator.clipboard.writeText(config.whatsappNumber);
      setCopiedPhone(true);
      setTimeout(() => setCopiedPhone(false), 2000);
    } catch {
      // Ignore clipboard failure
    }
  };

  return (
    <div className="min-h-screen bg-[#121418] text-white py-8 px-4 flex justify-center">
      <div className="w-full max-w-lg space-y-5">
        {/* Status Strip: Offline Ready & Network Indicator */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 px-3 py-1 text-[11px] font-mono font-semibold text-emerald-400">
            <CheckCircle2 className="h-3.5 w-3.5" />
            <span>{isOfflineCached ? "Offline Ready" : "Caching Offline..."}</span>
          </span>

          {!isOnline && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/15 border border-amber-500/30 px-3 py-1 text-[11px] font-mono text-amber-300">
              <WifiOff className="h-3.5 w-3.5" />
              <span>وضع عدم الاتصال — البيانات محفوظة محلياً</span>
            </span>
          )}
        </div>

        {/* Brand Identity Hero Card */}
        <div className="rounded-2xl bg-white/[0.03] border border-white/10 p-6 text-center space-y-4 shadow-2xl">
          <div className="flex justify-center">
            {config.logoDataUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={config.logoDataUrl}
                alt={config.brandName}
                className="h-20 w-20 rounded-2xl object-cover border border-white/15 shadow-lg"
              />
            ) : (
              <div className="h-20 w-20 rounded-2xl bg-[#EF4444]/15 border border-[#EF4444]/40 flex items-center justify-center text-2xl font-black font-mono text-white">
                {config.logoInitials}
              </div>
            )}
          </div>

          <div className="space-y-1.5">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/25 text-[11px] font-semibold text-emerald-400">
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>{config.authenticityBadgeAr}</span>
            </span>

            <h1 className="text-xl font-black text-white pt-1">{config.welcomeTitleAr}</h1>
            <p className="text-xs text-[#94A3B8] leading-relaxed">{config.welcomeMessageAr}</p>
          </div>

          {/* Primary Action: WhatsApp with QR Source Attribution */}
          <div className="pt-2 space-y-2.5">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#EF4444] hover:bg-[#DC2626] py-3 px-4 text-xs font-bold text-white shadow-lg shadow-[#EF4444]/25 transition-all"
            >
              <MessageCircle className="h-4 w-4" />
              <span>تواصل فوري عبر واتساب (خدمة العملاء)</span>
            </a>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={handleDownloadVCard}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 py-2.5 px-3 text-xs font-semibold text-white cursor-pointer transition-colors"
              >
                <Download className="h-3.5 w-3.5 text-emerald-400" />
                <span>حفظ جهة الاتصال (.vcf)</span>
              </button>

              <button
                type="button"
                onClick={handleNativeShare}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 py-2.5 px-3 text-xs font-semibold text-white cursor-pointer transition-colors"
              >
                <Share2 className="h-3.5 w-3.5 text-[#EF4444]" />
                <span>مشاركة صفحة البراند</span>
              </button>
            </div>

            {shareFeedback && (
              <p className="text-[11px] text-emerald-400 font-medium">{shareFeedback}</p>
            )}
          </div>
        </div>

        {/* Brand Info & Product Care / Guarantee Block */}
        <div className="rounded-2xl bg-white/[0.03] border border-white/10 p-5 space-y-2.5">
          <div className="flex items-center gap-2 text-xs font-bold text-white">
            <Sparkles className="h-4 w-4 text-[#EF4444]" />
            <span>{config.careTitleAr}</span>
          </div>
          <p className="text-xs text-[#94A3B8] leading-relaxed">{config.careDetailsAr}</p>
        </div>

        {/* Official Contact & Social Handles Card */}
        <div className="rounded-2xl bg-white/[0.03] border border-white/10 p-5 space-y-3">
          <h2 className="text-xs font-bold text-white">الحسابات الرسمية وأرقام التواصل</h2>

          <div className="space-y-2 text-xs">
            <div className="flex items-center justify-between rounded-xl bg-[#121418] border border-white/10 px-3.5 py-2.5">
              <div className="flex items-center gap-2.5">
                <BrandSocialIcon name="WHATSAPP" className="h-4 w-4 shrink-0" />
                <span className="text-[#94A3B8]">واتساب:</span>
              </div>
              <div className="flex items-center gap-2">
                <span dir="ltr" className="font-mono font-bold text-white tabular-nums">
                  {config.whatsappNumber}
                </span>
                <button
                  type="button"
                  onClick={handleCopyPhone}
                  className="text-[#94A3B8] hover:text-white cursor-pointer"
                  title="نسخ الرقم"
                >
                  {copiedPhone ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between rounded-xl bg-[#121418] border border-white/10 px-3.5 py-2.5">
              <div className="flex items-center gap-2.5">
                <BrandSocialIcon name="INSTAGRAM" className="h-4 w-4 shrink-0" />
                <span className="text-[#94A3B8]">إنستغرام:</span>
              </div>
              <span dir="ltr" className="font-mono text-white">
                {config.instagramHandle}
              </span>
            </div>

            <div className="flex items-center justify-between rounded-xl bg-[#121418] border border-white/10 px-3.5 py-2.5">
              <div className="flex items-center gap-2.5">
                <BrandSocialIcon name="TIKTOK" className="h-4 w-4 shrink-0" />
                <span className="text-[#94A3B8]">تيك توك:</span>
              </div>
              <span dir="ltr" className="font-mono text-white">
                {config.tiktokHandle}
              </span>
            </div>

            <div className="flex items-center justify-between rounded-xl bg-[#121418] border border-white/10 px-3.5 py-2.5">
              <div className="flex items-center gap-2.5">
                <BrandSocialIcon name="FACEBOOK" className="h-4 w-4 shrink-0" />
                <span className="text-[#94A3B8]">فيسبوك:</span>
              </div>
              <span dir="ltr" className="font-mono text-white">
                {config.facebookHandle}
              </span>
            </div>
          </div>
        </div>

        {/* Attribution Footer */}
        <p className="text-center text-[10px] font-mono text-[#94A3B8]">
          Mlahfna Holding OS • Source Attribution:{" "}
          <span className="text-white">QR-{config.brandSlug.toUpperCase()}</span>
        </p>
      </div>
    </div>
  );
}
