import { PillarModuleView } from "@/components/pillars/PillarModuleView";
import { ECOMMERCE_COD_DATA } from "@/lib/pillars-data";

export const metadata = {
  title: "E-Commerce & COD Operations | MLAHFNA OS",
  description: "Meta/TikTok ad orders ingestion, courier dispatch engine, and address fraud blacklist.",
};

export default function EcommercePage() {
  return <PillarModuleView pillar={ECOMMERCE_COD_DATA} />;
}
