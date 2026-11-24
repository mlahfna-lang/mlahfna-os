"use client";

import React, { useState } from "react";
import { ShoppingCart, Phone, Truck, ShieldCheck } from "lucide-react";
import type {
  StorefrontPageData,
  CartItem,
  HeroBannerConfig,
  ProductGridConfig,
  FabricSpecConfig,
  VideoReelConfig,
  PhotoReviewsConfig,
  BundleBuilderConfig,
  FaqConfig,
} from "@/types/storefront-builder";
import { CORE_HOLDING_BRANDS, type BrandCatalogProduct } from "@/lib/brands/holding-brands-store";
import { HeroBannerBlock } from "./HeroBannerBlock";
import { FabricSpecBlock } from "./FabricSpecBlock";
import { ProductGridBlock } from "./ProductGridBlock";
import { BundleBuilderBlock } from "./BundleBuilderBlock";
import { VideoReelBlock } from "./VideoReelBlock";
import { PhotoReviewsBlock } from "./PhotoReviewsBlock";
import { FaqAccordionBlock } from "./FaqAccordionBlock";
import { CartDrawer } from "./CartDrawer";
import { ExpressCodModal } from "./ExpressCodModal";

interface DynamicStorefrontRendererProps {
  data: StorefrontPageData;
  isPreview?: boolean;
}

export function DynamicStorefrontRenderer({
  data,
  isPreview = false,
}: DynamicStorefrontRendererProps) {
  const brand =
    CORE_HOLDING_BRANDS.find((b) => b.slug === data.brandSlug) ?? CORE_HOLDING_BRANDS[0];

  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCodModalOpen, setIsCodModalOpen] = useState(false);

  // Active sorted blocks
  const activeBlocks = [...data.blocks]
    .filter((b) => b.isEnabled)
    .sort((a, b) => a.order - b.order);

  // Cart Handlers
  const handleAddToCart = (product: BrandCatalogProduct) => {
    setCartItems((prev) => {
      const existing = prev.find((i) => i.sku === product.sku);
      if (existing) {
        return prev.map((i) =>
          i.sku === product.sku ? { ...i, quantity: i.quantity + 1 } : i
        );
      }
      return [
        ...prev,
        {
          sku: product.sku,
          nameAr: product.nameAr,
          dimensions: product.dimensions || "4.50m × 1.50m",
          priceMad: product.retailPriceMAD,
          quantity: 1,
          brandCode: data.brandCode,
        },
      ];
    });
    setIsCartOpen(true);
  };

  const handleBuyNow = (product: BrandCatalogProduct) => {
    handleAddToCart(product);
    setIsCartOpen(false);
    setIsCodModalOpen(true);
  };

  const handleOrderBundle = (items: CartItem[]) => {
    setCartItems(items);
    setIsCodModalOpen(true);
  };

  const handleUpdateQuantity = (sku: string, delta: number) => {
    setCartItems((prev) =>
      prev
        .map((i) => (i.sku === sku ? { ...i, quantity: Math.max(1, i.quantity + delta) } : i))
        .filter((i) => i.quantity > 0)
    );
  };

  const handleRemoveItem = (sku: string) => {
    setCartItems((prev) => prev.filter((i) => i.sku !== sku));
  };

  const handleAddUpsell = (item: CartItem) => {
    setCartItems((prev) => {
      const existing = prev.find((i) => i.sku === item.sku);
      if (existing) {
        return prev.map((i) =>
          i.sku === item.sku ? { ...i, quantity: i.quantity + 1 } : i
        );
      }
      return [...prev, item];
    });
  };

  const totalCartCount = cartItems.reduce((acc, i) => acc + i.quantity, 0);

  // Scoped Custom CSS injection if active
  const activeCustomCss = data.pixels.find(
    (p) => p.platform === "CUSTOM_CSS" && p.isEnabled && !data.globalKillSwitchActive
  );

  return (
    <div
      dir="rtl"
      className="min-h-screen bg-[#0B0B0C] text-white font-sans selection:bg-[#4C621A] selection:text-white"
    >
      {/* Dynamic CSS injection */}
      {activeCustomCss && <style>{activeCustomCss.scriptCode}</style>}

      {/* Preview Mode Watermark Banner */}
      {isPreview && (
        <div className="bg-[#1A1D24] border-b border-white/10 px-4 py-2 text-center text-xs flex items-center justify-center gap-2">
          <span className="h-2 w-2 rounded-full bg-[#10B981] animate-ping" />
          <span className="font-mono text-[#D8EB8A] font-bold">LIVE PREVIEW IFRAME</span>
          <span className="text-white/60">
            • {data.brandNameAr} ({data.brandName}) • v{data.version}
          </span>
          {data.globalKillSwitchActive && (
            <span className="bg-[#EF4444]/20 text-[#EF4444] px-2 py-0.5 rounded text-[10px] font-bold">
              KILL-SWITCH ACTIVE
            </span>
          )}
        </div>
      )}

      {/* Top Announcement Bar */}
      <div className="bg-gradient-to-l from-[#151C08] to-[#4C621A] text-white px-4 py-2 text-center text-xs font-medium flex items-center justify-between shadow-md">
        <div className="flex items-center gap-1.5 mx-auto">
          <Truck className="h-3.5 w-3.5" />
          <span>توصيل سريع لكافة المدن المغربية • المعاينة وفتح الطرد قبل الأداء</span>
        </div>
        <div className="hidden sm:flex items-center gap-1 text-[11px] font-mono text-white/80">
          <Phone className="h-3 w-3" />
          <span>خدمة العملاء: 06 61 00 00 00</span>
        </div>
      </div>

      {/* Navigation Header */}
      <header className="sticky top-0 z-40 bg-[#0B0B0C]/80 backdrop-blur-xl border-b border-white/[0.08] px-4 sm:px-8 py-3.5 transition-all">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          {/* Brand Logo & Name */}
          <div className="flex items-center gap-3">
            <div
              className="h-10 w-10 rounded-2xl flex items-center justify-center font-black text-white text-base shadow-lg"
              style={{
                backgroundColor: data.theme.accentColor || "#4C621A",
                boxShadow: `0 0 20px ${data.theme.accentColor}50`,
              }}
            >
              {brand.logoInitials || data.brandCode}
            </div>
            <div>
              <h1 className="text-lg font-bold text-white tracking-wide">
                {data.brandNameAr || brand.nameAr}
              </h1>
              <span className="text-[10px] font-mono text-white/50 block">
                {data.brandName} • LAÂYOUNE, MOROCCO
              </span>
            </div>
          </div>

          {/* Cart Trigger Button */}
          <button
            type="button"
            onClick={() => setIsCartOpen(true)}
            className="group relative inline-flex items-center gap-2 rounded-2xl bg-white/10 hover:bg-white/15 border border-white/15 px-4 py-2 text-xs font-semibold text-white transition-all cursor-pointer"
          >
            <ShoppingCart className="h-4 w-4 text-[#D8EB8A] transition-transform group-hover:scale-110" />
            <span>السلة</span>
            {totalCartCount > 0 && (
              <span className="rounded-full bg-[#4C621A] text-white text-[11px] font-mono font-bold px-2 py-0.5 tabular-nums">
                {totalCartCount}
              </span>
            )}
          </button>
        </div>
      </header>

      {/* Main Dynamic Blocks Stream */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-4 space-y-6">
        {activeBlocks.map((block) => {
          switch (block.type) {
            case "HERO_BANNER":
              return (
                <HeroBannerBlock
                  key={block.id}
                  config={block.config as unknown as HeroBannerConfig}
                  theme={data.theme}
                  onCtaClick={() => {
                    const el = document.getElementById("block-products");
                    el?.scrollIntoView({ behavior: "smooth" });
                  }}
                />
              );

            case "FABRIC_SPEC":
              return (
                <FabricSpecBlock
                  key={block.id}
                  config={block.config as unknown as FabricSpecConfig}
                  theme={data.theme}
                />
              );

            case "PRODUCT_GRID":
              return (
                <ProductGridBlock
                  key={block.id}
                  config={block.config as unknown as ProductGridConfig}
                  theme={data.theme}
                  products={brand.products}
                  onAddToCart={handleAddToCart}
                  onBuyNow={handleBuyNow}
                />
              );

            case "BUNDLE_BUILDER":
              return (
                <BundleBuilderBlock
                  key={block.id}
                  config={block.config as unknown as BundleBuilderConfig}
                  theme={data.theme}
                  brandCode={data.brandCode}
                  onOrderBundle={handleOrderBundle}
                />
              );

            case "VIDEO_REEL":
              return (
                <VideoReelBlock
                  key={block.id}
                  config={block.config as unknown as VideoReelConfig}
                  theme={data.theme}
                  onSelectSku={(sku) => {
                    const found = brand.products.find((p) => p.sku === sku);
                    if (found) handleAddToCart(found);
                  }}
                />
              );

            case "PHOTO_REVIEWS":
              return (
                <PhotoReviewsBlock
                  key={block.id}
                  config={block.config as unknown as PhotoReviewsConfig}
                  theme={data.theme}
                />
              );

            case "FAQ":
              return (
                <FaqAccordionBlock
                  key={block.id}
                  config={block.config as unknown as FaqConfig}
                  theme={data.theme}
                />
              );

            default:
              return null;
          }
        })}
      </main>

      {/* Footer */}
      <footer className="border-t border-white/[0.08] bg-[#121418] py-10 px-4 sm:px-6 mt-16 text-center text-xs text-white/60 space-y-3">
        <div className="flex items-center justify-center gap-2">
          <ShieldCheck className="h-4 w-4 text-[#10B981]" />
          <span className="font-semibold text-white">
            جميع الملاحف مفصلة وفق المقاييس الصحراوية القياسية 4.50م × 1.50م
          </span>
        </div>
        <p>
          {data.brandNameAr} • إحدى علامات مجموعة ملاحفنا هولدينغ (MLAHFNA SARL AU) — العيون، المملكة المغربية
        </p>
        <p className="font-mono text-[11px] text-white/40">
          POWERED BY MLAHFNA HOLDING OS • ALL RIGHTS RESERVED © {new Date().getFullYear()}
        </p>
      </footer>

      {/* Cart Drawer */}
      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        items={cartItems}
        theme={data.theme}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        onProceedToCheckout={() => {
          setIsCartOpen(false);
          setIsCodModalOpen(true);
        }}
        onAddUpsell={handleAddUpsell}
      />

      {/* 6-Field Express COD Checkout Modal */}
      <ExpressCodModal
        isOpen={isCodModalOpen}
        onClose={() => setIsCodModalOpen(false)}
        items={cartItems.length > 0 ? cartItems : [
          {
            sku: brand.products[0]?.sku || `${data.brandCode}-PROD-1`,
            nameAr: brand.products[0]?.nameAr || "ملحفة صحراوية ملكية",
            dimensions: "4.50m × 1.50m",
            priceMad: brand.products[0]?.retailPriceMAD || 75,
            quantity: 1,
            brandCode: data.brandCode,
          }
        ]}
        theme={data.theme}
        brandCode={data.brandCode}
        onOrderSuccess={() => {
          setCartItems([]);
        }}
      />
    </div>
  );
}
