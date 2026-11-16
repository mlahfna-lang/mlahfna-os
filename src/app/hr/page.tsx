import { PillarModuleView } from "@/components/pillars/PillarModuleView";
import { HR_PAYROLL_DATA } from "@/lib/pillars-data";

export const metadata = {
  title: "HR & Moroccan Payroll Compliance | MLAHFNA OS",
  description: "Employees directory, automated commissions calculator for tracking agents, CNSS, AMO, and Bulletins de Paie.",
};

export default function HrPage() {
  return <PillarModuleView pillar={HR_PAYROLL_DATA} />;
}
