import { PillarModuleView } from "@/components/pillars/PillarModuleView";
import { getPillarBySlug } from "@/lib/pillars-data";

export const metadata = {
  title: "Cross-Border Wholesale & Export Corridor | MLAHFNA OS",
  description: "Export logistics corridor from Laâyoune to Mauritania and Senegal with international CMR transport documentation.",
};

export default function CrossBorderPage() {
  const pillar = getPillarBySlug("cross-border")!;
  return <PillarModuleView pillar={pillar} />;
}
