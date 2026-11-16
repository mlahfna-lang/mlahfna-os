import { PillarModuleView } from "@/components/pillars/PillarModuleView";
import { getPillarBySlug } from "@/lib/pillars-data";

export const metadata = {
  title: "Deep Infrastructure Health & Telemetry | MLAHFNA OS",
  description: "Granular p99 latency monitoring, database connection pool statistics, memory consumption, and disk I/O metrics.",
};

export default function InfrastructurePage() {
  const pillar = getPillarBySlug("infrastructure")!;
  return <PillarModuleView pillar={pillar} />;
}
