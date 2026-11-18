import { ChannelStandaloneWorkspace } from "@/components/omnichannel/ChannelStandaloneWorkspace";

export const metadata = {
  title: "واتساب للأعمال (WhatsApp Business API Inbox) | MLAHFNA OS",
  description:
    "Standalone WhatsApp Business Cloud API workspace with Center 3-Column Modal, Darija AI override, and direct CRM push.",
};

export default function WhatsAppChannelPage() {
  return <ChannelStandaloneWorkspace channel="WHATSAPP" />;
}
