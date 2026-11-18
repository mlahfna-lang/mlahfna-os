import { ChannelStandaloneWorkspace } from "@/components/omnichannel/ChannelStandaloneWorkspace";

export const metadata = {
  title: "ميسنجر شات (Messenger Chat Stream) | MLAHFNA OS",
  description:
    "Standalone Meta Messenger Chat Stream workspace with Center 3-Column Modal, Darija AI override, and direct CRM push.",
};

export default function MessengerChannelPage() {
  return <ChannelStandaloneWorkspace channel="MESSENGER" />;
}
