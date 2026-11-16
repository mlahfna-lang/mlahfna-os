import { PillarModuleView } from "@/components/pillars/PillarModuleView";
import { getPillarBySlug } from "@/lib/pillars-data";

export const metadata = {
  title: "Viral Marketing & Influencer Hub | MLAHFNA OS",
  description: "Influencer tracking, promotional promo code attribution, live commission tracking, and TikTok Spark Ads.",
};

export default function ViralMarketingPage() {
  const pillar = getPillarBySlug("viral-marketing")!;
  return <PillarModuleView pillar={pillar} />;
}
