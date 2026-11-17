import Link from "next/link";
import {
  Headphones,
  ShieldCheck,
  Bot,
  MessageCircle,
  Camera,
  Video,
  Share2,
  Sparkles,
} from "lucide-react";
import { PillarModuleView } from "@/components/pillars/PillarModuleView";
import { BrandAiRouterHub } from "@/components/ai/BrandAiRouterHub";
import { OMNICHANNEL_HELPDESK_DATA } from "@/lib/pillars-data";
import type { SocialChannel } from "@/lib/ai/brand-agent-registry";

export const metadata = {
  title: "خدمة العملاء | MLAHFNA OS",
  description:
    "Unified Customer Service & Omnichannel Hub across WhatsApp, Instagram, TikTok, Facebook, Messenger, Snapchat, and X with Darija AI agents and direct CRM lead capture.",
};

const VALID_CHANNELS: Record<string, SocialChannel> = {
  WHATSAPP: "WHATSAPP",
  INSTAGRAM: "INSTAGRAM",
  TIKTOK: "TIKTOK",
  FACEBOOK: "FACEBOOK",
  MESSENGER: "MESSENGER",
  SNAPCHAT: "SNAPCHAT",
  X: "X",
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
      label: "واتساب (WhatsApp)",
      dotColor: "#25D366",
      icon: MessageCircle,
      active: initialChannel === "WHATSAPP",
    },
    {
      id: "INSTAGRAM",
      href: "/omnichannel?channel=INSTAGRAM",
      label: "إنستغرام (Instagram)",
      dotColor: "#E1306C",
      icon: Camera,
      active: initialChannel === "INSTAGRAM",
    },
    {
      id: "TIKTOK",
      href: "/omnichannel?channel=TIKTOK",
      label: "تيك توك (TikTok)",
      dotColor: "#00F2FE",
      icon: Video,
      active: initialChannel === "TIKTOK",
    },
    {
      id: "FACEBOOK",
      href: "/omnichannel?channel=FACEBOOK",
      label: "فيسبوك (Facebook)",
      dotColor: "#1877F2",
      icon: Share2,
      active: initialChannel === "FACEBOOK",
    },
    {
      id: "MESSENGER",
      href: "/omnichannel?channel=MESSENGER",
      label: "ميسنجر (Messenger)",
      dotColor: "#00B2FF",
      icon: MessageCircle,
      active: initialChannel === "MESSENGER",
    },
    {
      id: "SNAPCHAT",
      href: "/omnichannel?channel=SNAPCHAT",
      label: "سناب شات (Snapchat)",
      dotColor: "#FFFC00",
      icon: Sparkles,
      active: initialChannel === "SNAPCHAT",
    },
    {
      id: "X",
      href: "/omnichannel?channel=X",
      label: "X",
      dotColor: "#FFFFFF",
      icon: Share2,
      active: initialChannel === "X",
    },
  ];

  return (
    <div className="min-h-screen bg-[#121418] p-4 sm:p-6 lg:p-8 space-y-6">
      {/* Executive Header */}
      <div className="rounded-2xl bg-[#1B1E2F] border border-[#242F49] p-6 shadow-2xl space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EF4444]/15 border border-[#EF4444]/30 text-[#EF4444] shadow-lg shadow-[#EF4444]/10">
              <Headphones className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-white flex items-center gap-2">
                <span>خدمة العملاء</span>
                <span className="text-xs font-mono font-normal text-[#EF4444] bg-[#EF4444]/15 border border-[#EF4444]/30 px-2 py-0.5 rounded-full">
                  Customer Service (7 Channels)
                </span>
              </h1>
              <p className="text-xs text-slate-400 mt-1 max-w-2xl leading-relaxed">
                مركز إدارة محادثات العملاء والتواصل الموحد عبر 7 قنوات (واتساب، إنستغرام، تيك توك، فيسبوك، ميسنجر، سناب شات، X) مع التوجيه الآلي للـ AI Agent وتطبيق حقول تجميع بيانات الطلبيات الـ 6 فـ CRM للمشرفة وداد بلساوي.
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
              6-Field Lead Capture Active
            </span>
          </div>
        </div>

        {/* 7 Channels Quick Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5 pt-3 border-t border-[#242F49]">
          {channelsList.map((ch) => {
            const Icon = ch.icon;
            return (
              <Link
                key={ch.id}
                href={ch.href}
                className={`flex items-center gap-2 p-2.5 rounded-xl border text-xs font-bold transition-all ${
                  ch.active
                    ? "bg-[#EF4444] border-[#EF4444] text-white shadow-lg shadow-[#EF4444]/25"
                    : "bg-[#121418] border-[#242F49] text-slate-300 hover:border-[#EF4444]/50 hover:text-white"
                }`}
              >
                <span
                  className="h-2 w-2 rounded-full shrink-0 shadow-sm"
                  style={{ backgroundColor: ch.dotColor }}
                />
                <Icon className="h-3.5 w-3.5 shrink-0 opacity-80" />
                <span className="truncate">{ch.label}</span>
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
