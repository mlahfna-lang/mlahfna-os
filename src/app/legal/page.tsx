import { PillarModuleView } from "@/components/pillars/PillarModuleView";
import { LEGAL_CONTRACTS_DATA } from "@/lib/pillars-data";

export const metadata = {
  title: "Legal & Corporate Contracts Vault | MLAHFNA OS",
  description: "Corporate registry docs (ICE, RC Casablanca, Sahara regional tax exemption certificates), international supplier contracts, and OMPIC trademark protection.",
};

export default function LegalPage() {
  return <PillarModuleView pillar={LEGAL_CONTRACTS_DATA} />;
}
