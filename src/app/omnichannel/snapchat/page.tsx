import { ChannelStandaloneWorkspace } from "@/components/omnichannel/ChannelStandaloneWorkspace";

export const metadata = {
  title: "سناب شات للأعمال (Snapchat Business Messaging) | MLAHFNA OS",
  description:
    "Standalone Snapchat Business Messaging workspace with Center 3-Column Modal, Darija AI override, and direct CRM push.",
};

export default function SnapchatChannelPage() {
  return <ChannelStandaloneWorkspace channel="SNAPCHAT" />;
}
