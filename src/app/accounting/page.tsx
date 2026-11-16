import { PillarModuleView } from "@/components/pillars/PillarModuleView";
import { MOROCCAN_ACCOUNTING_DATA } from "@/lib/pillars-data";

export const metadata = {
  title: "Moroccan Accounting & DGI Simpl-TVA | MLAHFNA OS",
  description: "General ledger CGNC, automated TVA declarations (20%/14%/10%/7%) with XML export for DGI, and COD reconciliation.",
};

export default function AccountingPage() {
  return <PillarModuleView pillar={MOROCCAN_ACCOUNTING_DATA} />;
}
