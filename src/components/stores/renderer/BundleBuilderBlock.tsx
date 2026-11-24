"use client";

import React, { useState } from "react";
import { Gift, Check, Zap, Truck, Tag } from "lucide-react";
import type { BundleBuilderConfig, StorefrontThemeSettings, CartItem } from "@/types/storefront-builder";

interface BundleBuilderBlockProps {
  config: BundleBuilderConfig;
  theme: StorefrontThemeSettings;
  brandCode: string;
  onOrderBundle: (items: CartItem[], totalMad: number) => void;
}

export function BundleBuilderBlock({
  config,
  theme,
  brandCode,
  onOrderBundle,
}: BundleBuilderBlockProps) {
  const [selectedTierIndex, setSelectedTierIndex] = useState<number>(2); // Default to Tier 3 (best value)

  const activeTier = config.tiers[selectedTierIndex] || config.tiers[0];
  const unitPrice = config.baseUnitPriceMad || 75;
  const rawTotal = unitPrice * activeTier.itemCount;
  const discountMad = Math.round((rawTotal * activeTier.discountPercentage) / 100);
  const finalTotalMad = rawTotal - discountMad;

  const handleOrder = () => {
    const bundleItem: CartItem = {
      sku: `${brandCode}-BUNDLE-${activeTier.itemCount}PK`,
      nameAr: `باقة التوفير الصحراوية (${activeTier.itemCount} ملاحف أصيلة)`,
      dimensions: "4.50m × 1.50m",
      priceMad: Math.round(finalTotalMad / activeTier.itemCount),
      quantity: activeTier.itemCount,
      brandCode,
    };
    onOrderBundle([bundleItem], finalTotalMad);
  };

  return (
    <section dir="rtl" className="w-full my-8">
      <div className="rounded-3xl bg-gradient-to-br from-[#121418] via-[#1A1D24] to-[#121418] border border-white/[0.1] p-6 sm:p-10 shadow-2xl relative overflow-hidden">
        {/* Glow */}
        <div
          className="absolute -top-20 -right-20 w-72 h-72 rounded-full blur-3xl opacity-20 pointer-events-none"
          style={{ backgroundColor: theme.accentColor }}
        />

        {/* Header */}
        <div className="relative z-10 text-center max-w-2xl mx-auto space-y-2 mb-8">
          <div className="inline-flex items-center gap-2 rounded-full bg-[#4C621A]/20 border border-[#4C621A]/40 px-3.5 py-1 text-xs font-semibold text-[#D8EB8A]">
            <Gift className="h-4 w-4" />
            <span>عرض التوفير العائلي الحصري</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold text-white">
            {config.sectionTitleAr}
          </h2>
          <p className="text-sm text-white/70">{config.sectionSubtitleAr}</p>
        </div>

        {/* Tiers Grid */}
        <div className="relative z-10 grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          {config.tiers.map((tier, idx) => {
            const isSelected = selectedTierIndex === idx;
            const subtotal = unitPrice * tier.itemCount;
            const saving = Math.round((subtotal * tier.discountPercentage) / 100);
            const priceToPay = subtotal - saving;

            return (
              <div
                key={tier.id}
                onClick={() => setSelectedTierIndex(idx)}
                className={`relative rounded-2xl border p-5 cursor-pointer transition-all duration-300 flex flex-col justify-between ${
                  isSelected
                    ? "bg-[#1A1D24] border-[#4C621A] shadow-[0_0_25px_rgba(164,198,57,0.3)] scale-[1.02]"
                    : "bg-[#0B0B0C]/70 border-white/[0.08] hover:border-white/25 hover:bg-[#0B0B0C]"
                }`}
              >
                {/* Badge Header */}
                <div className="flex items-center justify-between mb-3">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                      isSelected
                        ? "bg-[#4C621A] text-white"
                        : "bg-white/10 text-white/70"
                    }`}
                  >
                    {tier.badgeAr}
                  </span>
                  <div
                    className={`h-5 w-5 rounded-full border flex items-center justify-center ${
                      isSelected
                        ? "bg-[#10B981] border-[#10B981] text-[#0B0B0C]"
                        : "border-white/30"
                    }`}
                  >
                    {isSelected && <Check className="h-3.5 w-3.5 stroke-[3]" />}
                  </div>
                </div>

                {/* Main Count */}
                <div className="space-y-1 mb-4">
                  <h3 className="text-lg font-bold text-white">
                    {tier.itemCount === 1
                      ? "ملحفة واحدة"
                      : tier.itemCount === 2
                      ? "ملحفتان اثنتان"
                      : `${tier.itemCount} ملاحف ملكية`}
                  </h3>
                  <p className="text-xs text-white/60">مقاس صحراوي موحد 4.50م × 1.50م</p>
                </div>

                {/* Price Display */}
                <div className="space-y-2 pt-3 border-t border-white/5">
                  <div className="flex items-baseline justify-between">
                    <span className="text-xs text-white/60">السعر النهائي:</span>
                    <div className="flex items-baseline gap-1">
                      <span className="text-2xl font-black text-white font-mono tabular-nums">
                        {priceToPay}
                      </span>
                      <span className="text-xs text-white/70">درهم</span>
                    </div>
                  </div>

                  {saving > 0 && (
                    <div className="flex items-center justify-between text-xs text-[#10B981]">
                      <span className="flex items-center gap-1">
                        <Tag className="h-3 w-3" />
                        توفير فوري:
                      </span>
                      <span className="font-mono font-bold tabular-nums">-{saving} درهم</span>
                    </div>
                  )}

                  <div className="flex items-center gap-1.5 text-[11px] text-white/70 pt-1">
                    <Truck className="h-3.5 w-3.5 text-[#D8EB8A]" />
                    <span>{tier.freeShipping ? "شحن مجاني لكافة المدن" : "شحن اقتصادي 35 درهم"}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Live Calculation Bar & Quick Order */}
        <div className="relative z-10 max-w-xl mx-auto rounded-2xl bg-black/60 border border-white/10 p-5 flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-0.5">
            <span className="text-xs text-white/60 block">المجموع النهائي للدفع عند الاستلام:</span>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-black text-[#D8EB8A] font-mono tabular-nums">
                {finalTotalMad}
              </span>
              <span className="text-sm font-bold text-white">درهم مغربي</span>
              {discountMad > 0 && (
                <span className="text-xs text-[#10B981] bg-[#10B981]/15 px-2 py-0.5 rounded-full font-bold">
                  وفرتي {discountMad} درهم!
                </span>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={handleOrder}
            className="inline-flex items-center gap-2 rounded-xl px-6 py-3 font-bold text-white shadow-xl transition-all duration-200 hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
            style={{
              background: `linear-gradient(135deg, ${theme.darkAccent || "#151C08"}, ${theme.accentColor || "#4C621A"})`,
            }}
          >
            <Zap className="h-4 w-4 fill-current" />
            <span>تأكيد طلب الباقة (COD)</span>
          </button>
        </div>
      </div>
    </section>
  );
}
