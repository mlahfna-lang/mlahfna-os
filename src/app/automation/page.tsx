import { PillarModuleView } from "@/components/pillars/PillarModuleView";
import { N8N_AUTOMATION_DATA } from "@/lib/pillars-data";

export const metadata = {
  title: "n8n Automation & Webhooks | MLAHFNA OS",
  description: "WhatsApp API bot flows, automated WebP image processing pipeline, and webhook status monitors.",
};

export default function AutomationPage() {
  return <PillarModuleView pillar={N8N_AUTOMATION_DATA} />;
}
