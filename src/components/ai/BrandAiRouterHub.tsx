"use client";

import React, { useState } from "react";
import {
  Bot,
  ArrowDown,
  UserCheck,
  BookOpen,
  Boxes,
  Send,
  Sparkles,
} from "lucide-react";
import {
  BRAND_AGENT_REGISTRY,
  type BrandKey,
  type SocialChannel,
  type BrandRouterResponse,
} from "@/lib/ai/brand-agent-registry";
import { AiOrderCaptureForm } from "@/components/ai/AiOrderCaptureForm";
import {
  BrandSocialIcon,
  type BrandSocialIconKey,
} from "@/components/ui/BrandSocialIcons";
import {
  StaggeredContainer,
  StaggeredItem,
} from "@/components/ui/StaggeredAnimationEngine";

const CHANNEL_LIST: Array<{
  id: SocialChannel;
  labelAr: string;
  brandIconKey: BrandSocialIconKey;
}> = [
  { id: "WHATSAPP", labelAr: "واتساب (WhatsApp)", brandIconKey: "WHATSAPP" },
  { id: "INSTAGRAM", labelAr: "إنستغرام (Instagram)", brandIconKey: "INSTAGRAM" },
  { id: "TIKTOK", labelAr: "تيك توك (TikTok)", brandIconKey: "TIKTOK" },
  { id: "FACEBOOK", labelAr: "فيسبوك (Facebook)", brandIconKey: "FACEBOOK" },
  { id: "MESSENGER", labelAr: "ميسنجر (Messenger)", brandIconKey: "MESSENGER" },
  { id: "SNAPCHAT", labelAr: "سناب شات (Snapchat)", brandIconKey: "SNAPCHAT" },
  { id: "X", labelAr: "X", brandIconKey: "X" },
];

export function BrandAiRouterHub({
  initialChannel = "WHATSAPP",
  initialBrand = "MLAHFNA",
}: {
  initialChannel?: SocialChannel;
  initialBrand?: BrandKey;
} = {}) {
  const [selectedChannel, setSelectedChannel] = useState<SocialChannel>(initialChannel);
  const [selectedBrand, setSelectedBrand] = useState<BrandKey>(initialBrand);
  const [isPublicComment, setIsPublicComment] = useState(false);
  const [messageInput, setMessageInput] = useState(
    "السلام عليكم، بشحال ملحفة تركي المهجر وتتبع الشحنة OZN-MLH-849201"
  );
  const [isLoading, setIsLoading] = useState(false);
  const [routerResult, setRouterResult] = useState<BrandRouterResponse | null>(null);

  const activeProfile = BRAND_AGENT_REGISTRY[selectedBrand];

  const getRouteIdentifier = (channel: SocialChannel, brand: BrandKey) => {
    const routes = BRAND_AGENT_REGISTRY[brand].routes;
    switch (channel) {
      case "WHATSAPP":
        return routes.whatsappNumber;
      case "INSTAGRAM":
        return routes.instagramHandle;
      case "TIKTOK":
        return routes.tiktokHandle;
      case "FACEBOOK":
        return routes.facebookPageId;
      case "MESSENGER":
        return routes.messengerId ?? routes.facebookPageId;
      case "SNAPCHAT":
        return routes.snapchatHandle ?? `@${brand.toLowerCase()}`;
      case "X":
        return routes.xHandle ?? `@${brand.toLowerCase()}`;
    }
  };

  const handleSimulateRoute = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!messageInput.trim()) return;
    setIsLoading(true);
    try {
      const res = await fetch("/api/ai-agent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          channel: selectedChannel,
          pageOrPhoneId: getRouteIdentifier(selectedChannel, selectedBrand),
          message: messageInput,
          isPublicComment,
        }),
      });
      const json = (await res.json()) as { success: boolean; data?: BrandRouterResponse };
      if (json.success && json.data) {
        setRouterResult(json.data);
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6 text-white">
      {/* Architecture Flow Card */}
      <div className="rounded-2xl bg-[#052659]/80 border border-[#5483B3]/25 backdrop-blur-xl p-6 shadow-xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#5483B3]/20 pb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#021024]/70 border border-[#5483B3]/30 text-[#C1E8FF]">
              <Bot className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white">
                موزّع وكلاء الذكاء الاصطناعي متعددي القنوات (Omnichannel Brand AI Router)
              </h2>
              <p className="text-xs text-[#7DA0CA] mt-0.5">
                توجيه تلقائي حسب الصفحة والرقم إلى الـ AI Agent الخاص بكل براند مع ربط حي بـ OzonExpress والمخزون
              </p>
            </div>
          </div>

          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#021024]/80 border border-[#5483B3]/30 px-3 py-1 text-[10px] font-mono font-bold text-[#C1E8FF]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#5483B3] animate-ping" />
            POST /api/ai-agent
          </span>
        </div>

        {/* Tier 1: Omnichannel Sources (7 Connected Channels - Staggered 80ms) */}
        <StaggeredContainer className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5">
          {CHANNEL_LIST.map((ch) => {
            const active = selectedChannel === ch.id;
            return (
              <StaggeredItem key={ch.id}>
                <button
                  type="button"
                  onClick={() => setSelectedChannel(ch.id)}
                  className={`w-full rounded-xl p-2.5 border text-left transition-all cursor-pointer flex items-center justify-between gap-2 ${
                    active
                      ? "bg-[#5483B3] border-[#C1E8FF]/40 text-white shadow-lg shadow-[#5483B3]/25"
                      : "bg-[#021024]/70 border-[#5483B3]/20 text-[#7DA0CA] hover:border-[#5483B3]/50 hover:text-white"
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <BrandSocialIcon name={ch.brandIconKey} className="h-4 w-4 shrink-0 shadow-sm" />
                    <div className="min-w-0">
                      <p className="text-xs font-bold truncate">{ch.labelAr}</p>
                      <p className="text-[10px] font-mono opacity-80 mt-0.5">{ch.id}</p>
                    </div>
                  </div>
                </button>
              </StaggeredItem>
            );
          })}
        </StaggeredContainer>

        {/* Router Connector */}
        <div className="flex flex-col items-center justify-center gap-1.5 py-1">
          <ArrowDown className="h-4 w-4 text-[#5483B3]" />
          <div className="rounded-full bg-[#021024]/90 border border-[#5483B3]/30 px-4 py-1.5 text-xs font-mono text-white">
            Router API محدد حسب الصفحة والرقم:{" "}
            <span className="text-[#C1E8FF] font-bold">
              {getRouteIdentifier(selectedChannel, selectedBrand)}
            </span>
          </div>
          <ArrowDown className="h-4 w-4 text-[#5483B3]" />
        </div>

        {/* Tier 2: Dedicated Brand AI Agent Selector */}
        <div className="rounded-xl bg-[#021024]/80 border border-[#5483B3]/20 p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold text-white flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-[#5483B3]" />
              <span>الـ AI Agent المخصص للبراند: {activeProfile.agentName}</span>
            </span>
            <div className="flex flex-wrap gap-1.5">
              {(Object.keys(BRAND_AGENT_REGISTRY) as BrandKey[]).map((brandKey) => (
                <button
                  key={brandKey}
                  type="button"
                  onClick={() => setSelectedBrand(brandKey)}
                  className={`px-2.5 py-1 rounded-lg text-[10px] font-mono font-bold transition-colors cursor-pointer ${
                    selectedBrand === brandKey
                      ? "bg-[#5483B3] text-white"
                      : "bg-[#052659]/60 text-[#7DA0CA] hover:text-white"
                  }`}
                >
                  {brandKey}
                </button>
              ))}
            </div>
          </div>

          {/* Tier 3: 3 Live Knowledge & Action Pillars */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
            {/* Pillar 1: Persona */}
            <div className="rounded-xl bg-[#052659]/60 border border-[#5483B3]/20 p-4 space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold text-white">
                <UserCheck className="h-4 w-4 text-[#5483B3]" />
                <span>السير الذاتي والسياسات</span>
              </div>
              <ul className="space-y-1.5 text-[11px] text-[#7DA0CA]">
                <li>• <strong className="text-white">الأسعار:</strong> {activeProfile.persona.pricingSummary}</li>
                <li>• <strong className="text-white">سياسة الشحن:</strong> {activeProfile.persona.shippingPolicy}</li>
                <li>• <strong className="text-white">لهجة البراند:</strong> {activeProfile.persona.dialect}</li>
              </ul>
            </div>

            {/* Pillar 2: Catalog */}
            <div className="rounded-xl bg-[#052659]/60 border border-[#5483B3]/20 p-4 space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold text-white">
                <BookOpen className="h-4 w-4 text-[#5483B3]" />
                <span>كتالوج المنتجات</span>
              </div>
              <ul className="space-y-1.5 text-[11px] text-[#7DA0CA]">
                {activeProfile.catalogFocus.map((item) => (
                  <li key={item}>• {item}</li>
                ))}
              </ul>
            </div>

            {/* Pillar 3: Inventory & OzonExpress */}
            <div className="rounded-xl bg-[#052659]/60 border border-[#5483B3]/20 p-4 space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold text-white">
                <Boxes className="h-4 w-4 text-[#5483B3]" />
                <span>المخزون والكونتينرات</span>
              </div>
              <ul className="space-y-1.5 text-[11px] text-[#7DA0CA]">
                <li>
                  • <strong className="text-white">عدد اللفات (Rolls):</strong>{" "}
                  <span dir="ltr" className="font-mono font-bold text-[#C1E8FF] tabular-nums">
                    {activeProfile.defaultRollsAvailable} Rolls
                  </span>
                </li>
                <li>• <strong className="text-white">تتبع شحنات:</strong> OzonExpress Live Sync</li>
                <li>• <strong className="text-white">سجل التوصيل:</strong> مربوط بقاعدة الطلبات</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Live Router Simulator */}
        <form onSubmit={handleSimulateRoute} className="space-y-3 pt-2 border-t border-[#5483B3]/20">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <label className="inline-flex items-center gap-2 text-[#7DA0CA] cursor-pointer">
              <input
                type="checkbox"
                checked={isPublicComment}
                onChange={(e) => setIsPublicComment(e.target.checked)}
                className="accent-[#5483B3] rounded"
              />
              <span>محاكاة تعليق عام (Comment-to-DM + رابط واتساب)</span>
            </label>
            <span className="text-[11px] font-mono text-[#7DA0CA]">
              المتابعة: {activeProfile.persona.suiviSupervisor}
            </span>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              value={messageInput}
              onChange={(e) => setMessageInput(e.target.value)}
              placeholder="اكتب رسالة زبون لاختبار توجيه الـ AI Agent..."
              className="flex-1 rounded-xl bg-[#021024]/80 border border-[#5483B3]/30 px-4 py-2.5 text-xs text-white placeholder:text-[#7DA0CA] focus:border-[#5483B3] focus:outline-none font-mono"
            />
            <button
              type="submit"
              disabled={isLoading}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#5483B3] hover:bg-[#7DA0CA] px-5 py-2.5 text-xs font-bold text-[#021024] cursor-pointer disabled:opacity-50 transition-colors"
            >
              <Send className="h-3.5 w-3.5" />
              <span>{isLoading ? "جاري التوجيه..." : "اختبار الـ AI Router"}</span>
            </button>
          </div>

          {routerResult && (
            <div className="rounded-xl bg-[#021024]/90 border border-[#5483B3]/40 p-4 space-y-3 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2 font-mono">
                <span className="text-[#C1E8FF] font-bold">
                  {routerResult.routedBrand} • {routerResult.agentName}
                </span>
                <div className="flex items-center gap-1.5">
                  {routerResult.pillarsUsed.map((p) => (
                    <span
                      key={p}
                      className="rounded-full bg-[#5483B3]/20 border border-[#5483B3]/30 px-2 py-0.5 text-[10px] font-bold text-[#C1E8FF]"
                    >
                      {p}
                    </span>
                  ))}
                </div>
              </div>

              {routerResult.commentAutoReply && (
                <div className="rounded-lg bg-white/[0.03] border border-[#5483B3]/20 p-2.5 text-xs text-slate-200">
                  <span className="text-[#C1E8FF] font-bold">رد التعليق التلقائي (&lt;1s): </span>
                  {routerResult.commentAutoReply}
                </div>
              )}

              <p className="text-sm text-white leading-relaxed">{routerResult.replyText}</p>

              <div className="pt-2 border-t border-[#5483B3]/20 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#7DA0CA]">
                <span>
                  جمع البيانات: {routerResult.leadCaptureChecklist.join(" • ")}
                </span>
                <span className="text-[#C1E8FF] font-mono font-bold">
                  CRM Notify ➔ {routerResult.suiviNotificationTarget}
                </span>
              </div>
            </div>
          )}
        </form>
      </div>

      {/* Direct Order Finalization & CRM Push (6-Field Lead Capture) */}
      <AiOrderCaptureForm brand={selectedBrand} channel={selectedChannel} />
    </div>
  );
}
