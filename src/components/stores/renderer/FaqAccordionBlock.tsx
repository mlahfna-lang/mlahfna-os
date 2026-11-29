"use client";

import React, { useState } from "react";
import { ChevronDown, HelpCircle, ShieldCheck } from "lucide-react";
import type { FaqConfig, StorefrontThemeSettings } from "@/types/storefront-builder";

interface FaqAccordionBlockProps {
  config: FaqConfig;
  theme: StorefrontThemeSettings;
}

export function FaqAccordionBlock({ config, theme }: FaqAccordionBlockProps) {
  const [openFaqId, setOpenFaqId] = useState<string | null>(config.faqs[0]?.id ?? null);

  const toggleFaq = (id: string) => {
    setOpenFaqId(openFaqId === id ? null : id);
  };

  return (
    <section dir="rtl" className="w-full my-8 space-y-6">
      {/* Header */}
      <div className="text-center max-w-xl mx-auto space-y-2">
        <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1 text-xs font-semibold text-white/80">
          <HelpCircle className="h-3.5 w-3.5 text-[#7DA0CA]" />
          <span>إجابات واضحة ومباشرة</span>
        </div>
        <h2 className="text-2xl sm:text-3xl font-bold text-white">
          {config.sectionTitleAr}
        </h2>
        <p className="text-sm text-white/65">{config.sectionSubtitleAr}</p>
      </div>

      {/* Accordion List */}
      <div className="max-w-3xl mx-auto space-y-3">
        {config.faqs.map((faq) => {
          const isOpen = openFaqId === faq.id;

          return (
            <div
              key={faq.id}
              className={`rounded-2xl border transition-all duration-200 overflow-hidden ${
                isOpen
                  ? "bg-[#1A1D24] border-white/20 shadow-lg"
                  : "bg-[#121418]/80 border-white/[0.08] hover:border-white/15"
              }`}
            >
              <button
                type="button"
                onClick={() => toggleFaq(faq.id)}
                className="w-full px-5 py-4 text-right flex items-center justify-between gap-4 cursor-pointer"
              >
                <span className="text-sm sm:text-base font-bold text-white flex items-center gap-2.5">
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: theme.accentColor || "#052659" }}
                  />
                  <span>{faq.questionAr}</span>
                </span>
                <ChevronDown
                  className={`h-4 w-4 text-white/60 transition-transform duration-300 flex-shrink-0 ${
                    isOpen ? "rotate-180 text-[#7DA0CA]" : ""
                  }`}
                />
              </button>

              {isOpen && (
                <div className="px-5 pb-5 pt-1 text-xs sm:text-sm text-white/75 leading-relaxed border-t border-white/5 space-y-2">
                  <p>{faq.answerAr}</p>
                  <div className="flex items-center gap-1.5 text-xs text-[#10B981] pt-1">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    <span>ضمان الجودة والتبديل المجاني في حالة وجود أي عيب مصنعي</span>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
