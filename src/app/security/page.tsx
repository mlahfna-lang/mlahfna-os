import { PillarModuleView } from "@/components/pillars/PillarModuleView";
import { CYBERSECURITY_BLOCKCHAIN_DATA } from "@/lib/pillars-data";

export const metadata = {
  title: "Cybersecurity & Blockchain Audit Vault | MLAHFNA OS",
  description: "Tamper-proof financial ledger, honeypot intrusion detection, RBAC zero-trust enforcement, and IP whitelisting.",
};

export default function SecurityPage() {
  return <PillarModuleView pillar={CYBERSECURITY_BLOCKCHAIN_DATA} />;
}
