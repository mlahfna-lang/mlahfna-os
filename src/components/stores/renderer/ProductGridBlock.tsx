"use client";

import React from "react";
import { ShoppingCart, Zap, Eye, CheckCircle2 } from "lucide-react";
import type { ProductGridConfig, StorefrontThemeSettings } from "@/types/storefront-builder";
import type { BrandCatalogProduct } from "@/lib/brands/holding-brands-store";

interface ProductGridBlockProps {
  config: ProductGridConfig;
  theme: StorefrontThemeSettings;
  products: BrandCatalogProduct[];
  onAddToCart: (product: BrandCatalogProduct) => void;
  onBuyNow: (product: BrandCatalogProduct) => void;
}

export function ProductGridBlock({
  config,
  theme,
  products,
  onAddToCart,
  onBuyNow,
}: ProductGridBlockProps) {
  const displayedProducts = products.slice(0, config.limitItems || 6);

  const colClass =
    config.columns === 2
      ? "grid-cols-1 md:grid-cols-2"
      : config.columns === 4
      ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-4"
      : "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3";

  return (
    <section id="block-products" dir="rtl" className="w-full my-8 space-y-6">
      {/* Section Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-white/[0.08] pb-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold text-white">
            {config.sectionTitleAr}
          </h2>
          <p className="text-sm text-white/65 mt-1">{config.sectionSubtitleAr}</p>
        </div>
        <div className="flex items-center gap-2 text-xs text-white/60">
          <CheckCircle2 className="h-4 w-4 text-[#10B981]" />
          <span>الدفع عند الاستلام مع فتح الطرد قبل الأداء</span>
        </div>
      </div>

      {/* Grid */}
      <div className={`grid ${colClass} gap-5`}>
        {displayedProducts.map((prod) => (
          <div
            key={prod.sku}
            className="group relative rounded-2xl bg-[#121418]/85 backdrop-blur-md border border-white/[0.08] hover:border-white/20 transition-all duration-300 p-4 flex flex-col justify-between overflow-hidden shadow-xl"
          >
            {/* Top Row: Dimensions and Wholesale Badge */}
            <div className="flex items-center justify-between gap-2 mb-3">
              {config.showDimensionsBadge && (
                <span
                  dir="ltr"
                  className="rounded-full bg-white/10 border border-white/15 px-2.5 py-0.5 text-[11px] font-mono font-medium text-white/90 tabular-nums"
                >
                  {prod.dimensions || "4.50m × 1.50m"}
                </span>
              )}

              {config.showWholesaleTier && (
                <span className="rounded-full bg-[#10B981]/15 border border-[#10B981]/30 px-2 py-0.5 text-[10px] font-medium text-[#10B981]">
                  الجملة: ابتداءً من 10 قطع
                </span>
              )}
            </div>

            {/* Product Image with WebP lazy-loading */}
            <div className="relative aspect-[4/3] rounded-xl overflow-hidden bg-[#1A1D24] mb-3 border border-white/5 flex items-center justify-center group-hover:scale-[1.01] transition-transform">
              <img
                src="https://images.unsplash.com/photo-1579783902614-a3fb3927b675?auto=format&fit=crop&w=700&q=80&fm=webp"
                alt={prod.nameAr}
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
              
              <div className="absolute bottom-2.5 right-2.5 left-2.5 flex items-center justify-between">
                <span className="text-[10px] font-mono text-white/70 bg-black/50 backdrop-blur-sm px-2 py-0.5 rounded">
                  {prod.sku}
                </span>
                <span className="text-[10px] text-white/80 bg-black/50 backdrop-blur-sm px-2 py-0.5 rounded flex items-center gap-1">
                  <Eye className="h-3 w-3" />
                  معاينة مجانية
                </span>
              </div>
            </div>

            {/* Product Info */}
            <div className="space-y-2 mb-4 flex-1">
              <h3 className="text-base font-bold text-white group-hover:text-[#FFA586] transition-colors leading-snug">
                {prod.nameAr}
              </h3>
              <p className="text-xs text-white/60 line-clamp-2">
                {prod.notes || "ملحفة صحراوية ملكية قطنية أصلية عالية الجودة بمقاس قياسي 4.50م × 1.50م"}
              </p>

              {/* Price Row */}
              <div className="flex items-baseline justify-between pt-2 border-t border-white/5">
                <div>
                  <span className="text-[11px] text-white/50 block">سعر الحبة للعموم</span>
                  <div className="flex items-baseline gap-1">
                    <span className="text-xl font-extrabold text-white font-mono tabular-nums">
                      {prod.retailPriceMAD}
                    </span>
                    <span className="text-xs text-white/70 font-sans">درهم</span>
                  </div>
                </div>

                <div className="text-left">
                  <span className="text-[11px] text-[#FFA586] block">سعر الجملة (≥ 10)</span>
                  <div className="flex items-baseline gap-1 justify-end">
                    <span className="text-base font-bold text-[#FFA586] font-mono tabular-nums">
                      {prod.wholesalePriceMAD}
                    </span>
                    <span className="text-[10px] text-white/60 font-sans">درهم</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="grid grid-cols-2 gap-2 pt-2">
              <button
                type="button"
                onClick={() => onAddToCart(prod)}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/10 px-3 py-2 text-xs font-semibold text-white transition-colors cursor-pointer"
              >
                <ShoppingCart className="h-3.5 w-3.5" />
                <span>أضف للسلة</span>
              </button>

              <button
                type="button"
                onClick={() => onBuyNow(prod)}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold text-white transition-all shadow-md hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
                style={{
                  background: `linear-gradient(135deg, ${theme.darkAccent || "#690C25"}, ${theme.accentColor || "#B51A2B"})`,
                }}
              >
                <Zap className="h-3.5 w-3.5 fill-current" />
                <span>شراء فوري</span>
              </button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
