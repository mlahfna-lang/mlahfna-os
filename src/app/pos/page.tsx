import { PillarModuleView } from "@/components/pillars/PillarModuleView";
import { MULTI_BRANCH_POS_DATA } from "@/lib/pillars-data";

export const metadata = {
  title: "Multi-Branch & POS Network | MLAHFNA OS",
  description: "Centralized inventory sync across Casablanca Maarif and Marrakech Gueliz, barcode stock transfers, and ESC/POS integration.",
};

export default function PosPage() {
  return <PillarModuleView pillar={MULTI_BRANCH_POS_DATA} />;
}
