import { PillarModuleView } from "@/components/pillars/PillarModuleView";
import { B2B_WHOLESALE_DATA } from "@/lib/pillars-data";

export const metadata = {
  title: "B2B Wholesale & VIP Merchant CRM | MLAHFNA OS",
  description: "Wholesale merchants database, tier-pricing engine (+25 DHS margin), credit notes, and automated loyalty rewards.",
};

export default function WholesalePage() {
  return <PillarModuleView pillar={B2B_WHOLESALE_DATA} />;
}
