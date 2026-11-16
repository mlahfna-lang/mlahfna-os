import { PillarModuleView } from "@/components/pillars/PillarModuleView";
import { BUSINESS_INTELLIGENCE_DATA } from "@/lib/pillars-data";

export const metadata = {
  title: "Business Intelligence & Cohort Analytics | MLAHFNA OS",
  description: "Customer retention cohort analysis, Moroccan geographic delivery success heatmaps, and product profitability SKU matrix.",
};

export default function BiPage() {
  return <PillarModuleView pillar={BUSINESS_INTELLIGENCE_DATA} />;
}
