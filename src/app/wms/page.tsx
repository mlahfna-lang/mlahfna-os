import { PillarModuleView } from "@/components/pillars/PillarModuleView";
import { getPillarBySlug } from "@/lib/pillars-data";

export const metadata = {
  title: "Distributed WMS & Fabric FIFO Control | MLAHFNA OS",
  description: "Strict First-In-First-Out (FIFO) fabric roll tracking, dye-batch variation management, and warehouse bin location scanning.",
};

export default function WmsPage() {
  const pillar = getPillarBySlug("wms")!;
  return <PillarModuleView pillar={pillar} />;
}
