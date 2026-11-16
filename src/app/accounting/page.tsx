import { FinanceManager } from "@/features/finance/components/FinanceManager";

export const metadata = {
  title: "Moroccan Accounting & Fiscal Engine | MLAHFNA OS",
  description: "CGNC general ledger, DGI Simpl-TVA calculations, and courier COD settlement.",
};

export default function AccountingPage() {
  return <FinanceManager />;
}
