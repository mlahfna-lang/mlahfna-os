import { PillarModuleView } from "@/components/pillars/PillarModuleView";
import { SUPPLY_CHAIN_DATA } from "@/lib/pillars-data";

export const metadata = {
  title: "Global Supply Chain & China Imports | MLAHFNA OS",
  description: "Maritime container tracking from Ningbo Port to Tanger-Med, customs DUM clearance, and supplier ledgers.",
};

export default function SupplyChainPage() {
  return <PillarModuleView pillar={SUPPLY_CHAIN_DATA} />;
}
