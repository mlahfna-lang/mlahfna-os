import { PillarModuleView } from "@/components/pillars/PillarModuleView";
import { getPillarBySlug } from "@/lib/pillars-data";

export const metadata = {
  title: "Factory Expansion & Industrial Loom ROI | MLAHFNA OS",
  description: "Financial modeling for the new 5,000m² Nouaceur weaving plant expansion, industrial loom amortizations, and break-even timelines.",
};

export default function FactoryRoiPage() {
  const pillar = getPillarBySlug("factory-roi")!;
  return <PillarModuleView pillar={pillar} />;
}
