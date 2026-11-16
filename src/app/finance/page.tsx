import { FinanceManager } from "@/features/finance/components/FinanceManager";

export const metadata = {
  title: "Finance & Accounting Ledger | MLAHFNA OS",
  description: "CGNC general ledger, DGI Simpl-TVA calculations, and courier COD settlement.",
};

export default function FinancePage() {
  return <FinanceManager />;
}
