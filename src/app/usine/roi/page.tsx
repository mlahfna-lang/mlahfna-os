import { PillarModuleView } from "@/components/pillars/PillarModuleView";
import { getPillarBySlug } from "@/lib/pillars-data";

export const metadata = {
  title: "عائد المصانع والجدوى ROI | MLAHFNA OS",
  description:
    "Factory Expansion & Industrial Loom ROI modeling inside the Usine module.",
};

export default function UsineRoiPage() {
  const pillar = getPillarBySlug("factory-roi")!;
  return (
    <div className="min-h-screen bg-[#021024]">
      <PillarModuleView pillar={pillar} />
    </div>
  );
}
