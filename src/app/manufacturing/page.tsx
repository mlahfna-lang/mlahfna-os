import { PillarModuleView } from "@/components/pillars/PillarModuleView";
import { MANUFACTURING_DATA } from "@/lib/pillars-data";

export const metadata = {
  title: "Manufacturing & Workshop Floor | MLAHFNA OS",
  description: "Fabric weaving tracking, raw material ledger, and artisan tailor workforce management.",
};

export default function ManufacturingPage() {
  return <PillarModuleView pillar={MANUFACTURING_DATA} />;
}
