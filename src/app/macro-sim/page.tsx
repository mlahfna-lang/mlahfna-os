import { PillarModuleView } from "@/components/pillars/PillarModuleView";
import { getPillarBySlug } from "@/lib/pillars-data";

export const metadata = {
  title: "Macro-Economic & Currency Simulators | MLAHFNA OS",
  description: "Forecasting the impact of Moroccan Dirham exchange rates, Chinese Yuan fluctuations, and maritime freight inflation.",
};

export default function MacroSimPage() {
  const pillar = getPillarBySlug("macro-sim")!;
  return <PillarModuleView pillar={pillar} />;
}
