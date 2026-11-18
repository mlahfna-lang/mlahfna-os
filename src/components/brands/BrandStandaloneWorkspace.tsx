"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  Tag,
  ShieldCheck,
  Sparkles,
  Truck,
  ArrowLeft,
  Headphones,
} from "lucide-react";
import {
  BRANDS_UPDATED_EVENT,
  CORE_HOLDING_BRANDS,
  findBrandBySlug,
  type HoldingBrandRecord,
} from "@/lib/brands/holding-brands-store";
import { BrandLegalDocumentsPanel } from "@/features/holding/components/BrandLegalDocumentsPanel";
import { AiOrderCaptureForm } from "@/components/ai/AiOrderCaptureForm";
import {
  StaggeredContainer,
  StaggeredItem,
} from "@/components/ui/StaggeredAnimationEngine";

export function BrandStandaloneWorkspace({ brandSlug }: { brandSlug: string }) {
  const [brand, setBrand] = useState<HoldingBrandRecord | undefined>(() =>
    CORE_HOLDING_BRANDS.find((b) => b.slug.toLowerCase() === brandSlug.toLowerCase())
  );

  useEffect(() => {
    const sync = () => {
      setBrand(findBrandBySlug(brandSlug));
    };
    sync();
    window.addEventListener(BRANDS_UPDATED_EVENT, sync);
    return () => window.removeEventListener(BRANDS_UPDATED_EVENT, sync);
  }, [brandSlug]);

  if (!brand) {
    return (
      <div className="min-h-screen bg-[#121418] p-8 flex flex-col items-center justify-center text-center space-y-4 text-white">
        <div className="rounded-2xl bg-[#1B1E2F] border border-[#242F49] p-8 max-w-md space-y-4">
          <h1 className="text-lg font-bold text-[#EF4444]">العلامة التجارية غير موجودة</h1>
          <p className="text-xs text-slate-400">
            لم يتم العثور على العلامة التجارية المطلوبة ({brandSlug}). يمكنك العودة للوحة الرئيسية أو إضافتها من القائمة الجانبية.
          </p>
          <Link
            href="/holding"
            className="inline-flex items-center gap-2 rounded-xl bg-[#EF4444] px-4 py-2 text-xs font-bold text-white"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>العودة إلى بوابة الهولدينغ</span>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#121418] p-4 sm:p-6 lg:p-8 space-y-6 text-white">
      {/* 1. BRAND EXECUTIVE HEADER */}
      <div className="rounded-2xl bg-[#1B1E2F] border border-[#242F49] p-6 shadow-2xl space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div
              className="flex items-center justify-center h-14 w-14 rounded-2xl text-xl font-black shadow-lg"
              style={{
                backgroundColor: `${brand.dotColor}25`,
                color: brand.dotColor,
                border: `1px solid ${brand.dotColor}60`,
              }}
            >
              {brand.logoInitials}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl font-black text-white">{brand.name}</h1>
                <span className="text-base font-bold text-[#EF4444]" dir="rtl">
                  {brand.nameAr}
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-[#121418] border border-[#242F49] text-slate-300">
                  {brand.industry}
                </span>
              </div>
              <p className="text-xs text-slate-300 mt-1">
                {brand.tagline} • <span dir="rtl">{brand.taglineAr}</span>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="rounded-xl bg-[#121418] border border-[#242F49] px-3.5 py-2 text-xs font-mono">
              <span className="text-[10px] text-slate-400 block">التوصيل (Ozon Express)</span>
              <span className="text-[#22C55E] font-bold flex items-center gap-1.5">
                <Truck className="h-3.5 w-3.5" />
                <span>{brand.shippingRuleAr}</span>
              </span>
            </div>
            <div className="rounded-xl bg-[#121418] border border-[#242F49] px-3.5 py-2 text-xs font-mono">
              <span className="text-[10px] text-slate-400 block">المتابعة والتتبع</span>
              <span className="text-[#EF4444] font-bold flex items-center gap-1.5">
                <ShieldCheck className="h-3.5 w-3.5" />
                <span>وداد بلساوي (CRM)</span>
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* 2. ISOLATED PRODUCT CATALOG & PRICING RULES (NO STOCK COUNTERS) */}
      <div className="rounded-2xl bg-[#1B1E2F] border border-[#242F49] p-6 shadow-2xl space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#242F49] pb-4">
          <div className="flex items-center gap-2.5">
            <Tag className="h-5 w-5 text-[#EF4444]" />
            <div>
              <h2 className="text-sm font-bold text-white">
                كتالوج منتجات {brand.name} ({brand.nameAr}) — معزول تماماً
              </h2>
              <p className="text-xs text-slate-400">
                الأسماء المعتمدة، المقاسات القياسية، وأسعار الجملة والتجزئة بأرقام Monospace
              </p>
            </div>
          </div>
          <span className="text-[10px] font-mono font-bold text-[#22C55E] bg-[#22C55E]/15 border border-[#22C55E]/30 px-2.5 py-1 rounded-full tabular-nums">
            {brand.products.length} SKUs Active
          </span>
        </div>

        <StaggeredContainer className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {brand.products.map((product) => (
            <StaggeredItem
              key={product.sku}
              className="rounded-2xl bg-[#121418] border border-[#242F49] hover:border-[#EF4444]/60 p-5 space-y-4 flex flex-col justify-between transition-all"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-[#EF4444]/15 text-[#EF4444] border border-[#EF4444]/30 tabular-nums">
                    {product.sku}
                  </span>
                  <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-[#22C55E]/15 text-[#22C55E] border border-[#22C55E]/30">
                    VERIFIED
                  </span>
                </div>

                <div>
                  <h3 className="text-sm font-bold text-white">{product.name}</h3>
                  <p className="text-xs font-bold text-[#EF4444] mt-0.5" dir="rtl">
                    {product.nameAr}
                  </p>
                </div>

                {/* Standardized Dimensions */}
                <div className="flex items-center justify-between rounded-xl bg-[#1B1E2F] border border-[#242F49] px-3 py-2 text-xs font-mono tabular-nums">
                  <span className="text-slate-400">المقاس / الأبعاد:</span>
                  <span className="font-bold text-white">{product.dimensions}</span>
                </div>

                {/* Wholesale & Retail Pricing */}
                <div className="grid grid-cols-2 gap-2 p-2.5 rounded-xl bg-[#1B1E2F] border border-[#242F49] text-xs font-mono tabular-nums">
                  <div>
                    <span className="text-[10px] text-slate-400 block uppercase">Wholesale (جملة)</span>
                    <span className="text-sm font-bold text-[#22C55E]">
                      {product.wholesalePriceMAD} MAD
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 block uppercase">Retail (تجزئة)</span>
                    <span className="text-sm font-bold text-white">
                      {product.retailPriceMAD} MAD
                    </span>
                  </div>
                </div>

                {product.notes && (
                  <p className="text-[11px] text-slate-300 flex items-center gap-1.5">
                    <Sparkles className="h-3.5 w-3.5 text-[#EF4444] shrink-0" />
                    <span>{product.notes}</span>
                  </p>
                )}
              </div>
            </StaggeredItem>
          ))}
        </StaggeredContainer>
      </div>

      {/* 3. LEGAL & OMPIC PDF DOCUMENTS VAULT */}
      <BrandLegalDocumentsPanel
        brandId={brand.slug}
        brandName={brand.name}
        brandNameAr={brand.nameAr}
      />

      {/* 4. DEDICATED OMNICHANNEL CUSTOMER SERVICE & 6-FIELD CRM CAPTURE */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Headphones className="h-5 w-5 text-[#EF4444]" />
            <h2 className="text-sm font-bold text-white">
              خدمة العملاء وتأكيد طلبيات {brand.name} فـ CRM (6 حقول إلزامية)
            </h2>
          </div>
          <Link
            href="/omnichannel/whatsapp"
            className="text-xs font-mono text-[#EF4444] hover:underline"
          >
            فتح مركز المحادثات ➔
          </Link>
        </div>

        {brand.aiBrandKey ? (
          <AiOrderCaptureForm brand={brand.aiBrandKey} />
        ) : (
          <div className="rounded-2xl bg-[#1B1E2F] border border-[#242F49] p-5 text-xs text-slate-300">
            تم تسجيل علامة <strong className="text-white">{brand.name}</strong> بنجاح. جميع الطلبيات الخاصة بها يتم توجيهها آلياً للمتابعة عبر المشرفة{" "}
            <strong className="text-[#EF4444]">وداد بلساوي</strong> وشحنها عبر Ozon Express.
          </div>
        )}
      </div>
    </div>
  );
}
