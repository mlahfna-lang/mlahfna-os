import Link from "next/link";
import { MessageCircle, Camera, Share2, Video, Store, Headphones, Bot, ShieldCheck } from "lucide-react";
import { PillarModuleView } from "@/components/pillars/PillarModuleView";
import { BrandAiRouterHub } from "@/components/ai/BrandAiRouterHub";
import { OMNICHANNEL_HELPDESK_DATA } from "@/lib/pillars-data";
import type { SocialChannel } from "@/lib/ai/brand-agent-registry";

export const metadata = {
  title: "خدمة العملاء ونقاط البيع الموحدة (Omnichannel & POS) | MLAHFNA OS",
  description:
    "Unified Omnichannel Customer Service & Sales Points across WhatsApp, Instagram, Facebook, TikTok, and physical store POS with AI agent routing and direct CRM lead capture.",
};

const VALID_CHANNELS: Record<string, SocialChannel> = {
  WHATSAPP: "WHATSAPP",
  INSTAGRAM: "INSTAGRAM",
  FACEBOOK: "FACEBOOK",
  TIKTOK: "TIKTOK",
};

export default async function OmnichannelPage({
  searchParams,
}: {
  searchParams: Promise<{ channel?: string }>;
}) {
  const { channel } = await searchParams;
  const initialChannel: SocialChannel =
    channel && VALID_CHANNELS[channel.toUpperCase()]
      ? VALID_CHANNELS[channel.toUpperCase()]
      : "WHATSAPP";

  const channelsList = [
    {
      id: "WHATSAPP",
      href: "/omnichannel?channel=WHATSAPP",
      labelAr: "واتساب (WhatsApp Business AI)",
      icon: MessageCircle,
      active: initialChannel === "WHATSAPP",
    },
    {
      id: "INSTAGRAM",
      href: "/omnichannel?channel=INSTAGRAM",
      labelAr: "إنستغرام (Instagram Direct)",
      icon: Camera,
      active: initialChannel === "INSTAGRAM",
    },
    {
      id: "FACEBOOK",
      href: "/omnichannel?channel=FACEBOOK",
      labelAr: "فيسبوك (Facebook Messenger)",
      icon: Share2,
      active: initialChannel === "FACEBOOK",
    },
    {
      id: "TIKTOK",
      href: "/omnichannel?channel=TIKTOK",
      labelAr: "تيك توك (TikTok Shop & DMs)",
      icon: Video,
      active: initialChannel === "TIKTOK",
    },
    {
      id: "POS",
      href: "/pos",
      labelAr: "شبكة الفروع ونقاط البيع (POS)",
      icon: Store,
      active: false,
    },
  ];

  return (
    <div className="min-h-screen bg-[#121418] p-4 sm:p-6 lg:p-8 space-y-6">
      {/* Executive Header */}
      <div className="rounded-2xl bg-[#121418] border border-white/10 p-6 shadow-xl space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EF4444]/15 border border-[#EF4444]/30 text-[#EF4444]">
              <Headphones className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-white flex items-center gap-2">
                <span>خدمة العملاء ونقاط البيع</span>
                <span className="text-xs font-mono font-normal text-[#EF4444] bg-[#EF4444]/15 border border-[#EF4444]/30 px-2 py-0.5 rounded-full">
                  Unified Omnichannel & POS
                </span>
              </h1>
              <p className="text-xs text-slate-400 mt-1 max-w-2xl leading-relaxed">
                منظومة خدمة العملاء متكاملة القنوات عبر واتساب، إنستغرام، فيسبوك، تيك توك، ونقاط البيع الحضورية POS مع موزع الذكاء الاصطناعي، استمارة جمع البيانات الـ 6، وتأكيد الطلبيات الفوري فـ CRM تحت إشراف وداد بلساوي.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 px-3 py-1 text-xs font-mono font-medium text-emerald-400">
              <ShieldCheck className="h-3.5 w-3.5" />
              SLA &lt; 2 min
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EF4444]/15 border border-[#EF4444]/30 px-3 py-1 text-xs font-mono font-bold text-[#EF4444]">
              <Bot className="h-3.5 w-3.5" />
              AI Lead Capture 100% Active
            </span>
          </div>
        </div>

        {/* Quick Channel Navigation Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5 pt-2 border-t border-white/10">
          {channelsList.map((ch) => {
            const Icon = ch.icon;
            return (
              <Link
                key={ch.id}
                href={ch.href}
                className={`flex items-center gap-2 p-2.5 rounded-xl border text-xs font-bold transition-all ${
                  ch.active
                    ? "bg-[#EF4444] border-[#EF4444] text-white shadow-lg shadow-[#EF4444]/25"
                    : "bg-[#121418] border-white/10 text-slate-300 hover:border-[#EF4444]/50 hover:text-white"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span className="truncate">{ch.labelAr}</span>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Omnichannel AI Agent Hub & 6-Field Lead Capture */}
      <BrandAiRouterHub initialChannel={initialChannel} />

      {/* Support Tickets & SLA Resolution View */}
      <PillarModuleView pillar={OMNICHANNEL_HELPDESK_DATA} />
    </div>
  );
}
