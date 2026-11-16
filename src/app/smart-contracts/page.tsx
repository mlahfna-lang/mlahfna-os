import { PillarModuleView } from "@/components/pillars/PillarModuleView";
import { getPillarBySlug } from "@/lib/pillars-data";

export const metadata = {
  title: "Smart Contracts & Murabaha Financing | MLAHFNA OS",
  description: "Islamic trade finance smart ledgers, Murabaha cost-plus fabric acquisition contracts, and automated profit disbursements.",
};

export default function SmartContractsPage() {
  const pillar = getPillarBySlug("smart-contracts")!;
  return <PillarModuleView pillar={pillar} />;
}
