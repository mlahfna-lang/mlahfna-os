import { ChannelStandaloneWorkspace } from "@/components/omnichannel/ChannelStandaloneWorkspace";

export const metadata = {
  title: "إنستغرام دايركت (Instagram Direct & DMs) | MLAHFNA OS",
  description:
    "Standalone Instagram Direct & Story Replies workspace with Center 3-Column Modal, Darija AI override, and direct CRM push.",
};

export default function InstagramChannelPage() {
  return <ChannelStandaloneWorkspace channel="INSTAGRAM" />;
}
