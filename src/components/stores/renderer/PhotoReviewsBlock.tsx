"use client";

import React from "react";
import { Star, CheckCircle, MapPin, Quote } from "lucide-react";
import type { PhotoReviewsConfig, StorefrontThemeSettings } from "@/types/storefront-builder";

interface PhotoReviewsBlockProps {
  config: PhotoReviewsConfig;
  theme: StorefrontThemeSettings;
}

export function PhotoReviewsBlock({ config, theme }: PhotoReviewsBlockProps) {
  return (
    <section dir="rtl" className="w-full my-8 space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-white/[0.08] pb-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold text-white">
            {config.sectionTitleAr}
          </h2>
          <p className="text-sm text-white/65 mt-1">{config.sectionSubtitleAr}</p>
        </div>
        <div className="flex items-center gap-1.5 text-xs text-[#10B981] bg-[#10B981]/15 border border-[#10B981]/30 px-3 py-1 rounded-full">
          <CheckCircle className="h-4 w-4" />
          <span>تقييمات موثقة من زبونات حقيقيات</span>
        </div>
      </div>

      {/* Reviews Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {config.reviews.map((rev) => (
          <div
            key={rev.id}
            className="rounded-2xl bg-[#121418]/85 backdrop-blur-md border border-white/[0.08] p-5 flex flex-col justify-between space-y-4 hover:border-white/20 transition-all shadow-xl"
          >
            {/* Top: Customer Info & Rating */}
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <img
                  src={rev.photoUrl}
                  alt={rev.authorName}
                  loading="lazy"
                  decoding="async"
                  className="h-12 w-12 rounded-full object-cover border"
                  style={{ borderColor: `${theme.accentColor || "#B51A2B"}55` }}
                />
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-sm font-bold text-white">{rev.authorName}</span>
                    {rev.verifiedBuyer && (
                      <CheckCircle className="h-3.5 w-3.5 text-[#10B981] fill-[#10B981]/20" />
                    )}
                  </div>
                  <div className="flex items-center gap-1 text-[11px] text-white/50 mt-0.5">
                    <MapPin className="h-3 w-3 text-[#FFA586]" />
                    <span>{rev.city}</span>
                    <span>•</span>
                    <span className="font-mono">{rev.dateText}</span>
                  </div>
                </div>
              </div>

              {/* Stars */}
              <div className="flex items-center gap-0.5">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className={`h-3.5 w-3.5 ${
                      i < rev.rating
                        ? "fill-[#F59E0B] text-[#F59E0B]"
                        : "text-white/20"
                    }`}
                  />
                ))}
              </div>
            </div>

            {/* Comment */}
            <div className="relative">
              <Quote className="h-5 w-5 text-white/10 absolute -top-1 -right-1 pointer-events-none" />
              <p className="text-xs sm:text-sm text-white/80 leading-relaxed pt-1">
                {rev.commentAr}
              </p>
            </div>

            {/* Attached Product Pill */}
            <div className="pt-2 border-t border-white/5 flex items-center justify-between text-[11px]">
              <span className="text-white/50">المنتج المشترى:</span>
              <span className="font-semibold text-[#FFA586]">{rev.productNameAr}</span>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
