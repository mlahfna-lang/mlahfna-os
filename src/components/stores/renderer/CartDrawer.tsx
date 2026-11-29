"use client";

import React from "react";
import { X, Trash2, Plus, Minus, ShoppingBag, Truck, ArrowLeft, Sparkles, ShieldCheck } from "lucide-react";
import type { CartItem, StorefrontThemeSettings } from "@/types/storefront-builder";

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  items: CartItem[];
  theme: StorefrontThemeSettings;
  onUpdateQuantity: (sku: string, delta: number) => void;
  onRemoveItem: (sku: string) => void;
  onProceedToCheckout: () => void;
  onAddUpsell: (item: CartItem) => void;
}

export function CartDrawer({
  isOpen,
  onClose,
  items,
  theme,
  onUpdateQuantity,
  onRemoveItem,
  onProceedToCheckout,
  onAddUpsell,
}: CartDrawerProps) {
  if (!isOpen) return null;

  const threshold = theme.freeShippingThresholdMad || 500;
  const subtotal = items.reduce((acc, it) => acc + it.priceMad * it.quantity, 0);
  const remainingForFreeShipping = Math.max(0, threshold - subtotal);
  const shippingProgress = Math.min(100, Math.round((subtotal / threshold) * 100));

  const upsellSuggestion: CartItem = {
    sku: "UPSELL-NILA-PREMIUM",
    nameAr: "نيلة صحراوية ملكية أصلية لتعطير وحماية الثوب",
    dimensions: "100g",
    priceMad: 35,
    quantity: 1,
    brandCode: items[0]?.brandCode || "MLH",
  };

  const isUpsellInCart = items.some((i) => i.sku === upsellSuggestion.sku);

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/75 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10" dir="rtl">
        <div className="w-screen max-w-md bg-[#121418] border-l border-white/[0.1] shadow-2xl flex flex-col justify-between text-white">
          {/* Header */}
          <div className="p-5 border-b border-white/[0.08] flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ShoppingBag className="h-5 w-5 text-[#7DA0CA]" />
              <h2 className="text-lg font-bold text-white">سلة المشتريات</h2>
              <span className="rounded-full bg-white/10 px-2 py-0.5 text-xs font-mono tabular-nums">
                {items.reduce((acc, it) => acc + it.quantity, 0)}
              </span>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="h-8 w-8 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center text-white/70 hover:text-white transition-colors cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Free Shipping Progress */}
          <div className="px-5 py-3 bg-[#1A1D24] border-b border-white/[0.08] space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="flex items-center gap-1.5 font-medium">
                <Truck className="h-4 w-4 text-[#7DA0CA]" />
                {remainingForFreeShipping > 0 ? (
                  <span>
                    باقي لك <span className="font-bold text-[#7DA0CA] tabular-nums font-mono">{remainingForFreeShipping} درهم</span> للحصول على شحن مجاني!
                  </span>
                ) : (
                  <span className="text-[#10B981] font-bold">
                    مبروك! حصلتي على شحن مجاني لكافة المدن 🚚
                  </span>
                )}
              </span>
              <span className="font-mono text-[11px] text-white/50">{shippingProgress}%</span>
            </div>
            <div className="w-full h-2 rounded-full bg-black/40 overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{
                  width: `${shippingProgress}%`,
                  backgroundColor: remainingForFreeShipping === 0 ? "#10B981" : theme.accentColor || "#052659",
                }}
              />
            </div>
          </div>

          {/* Items List */}
          <div className="flex-1 overflow-y-auto p-5 space-y-4">
            {items.length === 0 ? (
              <div className="text-center py-12 space-y-3">
                <div className="h-16 w-16 mx-auto rounded-full bg-white/5 flex items-center justify-center text-white/40">
                  <ShoppingBag className="h-8 w-8" />
                </div>
                <h3 className="text-base font-bold text-white">سلتك فارغة حالياً</h3>
                <p className="text-xs text-white/60">
                  تصفحي التشكيلة واختاري ملحفتك المفضلة للدفع عند الاستلام.
                </p>
              </div>
            ) : (
              items.map((item) => (
                <div
                  key={item.sku}
                  className="rounded-2xl bg-[#0B0B0C] border border-white/[0.08] p-3.5 flex gap-3 items-center justify-between"
                >
                  <div className="space-y-1 flex-1 min-w-0">
                    <h4 className="text-xs sm:text-sm font-bold text-white truncate">
                      {item.nameAr}
                    </h4>
                    <div className="flex items-center gap-2 text-[11px] text-white/50 font-mono">
                      <span>{item.dimensions}</span>
                      <span>•</span>
                      <span>{item.sku}</span>
                    </div>
                    <div className="flex items-baseline gap-1 text-sm font-bold text-[#7DA0CA] font-mono tabular-nums">
                      <span>{item.priceMad * item.quantity}</span>
                      <span className="text-[10px] text-white/60 font-sans">درهم</span>
                    </div>
                  </div>

                  {/* Quantity Controls */}
                  <div className="flex items-center gap-2">
                    <div className="flex items-center rounded-xl bg-white/5 border border-white/10 p-1">
                      <button
                        type="button"
                        onClick={() => onUpdateQuantity(item.sku, -1)}
                        className="h-6 w-6 rounded-lg bg-transparent hover:bg-white/10 flex items-center justify-center text-white/80 cursor-pointer"
                      >
                        <Minus className="h-3 w-3" />
                      </button>
                      <span className="w-7 text-center font-mono font-bold text-xs tabular-nums text-white">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => onUpdateQuantity(item.sku, 1)}
                        className="h-6 w-6 rounded-lg bg-transparent hover:bg-white/10 flex items-center justify-center text-white/80 cursor-pointer"
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => onRemoveItem(item.sku)}
                      className="h-8 w-8 rounded-xl bg-white/5 hover:bg-[#EF4444]/20 hover:text-[#EF4444] text-white/50 flex items-center justify-center transition-colors cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))
            )}

            {/* Upsell Widget */}
            {!isUpsellInCart && items.length > 0 && (
              <div className="rounded-2xl bg-gradient-to-l from-[#021024]/40 to-[#1A1D24] border border-[#7DA0CA]/20 p-3.5 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#7DA0CA] flex items-center gap-1.5">
                    <Sparkles className="h-3.5 w-3.5" />
                    عرض خاص بالسلة
                  </span>
                  <span className="text-xs font-mono font-bold text-white tabular-nums">
                    +{upsellSuggestion.priceMad} درهم
                  </span>
                </div>
                <p className="text-[11px] text-white/80 leading-snug">
                  {upsellSuggestion.nameAr}
                </p>
                <button
                  type="button"
                  onClick={() => onAddUpsell(upsellSuggestion)}
                  className="w-full inline-flex items-center justify-center gap-1 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 py-1.5 text-xs font-semibold text-white transition-colors cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>إضافة للسلة بضغطة واحدة</span>
                </button>
              </div>
            )}
          </div>

          {/* Footer Checkout Summary */}
          {items.length > 0 && (
            <div className="p-5 border-t border-white/[0.08] bg-[#0B0B0C] space-y-3">
              <div className="space-y-1 text-xs">
                <div className="flex items-center justify-between text-white/70">
                  <span>المجموع الفرعي:</span>
                  <span className="font-mono tabular-nums text-white">{subtotal} درهم</span>
                </div>
                <div className="flex items-center justify-between text-white/70">
                  <span>مصاريف الشحن والتوصيل:</span>
                  <span className="font-mono tabular-nums text-[#10B981]">
                    {remainingForFreeShipping === 0 ? "مجاني 0 درهم" : "35 درهم"}
                  </span>
                </div>
                <div className="flex items-center justify-between text-base font-bold text-white pt-2 border-t border-white/5">
                  <span>المجموع الصافي للدفع:</span>
                  <div className="flex items-baseline gap-1">
                    <span className="text-2xl font-black text-[#7DA0CA] font-mono tabular-nums">
                      {subtotal + (remainingForFreeShipping === 0 ? 0 : 35)}
                    </span>
                    <span className="text-xs text-white/70 font-sans">درهم</span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={onProceedToCheckout}
                className="w-full inline-flex items-center justify-center gap-2 rounded-2xl py-3.5 text-sm font-bold text-white shadow-xl transition-all hover:scale-[1.01] active:scale-[0.98] cursor-pointer"
                style={{
                  background: `linear-gradient(135deg, ${theme.darkAccent || "#021024"}, ${theme.accentColor || "#052659"})`,
                }}
              >
                <span>متابعة الطلب والدفع عند الاستلام (COD)</span>
                <ArrowLeft className="h-4 w-4" />
              </button>

              <div className="flex items-center justify-center gap-2 text-[10px] text-white/50">
                <ShieldCheck className="h-3 w-3 text-[#10B981]" />
                <span>ضمان المعاينة قبل الدفع • توصيل Ozon Express / Cathedis</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
