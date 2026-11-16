import { PillarModuleView } from "@/components/pillars/PillarModuleView";
import { AI_PREDICTIVE_DATA } from "@/lib/pillars-data";

export const metadata = {
  title: "AI Predictive Engine & What-If Simulator | MLAHFNA OS",
  description: "Dynamic ad budget simulator, seasonal demand forecasting for Ramadan surges, and ROAS drop anomaly detection.",
};

export default function PredictivePage() {
  return <PillarModuleView pillar={AI_PREDICTIVE_DATA} />;
}
