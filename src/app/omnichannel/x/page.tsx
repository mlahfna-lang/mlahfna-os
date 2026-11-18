import { ChannelStandaloneWorkspace } from "@/components/omnichannel/ChannelStandaloneWorkspace";

export const metadata = {
  title: "منصة X (X Mentions & Direct Messages) | MLAHFNA OS",
  description:
    "Standalone X Mentions & Direct Messages workspace with Center 3-Column Modal, Darija AI override, and direct CRM push.",
};

export default function XChannelPage() {
  return <ChannelStandaloneWorkspace channel="X" />;
}
