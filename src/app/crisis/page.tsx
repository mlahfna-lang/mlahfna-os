import { PillarModuleView } from "@/components/pillars/PillarModuleView";
import { getPillarBySlug } from "@/lib/pillars-data";

export const metadata = {
  title: "Crisis Management & Logistics Failover | MLAHFNA OS",
  description: "Automated strike and weather failovers, carrier blackout rerouting, and cold disaster recovery site readiness.",
};

export default function CrisisPage() {
  const pillar = getPillarBySlug("crisis")!;
  return <PillarModuleView pillar={pillar} />;
}
