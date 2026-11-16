import { PillarModuleView } from "@/components/pillars/PillarModuleView";
import { MULTI_BRAND_HOLDING_DATA } from "@/lib/pillars-data";

export const metadata = {
  title: "Multi-Brand Holding Governance | MLAHFNA OS",
  description: "Unified holding management for MLAHFNA, Le Reem, Sabr, Arzi, Muqam, Dôu, and Cervid.",
};

export default function HoldingPage() {
  return <PillarModuleView pillar={MULTI_BRAND_HOLDING_DATA} />;
}
