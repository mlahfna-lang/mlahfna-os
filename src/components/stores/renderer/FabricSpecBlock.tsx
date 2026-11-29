"use client";

import React from "react";
import { Check, Star, Award, Wind, ShieldAlert, Sparkles, Ruler } from "lucide-react";
import type { FabricSpecConfig, StorefrontThemeSettings } from "@/types/storefront-builder";

interface FabricSpecBlockProps {
  config: FabricSpecConfig;
  theme: StorefrontThemeSettings;
}

export function FabricSpecBlock({ config, theme }: FabricSpecBlockProps) {
  return (
    <section dir="rtl" className="w-full my-8">
      <div className="relative rounded-3xl bg-gradient-to-br from-[#121418]/90 via-[#1A1D24]/80 to-[#121418]/90 backdrop-blur-xl border border-white/[0.1] p-6 sm:p-10 shadow-2xl overflow-hidden">
        {/* Subtle decorative glow */}
        <div
          className="absolute -top-24 -left-24 w-80 h-80 rounded-full blur-3xl opacity-20 pointer-events-none"
          style={{ backgroundColor: theme.accentColor }}
        />
        <div className="absolute -bottom-24 -right-24 w-80 h-80 rounded-full blur-3xl opacity-15 pointer-events-none bg-[#7DA0CA]" />

        {/* Header */}
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.08] pb-6 mb-8">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 rounded-full bg-[#10B981]/15 border border-[#10B981]/30 px-3 py-1 text-xs font-semibold text-[#10B981]">
              <Sparkles className="h-3.5 w-3.5" />
              <span>{config.originBadgeAr}</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold text-white mt-1">
              {config.titleAr}
            </h2>
            <p className="text-sm text-white/70">{config.subtitleAr}</p>
          </div>

          {/* Authenticity Badge Pill */}
          <div className="rounded-2xl bg-black/40 border border-white/10 px-4 py-3 flex items-center gap-3">
            <Award className="h-6 w-6 text-[#7DA0CA]" />
            <div className="text-right">
              <span className="block text-[10px] text-white/50 font-mono">SEAL OF AUTHENTICITY</span>
              <span className="text-xs font-bold text-white">{config.authenticitySealTextAr}</span>
            </div>
          </div>
        </div>

        {/* Feature Grid */}
        <div className="relative z-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* 1. Dimensions Card (4.50m x 1.50m) */}
          <div className="rounded-2xl bg-[#0B0B0C]/70 border border-white/[0.08] p-5 space-y-3 hover:border-white/20 transition-colors">
            <div className="flex items-center justify-between">
              <div className="h-10 w-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-[#7DA0CA]">
                <Ruler className="h-5 w-5" />
              </div>
              <span className="rounded-full bg-[#052659]/20 border border-[#052659]/40 px-2.5 py-0.5 text-[11px] font-mono font-bold text-[#7DA0CA]">
                STANDARD
              </span>
            </div>
            <div>
              <span className="block text-xs text-white/60">المقاس الصحراوي الأصيل</span>
              <span
                dir="ltr"
                className="text-2xl font-bold text-white font-mono tabular-nums tracking-wide block mt-1"
              >
                {config.dimensionsText}
              </span>
            </div>
            <p className="text-xs text-white/70 leading-relaxed">
              طول وافي 4.50 متر يمنح التغطية الكاملة والأناقة الصحراوية التقليدية دون نقص.
            </p>
          </div>

          {/* 2. Composition Card */}
          <div className="rounded-2xl bg-[#0B0B0C]/70 border border-white/[0.08] p-5 space-y-3 hover:border-white/20 transition-colors">
            <div className="flex items-center justify-between">
              <div className="h-10 w-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-[#10B981]">
                <Check className="h-5 w-5" />
              </div>
              <span className="rounded-full bg-[#10B981]/15 border border-[#10B981]/30 px-2.5 py-0.5 text-[11px] font-semibold text-[#10B981]">
                100% طبيعي
              </span>
            </div>
            <div>
              <span className="block text-xs text-white/60">تركيبة خيوط النسيج</span>
              <h3 className="text-base font-bold text-white mt-1">{config.fabricCompositionAr}</h3>
            </div>
            <p className="text-xs text-white/70 leading-relaxed">
              ملمس قطني ناعم ومريح على البشرة مع صباغة طبيعية مقاومة للبهتان.
            </p>
          </div>

          {/* 3. Weaving & Breathability */}
          <div className="rounded-2xl bg-[#0B0B0C]/70 border border-white/[0.08] p-5 space-y-3 hover:border-white/20 transition-colors">
            <div className="flex items-center justify-between">
              <div className="h-10 w-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-[#3B82F6]">
                <Wind className="h-5 w-5" />
              </div>
              <div className="flex items-center gap-0.5">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className={`h-3 w-3 ${
                      i < config.breathabilityRating
                        ? "fill-[#F59E0B] text-[#F59E0B]"
                        : "text-white/20"
                    }`}
                  />
                ))}
              </div>
            </div>
            <div>
              <span className="block text-xs text-white/60">كثافة النسيج والانسيابية</span>
              <h3 className="text-base font-bold text-white mt-1">{config.weavingDensityAr}</h3>
            </div>
            <p className="text-xs text-white/70 leading-relaxed">
              قماش خفيف وجيد التهوية مناسب لمناخ الصيف والحرارة مع الحفاظ على وقاره.
            </p>
          </div>

          {/* 4. Care Instructions */}
          <div className="rounded-2xl bg-[#0B0B0C]/70 border border-white/[0.08] p-5 space-y-3 hover:border-white/20 transition-colors">
            <div className="flex items-center justify-between">
              <div className="h-10 w-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-[#F59E0B]">
                <ShieldAlert className="h-5 w-5" />
              </div>
              <span className="rounded-full bg-white/10 px-2 py-0.5 text-[11px] font-mono text-white/70">
                WASH CARE
              </span>
            </div>
            <div>
              <span className="block text-xs text-white/60">إرشادات الغسيل والحماية</span>
              <p className="text-xs text-white/80 leading-relaxed mt-1">
                {config.washCareInstructionsAr}
              </p>
            </div>
            <div className="pt-1 flex items-center gap-2 text-[11px] text-[#10B981]">
              <Check className="h-3.5 w-3.5" />
              <span>مضمون عدم انكماش بعد أول غسلة</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
