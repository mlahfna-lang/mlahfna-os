import { PillarModuleView } from "@/components/pillars/PillarModuleView";
import { OMNICHANNEL_HELPDESK_DATA } from "@/lib/pillars-data";

export const metadata = {
  title: "Omnichannel Helpdesk & Customer Experience | MLAHFNA OS",
  description: "Unified WhatsApp and omnichannel tickets, dispute resolution, and automated Darija quick replies.",
};

export default function OmnichannelPage() {
  return <PillarModuleView pillar={OMNICHANNEL_HELPDESK_DATA} />;
}
