"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  Share2,
  Download,
  WifiOff,
  CheckCircle2,
  ArrowLeft,
  Globe,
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

const PLATFORM_ORDER: SocialChannelPlatform[] = [
  "whatsapp",
  "instagram",
  "tiktok",
  "facebook",
  "messenger",
  "snapchat",
  "x",
];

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
  const [isCached, setIsCached] = useState(false);
  const [shareToast, setShareToast] = useState<string | null>(null);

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

  // Filter active channels and order strictly: WhatsApp, Instagram, TikTok, Facebook, Messenger, Snapchat, X
  const activeChannels: BrandSocialChannel[] = [...bundle.socialChannels]
    .filter((c) => c.active && PLATFORM_ORDER.includes(c.platform))
    .sort((a, b) => {
      const idxA = PLATFORM_ORDER.indexOf(a.platform);
      const idxB = PLATFORM_ORDER.indexOf(b.platform);
      return idxA - idxB;
    });

  const landingUrl =
    typeof window !== "undefined"
      ? window.location.href
      : `https://dash.mlahfna.com/b/${bundle.brandSlug}`;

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

  return (
    <div className="min-h-screen bg-[#121418] text-white py-10 px-4 flex justify-center">
      <div className="w-full max-w-md space-y-5">
        {/* Top Offline Ready Badge */}
        <div className="flex flex-wrap items-center justify-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 px-3 py-1 text-[11px] font-semibold text-emerald-400">
            <CheckCircle2 className="h-3.5 w-3.5" />
            <span>{isCached ? "Offline Ready" : "Caching..."}</span>
          </span>

          {!isOnline && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/15 border border-amber-500/30 px-3 py-1 text-[11px] text-amber-200">
              <WifiOff className="h-3.5 w-3.5" />
              <span>وضع عدم الاتصال</span>
            </span>
          )}
        </div>

        {/* Brand Masthead (Logo, Brand Name, Short Bio) */}
        <div className="rounded-2xl bg-white/[0.03] border border-white/10 p-6 text-center space-y-3 shadow-2xl">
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

          <div className="space-y-1">
            <h1 className="text-xl font-black text-white">
              {bundle.brandName} <span className="text-[#EF4444]">({bundle.brandNameAr})</span>
            </h1>
            <p className="text-xs text-[#94A3B8] leading-relaxed">{bundle.landingConfig.bio}</p>
          </div>
        </div>

        {/* Clean Vertical Stack of Direct Social Media Links (7 Platforms) */}
        <div className="space-y-2.5">
          {activeChannels.map((ch) => {
            const iconKey = PLATFORM_TO_ICON[ch.platform];
            const href =
              ch.platform === "whatsapp"
                ? buildAttributedInquiryWhatsAppUrl(bundle)
                : ch.url;

            return (
              <a
                key={ch.id}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full min-h-[52px] rounded-2xl bg-white/[0.03] hover:bg-white/[0.06] border border-white/10 hover:border-[#EF4444]/60 px-4 py-3 flex items-center justify-between gap-3 transition-all"
              >
                <div className="flex items-center gap-3 min-w-0">
                  {iconKey ? (
                    <BrandSocialIcon name={iconKey} className="h-5 w-5 shrink-0" />
                  ) : (
                    <Globe className="h-5 w-5 text-[#94A3B8] shrink-0" />
                  )}
                  <span className="text-sm font-bold text-white truncate">{ch.label}</span>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <span dir="ltr" className="text-xs font-mono text-[#94A3B8] tabular-nums">
                    {ch.handle}
                  </span>
                  <ExternalLink className="h-3.5 w-3.5 text-[#94A3B8]" />
                </div>
              </a>
            );
          })}
        </div>

        {/* Save Contact (.vcf) & Share Actions */}
        <div className="grid grid-cols-2 gap-2.5 pt-1">
          <button
            type="button"
            onClick={handleDownloadVCard}
            className="min-h-[48px] inline-flex items-center justify-center gap-1.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 px-3 text-xs font-bold text-white cursor-pointer transition-colors"
          >
            <Download className="h-4 w-4 text-emerald-400" />
            <span>حفظ جهة الاتصال (.vcf)</span>
          </button>
          <button
            type="button"
            onClick={handleShare}
            className="min-h-[48px] inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#EF4444] hover:bg-[#DC2626] px-3 text-xs font-bold text-white cursor-pointer transition-colors"
          >
            <Share2 className="h-4 w-4" />
            <span>مشاركة البطاقة</span>
          </button>
        </div>

        {shareToast && (
          <p className="text-center text-xs font-semibold text-emerald-400">{shareToast}</p>
        )}
      </div>
    </div>
  );
}
