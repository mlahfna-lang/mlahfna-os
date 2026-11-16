import { PillarModuleView } from "@/components/pillars/PillarModuleView";
import { getPillarBySlug } from "@/lib/pillars-data";

export const metadata = {
  title: "Autonomous AI Agents Fleet | MLAHFNA OS",
  description: "Multi-agent autonomous swarm monitoring inventory stockouts, supplier negotiations, and automated restocking.",
};

export default function AiAgentsPage() {
  const pillar = getPillarBySlug("ai-agents")!;
  return <PillarModuleView pillar={pillar} />;
}
