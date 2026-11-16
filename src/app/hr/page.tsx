import { MoroccanPayrollEngine } from "@/features/hr/components/MoroccanPayrollEngine";

export const metadata = {
  title: "HR & Moroccan Payroll Compliance | MLAHFNA OS",
  description: "Employees directory, automated commissions calculator for tracking agents (Widad Belaaissoui), CNSS, AMO, and Bulletins de Paie.",
};

export default function HrPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold tracking-tight text-white">RH, Salaires &amp; Commissions de Suivi COD</h1>
        <p className="text-sm text-gray-400">
          Gestion conforme CGI Maroc &amp; CNSS • Commissions automatisées sur statut &quot;Livré&quot; (7.50 MAD / colis) • Bulletins de paie légaux
        </p>
      </div>
      <MoroccanPayrollEngine />
    </div>
  );
}
