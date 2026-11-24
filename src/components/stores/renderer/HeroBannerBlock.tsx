"use client";

import React from "react";
import { Sparkles, ArrowDown, ShieldCheck } from "lucide-react";
import type { HeroBannerConfig, StorefrontThemeSettings } from "@/types/storefront-builder";

interface HeroBannerBlockProps {
  config: HeroBannerConfig;
  theme: StorefrontThemeSettings;
  onCtaClick?: () => void;
}

export function HeroBannerBlock({ config, theme, onCtaClick }: HeroBannerBlockProps) {
  const alignClass =
    config.alignment === "start"
      ? "text-right items-start"
      : config.alignment === "end"
      ? "text-left items-end"
      : "text-center items-center";

  return (
    <section className="relative w-full overflow-hidden min-h-[460px] sm:min-h-[540px] flex items-center justify-center rounded-3xl border border-white/[0.08] shadow-2xl my-4">
      {/* Background Image & Overlay */}
      <div
        className="absolute inset-0 bg-cover bg-center transition-transform duration-700 hover:scale-105"
        style={{
          backgroundImage: `url(${config.bgImageUrl || "https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=1800&q=80"})`,
        }}
      />
      <div
        className="absolute inset-0 backdrop-blur-[2px]"
        style={{
          backgroundColor: `rgba(11, 11, 12, ${config.overlayOpacity / 100})`,
        }}
      />
      <div className="absolute inset-0 bg-gradient-to-t from-[#0B0B0C] via-transparent to-[#0B0B0C]/40" />

      {/* Content Container */}
      <div
        dir="rtl"
        className={`relative z-10 max-w-4xl mx-auto px-6 py-16 flex flex-col ${alignClass} space-y-6`}
      >
        {/* Badge */}
        {config.badgeTextAr && (
          <div className="inline-flex items-center gap-2 rounded-full bg-white/10 backdrop-blur-md border border-white/20 px-4 py-1.5 text-xs sm:text-sm font-medium text-white shadow-lg">
            <Sparkles className="h-4 w-4 text-[#FFA586] animate-pulse" />
            <span>{config.badgeTextAr}</span>
          </div>
        )}

        {/* Headline */}
        <h1 className="text-3xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-white leading-[1.25] drop-shadow-md">
          {config.headlineAr}
        </h1>

        {/* Subheadline */}
        <p className="text-sm sm:text-lg text-white/85 max-w-2xl leading-relaxed">
          {config.subheadlineAr}
        </p>

        {/* Action Button & Trust Seal */}
        <div className="flex flex-wrap items-center gap-4 pt-2">
          <button
            type="button"
            onClick={onCtaClick}
            className="group relative inline-flex items-center gap-2 rounded-2xl px-7 py-3.5 text-sm sm:text-base font-bold text-white shadow-xl transition-all duration-300 hover:scale-[1.03] active:scale-[0.98] cursor-pointer"
            style={{
              background: `linear-gradient(135deg, ${theme.darkAccent || "#690C25"}, ${theme.accentColor || "#B51A2B"})`,
              boxShadow: `0 8px 30px -4px ${theme.accentColor}66`,
            }}
          >
            <span>{config.ctaTextAr}</span>
            <ArrowDown className="h-4 w-4 transition-transform group-hover:translate-y-0.5" />
          </button>

          <div className="inline-flex items-center gap-2 rounded-2xl bg-black/40 backdrop-blur-md border border-white/10 px-4 py-3 text-xs text-white/80">
            <ShieldCheck className="h-4 w-4 text-[#10B981]" />
            <span>معاينة حرة عند الاستلام والدفع كاش</span>
          </div>
        </div>
      </div>
    </section>
  );
}
