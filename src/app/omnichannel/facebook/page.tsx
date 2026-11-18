import { ChannelStandaloneWorkspace } from "@/components/omnichannel/ChannelStandaloneWorkspace";

export const metadata = {
  title: "فيسبوك بيج (Facebook Page Inbox & Comments) | MLAHFNA OS",
  description:
    "Standalone Facebook Page Inbox & Comments workspace with Center 3-Column Modal, Darija AI override, and direct CRM push.",
};

export default function FacebookChannelPage() {
  return <ChannelStandaloneWorkspace channel="FACEBOOK" />;
}
