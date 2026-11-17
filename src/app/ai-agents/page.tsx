import { PillarModuleView } from "@/components/pillars/PillarModuleView";
import { BrandAiRouterHub } from "@/components/ai/BrandAiRouterHub";
import { getPillarBySlug } from "@/lib/pillars-data";

export const metadata = {
  title: "Autonomous AI Agents Fleet & Omnichannel Router | MLAHFNA OS",
  description:
    "Omnichannel Router API (WhatsApp, Instagram, Facebook, TikTok) routing to dedicated brand AI agents with live OzonExpress & WMS inventory access.",
};

export default function AiAgentsPage() {
  const pillar = getPillarBySlug("ai-agents")!;
  return (
    <div className="min-h-screen bg-[#121418] p-4 sm:p-6 lg:p-8 space-y-6">
      <BrandAiRouterHub />
      <PillarModuleView pillar={pillar} />
    </div>
  );
}
