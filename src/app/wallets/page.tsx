import { PillarModuleView } from "@/components/pillars/PillarModuleView";
import { getPillarBySlug } from "@/lib/pillars-data";

export const metadata = {
  title: "VIP Merchant Wallets & Pre-Funded Credit | MLAHFNA OS",
  description: "Pre-funded digital merchant credit lines, instant wholesale order deductions, cash rebate cashback, and payment term guarantees.",
};

export default function WalletsPage() {
  const pillar = getPillarBySlug("wallets")!;
  return <PillarModuleView pillar={pillar} />;
}
