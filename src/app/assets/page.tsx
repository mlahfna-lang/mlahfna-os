import { PillarModuleView } from "@/components/pillars/PillarModuleView";
import { ASSET_INFRASTRUCTURE_DATA } from "@/lib/pillars-data";

export const metadata = {
  title: "Asset & Infrastructure Management | MLAHFNA OS",
  description: "Tracking industrial loom equipment, warehouse vehicle fleet, IT dedicated server licenses (128GB VPS at 7,000 DH/yr), and Docker health.",
};

export default function AssetsPage() {
  return <PillarModuleView pillar={ASSET_INFRASTRUCTURE_DATA} />;
}
