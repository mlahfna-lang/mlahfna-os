import { PillarModuleView } from "@/components/pillars/PillarModuleView";
import { ADTECH_MEDIA_BUYING_DATA } from "@/lib/pillars-data";

export const metadata = {
  title: "AdTech & Media Buying Control | MLAHFNA OS",
  description: "Meta Marketing API synchronization, TikTok Pixel tracking, and real-time blended ROAS tracking.",
};

export default function AdtechPage() {
  return <PillarModuleView pillar={ADTECH_MEDIA_BUYING_DATA} />;
}
