"use client";

import * as React from "react";
import {
  Users,
  Receipt,
  CheckCircle2,
  Percent,
  Coins,
  Shield,
  Eye,
  X,
  Printer,
} from "lucide-react";
import type { EmployeePayrollProfile, BulletinDePaieCalculations } from "../types/payroll";

const INITIAL_EMPLOYEES: EmployeePayrollProfile[] = [
  {
    id: "emp-001",
    matricule: "MLH-HR-042",
    fullName: "Widad Belaaissoui",
    fullNameAr: "وداد بلعيسوي",
    cin: "BK689210",
    cnssNumber: "198240192",
    role: "Senior COD Confirmation & Delivery Tracking Agent",
    department: "Logistics & COD Tracking",
    hireDate: "2023-04-01",
    baseSalaryMad: 4500,
    seniorityBonusPct: 5, // 5% (> 2 ans)
    transportAllowanceMad: 500,
    familyDeductionsCount: 1, // 1 enfant à charge
    isTrackingAgent: true,
    commissionPerDeliveredOrderMad: 7.50, // 7.50 MAD per "Livré" order
    monthlyDeliveredOrdersCount: 820, // 820 delivered orders
    monthlyCancelledOrdersCount: 95,
    monthlyReturnedOrdersCount: 42,
  },
  {
    id: "emp-002",
    matricule: "MLH-HR-015",
    fullName: "Youssef Fassi",
    fullNameAr: "يوسف الفاسي",
    cin: "BE412891",
    cnssNumber: "148901234",
    role: "Casablanca Maarif Branch Manager",
    department: "Boutique Sales",
    hireDate: "2022-01-15",
    baseSalaryMad: 12000,
    seniorityBonusPct: 10,
    transportAllowanceMad: 800,
    familyDeductionsCount: 2,
    isTrackingAgent: false,
    commissionPerDeliveredOrderMad: 0,
    monthlyDeliveredOrdersCount: 0,
    monthlyCancelledOrdersCount: 0,
    monthlyReturnedOrdersCount: 0,
  },
  {
    id: "emp-003",
    matricule: "MLH-HR-019",
    fullName: "Salma Bennani",
    fullNameAr: "سلمى بناني",
    cin: "EE781290",
    cnssNumber: "176543210",
    role: "Marrakech Gueliz Branch Manager",
    department: "Boutique Sales",
    hireDate: "2022-09-01",
    baseSalaryMad: 11500,
    seniorityBonusPct: 5,
    transportAllowanceMad: 750,
    familyDeductionsCount: 0,
    isTrackingAgent: false,
    commissionPerDeliveredOrderMad: 0,
    monthlyDeliveredOrdersCount: 0,
    monthlyCancelledOrdersCount: 0,
    monthlyReturnedOrdersCount: 0,
  },
  {
    id: "emp-004",
    matricule: "MLH-HR-008",
    fullName: "Tariq Mansouri",
    fullNameAr: "طارق منصوري",
    cin: "BL304912",
    cnssNumber: "189034567",
    role: "Sapino Central WMS & Inventory Officer",
    department: "Warehouse & WMS",
    hireDate: "2021-11-01",
    baseSalaryMad: 8500,
    seniorityBonusPct: 10,
    transportAllowanceMad: 600,
    familyDeductionsCount: 3,
    isTrackingAgent: false,
    commissionPerDeliveredOrderMad: 0,
    monthlyDeliveredOrdersCount: 0,
    monthlyCancelledOrdersCount: 0,
    monthlyReturnedOrdersCount: 0,
  },
];

export function calculateMoroccanPayroll(emp: EmployeePayrollProfile): BulletinDePaieCalculations {
  const baseSalary = emp.baseSalaryMad;
  const seniorityBonus = baseSalary * (emp.seniorityBonusPct / 100);
  const commissions = emp.isTrackingAgent ? emp.monthlyDeliveredOrdersCount * emp.commissionPerDeliveredOrderMad : 0;
  const transportAllowance = emp.transportAllowanceMad;

  // Salaire Brut Global (SBG)
  const grossSalaryTotal = baseSalary + seniorityBonus + commissions + transportAllowance;

  // Salaire Brut Imposable (SBI): Transport allowance is exempt up to 500 MAD
  const exemptTransport = Math.min(transportAllowance, 500);
  const grossTaxableSalary = grossSalaryTotal - exemptTransport;

  // Social contributions
  // CNSS Salarié: 4.48% plafonné à 6000 MAD
  const cnssCeiling = 6000;
  const cnssTaxableBase = Math.min(grossSalaryTotal, cnssCeiling);
  const cnssEmployee = cnssTaxableBase * 0.0448;

  // AMO Salarié: 2.26% non plafonné sur SBI
  const amoEmployee = grossTaxableSalary * 0.0226;

  // Frais professionnels: 35% plafonné à 2916.67 MAD/mois
  const rawProfessionalExpenses = grossTaxableSalary * 0.35;
  const professionalExpensesDeduction = Math.min(rawProfessionalExpenses, 2916.67);

  // Salaire Net Imposable (SNI)
  const netTaxableIncome = Math.max(0, grossTaxableSalary - cnssEmployee - amoEmployee - professionalExpensesDeduction);

  // Moroccan Progressive IR Monthly Brackets:
  // 0 - 2,500 DH: 0% (somme à déduire 0)
  // 2,501 - 4,166.67 DH: 10% (somme à déduire 250 DH)
  // 4,167 - 5,000 DH: 20% (somme à déduire 666.67 DH)
  // 5,001 - 6,666.67 DH: 30% (somme à déduire 1,166.67 DH)
  // 6,667 - 15,000 DH: 34% (somme à déduire 1,433.33 DH)
  // > 15,000 DH: 38% (somme à déduire 2,033.33 DH)
  let irGross = 0;
  if (netTaxableIncome <= 2500) {
    irGross = 0;
  } else if (netTaxableIncome <= 4166.67) {
    irGross = netTaxableIncome * 0.10 - 250;
  } else if (netTaxableIncome <= 5000) {
    irGross = netTaxableIncome * 0.20 - 666.67;
  } else if (netTaxableIncome <= 6666.67) {
    irGross = netTaxableIncome * 0.30 - 1166.67;
  } else if (netTaxableIncome <= 15000) {
    irGross = netTaxableIncome * 0.34 - 1433.33;
  } else {
    irGross = netTaxableIncome * 0.38 - 2033.33;
  }
  irGross = Math.max(0, irGross);

  // Charges de famille: 30 MAD par personne à charge (max 6 = 180 MAD)
  const familyRelief = Math.min(emp.familyDeductionsCount * 30, 180);
  const irNet = Math.max(0, irGross - familyRelief);

  // Salaire Net à Payer
  const netPayableSalary = grossSalaryTotal - cnssEmployee - amoEmployee - irNet;

  // Employer Charges
  const cnssEmployer = cnssTaxableBase * 0.2109; // 21.09% (Allocations familiales 6.40% + Prestations sociales 8.98% + Taxe formation pro 1.6% etc)
  const amoEmployer = grossTaxableSalary * 0.0411; // 4.11%
  const totalEmployerCost = grossSalaryTotal + cnssEmployer + amoEmployer;

  return {
    baseSalary: Number(baseSalary.toFixed(2)),
    seniorityBonus: Number(seniorityBonus.toFixed(2)),
    commissions: Number(commissions.toFixed(2)),
    transportAllowance: Number(transportAllowance.toFixed(2)),
    grossSalaryTotal: Number(grossSalaryTotal.toFixed(2)),
    grossTaxableSalary: Number(grossTaxableSalary.toFixed(2)),
    cnssEmployee: Number(cnssEmployee.toFixed(2)),
    amoEmployee: Number(amoEmployee.toFixed(2)),
    professionalExpensesDeduction: Number(professionalExpensesDeduction.toFixed(2)),
    netTaxableIncome: Number(netTaxableIncome.toFixed(2)),
    irGross: Number(irGross.toFixed(2)),
    familyRelief: Number(familyRelief.toFixed(2)),
    irNet: Number(irNet.toFixed(2)),
    netPayableSalary: Number(netPayableSalary.toFixed(2)),
    cnssEmployer: Number(cnssEmployer.toFixed(2)),
    amoEmployer: Number(amoEmployer.toFixed(2)),
    totalEmployerCost: Number(totalEmployerCost.toFixed(2)),
  };
}

export function MoroccanPayrollEngine() {
  const [employees, setEmployees] = React.useState<EmployeePayrollProfile[]>(INITIAL_EMPLOYEES);
  const [selectedEmployeeForPayslip, setSelectedEmployeeForPayslip] = React.useState<EmployeePayrollProfile | null>(null);
  const [payrollPeriod, setPayrollPeriod] = React.useState("Février 2025");

  // Interactive Live Commission Simulator for Widad Belaaissoui
  const [widadDeliveredInput, setWidadDeliveredInput] = React.useState<number>(820);
  const [widadCommissionRate, setWidadCommissionRate] = React.useState<number>(7.50);

  const handleUpdateWidadDeliveries = (delivered: number, rate: number) => {
    setWidadDeliveredInput(delivered);
    setWidadCommissionRate(rate);
    setEmployees((prev) =>
      prev.map((e) =>
        e.id === "emp-001"
          ? {
              ...e,
              monthlyDeliveredOrdersCount: delivered,
              commissionPerDeliveredOrderMad: rate,
            }
          : e
      )
    );
  };

  // Grand totals across all employees
  const totals = React.useMemo(() => {
    return employees.reduce(
      (acc, emp) => {
        const calc = calculateMoroccanPayroll(emp);
        return {
          totalGross: acc.totalGross + calc.grossSalaryTotal,
          totalNet: acc.totalNet + calc.netPayableSalary,
          totalCnssEmployee: acc.totalCnssEmployee + calc.cnssEmployee,
          totalAmoEmployee: acc.totalAmoEmployee + calc.amoEmployee,
          totalIrNet: acc.totalIrNet + calc.irNet,
          totalEmployerCharges: acc.totalEmployerCharges + (calc.cnssEmployer + calc.amoEmployer),
          totalCommissions: acc.totalCommissions + calc.commissions,
        };
      },
      {
        totalGross: 0,
        totalNet: 0,
        totalCnssEmployee: 0,
        totalAmoEmployee: 0,
        totalIrNet: 0,
        totalEmployerCharges: 0,
        totalCommissions: 0,
      }
    );
  }, [employees]);

  return (
    <div className="space-y-6">
      {/* Top Header & Executive KPI Summary */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-[#111827] border border-gray-800 rounded-xl p-4">
          <div className="flex items-center justify-between text-gray-400 text-xs mb-1">
            <span className="flex items-center gap-1.5 font-medium">
              <Coins className="w-3.5 h-3.5 text-emerald-400" />
              Masse Salariale Nette
            </span>
            <span className="text-emerald-400 font-mono">{payrollPeriod}</span>
          </div>
          <div className="text-2xl font-bold font-mono text-white">
            {totals.totalNet.toLocaleString("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} <span className="text-xs text-gray-500 font-normal">MAD</span>
          </div>
          <p className="text-xs text-gray-400 mt-1">Total Net à verser aux {employees.length} collaborateurs</p>
        </div>

        <div className="bg-[#111827] border border-gray-800 rounded-xl p-4">
          <div className="flex items-center justify-between text-gray-400 text-xs mb-1">
            <span className="flex items-center gap-1.5 font-medium">
              <Percent className="w-3.5 h-3.5 text-[#EF4444]" />
              Commissions de Suivi COD
            </span>
            <span className="text-[#EF4444] font-mono">100% &quot;Livré&quot;</span>
          </div>
          <div className="text-2xl font-bold font-mono text-[#EF4444]">
            {totals.totalCommissions.toLocaleString("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} <span className="text-xs text-[#EF4444] font-normal">MAD</span>
          </div>
          <p className="text-xs text-gray-400 mt-1">Exclusivité sur colis avec statut &quot;Livré&quot;</p>
        </div>

        <div className="bg-[#111827] border border-gray-800 rounded-xl p-4">
          <div className="flex items-center justify-between text-gray-400 text-xs mb-1">
            <span className="flex items-center gap-1.5 font-medium">
              <Shield className="w-3.5 h-3.5 text-[#EF4444]" />
              Cotisations CNSS + AMO
            </span>
            <span className="text-[#EF4444] font-mono">Damancom Ready</span>
          </div>
          <div className="text-2xl font-bold font-mono text-white">
            {(totals.totalCnssEmployee + totals.totalAmoEmployee).toLocaleString("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} <span className="text-xs text-gray-500 font-normal">MAD</span>
          </div>
          <p className="text-xs text-gray-400 mt-1">Part patronale globale: <span className="text-[#EF4444] font-mono">{totals.totalEmployerCharges.toLocaleString()} MAD</span></p>
        </div>

        <div className="bg-[#111827] border border-gray-800 rounded-xl p-4">
          <div className="flex items-center justify-between text-gray-400 text-xs mb-1">
            <span className="flex items-center gap-1.5 font-medium">
              <Receipt className="w-3.5 h-3.5 text-[#EF4444]" />
              IR Retenu à la Source
            </span>
            <span className="text-[#EF4444] font-mono">Simpl-IR / DGI</span>
          </div>
          <div className="text-2xl font-bold font-mono text-white">
            {totals.totalIrNet.toLocaleString("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} <span className="text-xs text-gray-500 font-normal">MAD</span>
          </div>
          <p className="text-xs text-gray-400 mt-1">Barème progressif CGI Maroc 2025</p>
        </div>
      </div>

      {/* SPECIAL COD TRACKING AGENT COMMISSION SECTION: WIDAD BELAAISSOUI */}
      <div className="bg-[#111827] border-2 border-[#EF4444]/30 rounded-xl p-5 shadow-xl">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 pb-4 border-b border-gray-800">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded text-[11px] font-mono bg-[#EF4444]/20 text-[#EF4444] border border-[#EF4444]/30">
                MODULE AGENT DE CONFIRMATION &amp; SUIVI COD
              </span>
              <span className="text-xs text-emerald-400 font-medium flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" /> Synchronisé en direct avec Ozon Express &amp; Asmena
              </span>
            </div>
            <h3 className="text-base font-bold text-white mt-1">
              Calcul Automatisé des Commissions de Suivi : Widad Belaaissoui
            </h3>
            <p className="text-xs text-gray-400">
              Règle stricte de holding : La commission s&apos;applique <strong className="text-white">uniquement</strong> sur les colis au statut <strong className="text-emerald-400 font-mono">&quot;Livré&quot;</strong>. Les retours et annulations sont exclus (0 MAD).
            </p>
          </div>

          <div className="text-right">
            <div className="text-xs text-gray-400">Commission Totale Mensuelle</div>
            <div className="text-2xl font-bold font-mono text-[#EF4444]">
              +{(widadDeliveredInput * widadCommissionRate).toLocaleString("fr-FR", { minimumFractionDigits: 2 })} MAD
            </div>
            <div className="text-[11px] text-gray-500 font-mono">
              ({widadDeliveredInput} livrés × {widadCommissionRate.toFixed(2)} MAD / colis)
            </div>
          </div>
        </div>

        {/* Live Simulator Sliders */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-4 pt-2">
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="text-gray-300 font-medium">Colis Livrés (Statut &quot;Livré&quot;) :</span>
              <span className="font-mono font-bold text-emerald-400 text-sm">{widadDeliveredInput} colis</span>
            </div>
            <input
              type="range"
              min="0"
              max="2000"
              step="10"
              value={widadDeliveredInput}
              onChange={(e) => handleUpdateWidadDeliveries(Number(e.target.value), widadCommissionRate)}
              className="w-full accent-amber-500 cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-gray-500 font-mono">
              <span>0 (Min)</span>
              <span>820 (Actuel)</span>
              <span>2,000 (Max)</span>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="text-gray-300 font-medium">Barème par Colis Livré :</span>
              <span className="font-mono font-bold text-[#EF4444] text-sm">{widadCommissionRate.toFixed(2)} MAD / colis</span>
            </div>
            <input
              type="range"
              min="5"
              max="15"
              step="0.5"
              value={widadCommissionRate}
              onChange={(e) => handleUpdateWidadDeliveries(widadDeliveredInput, Number(e.target.value))}
              className="w-full accent-amber-500 cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-gray-500 font-mono">
              <span>5.00 MAD</span>
              <span>7.50 MAD (Contrat)</span>
              <span>15.00 MAD</span>
            </div>
          </div>

          <div className="bg-[#0b0f19] p-3 rounded-lg border border-gray-800 flex flex-col justify-between text-xs">
            <div className="space-y-1">
              <div className="flex justify-between text-gray-400">
                <span>Salaire de base :</span>
                <span className="font-mono text-white">4,500.00 MAD</span>
              </div>
              <div className="flex justify-between text-[#EF4444]">
                <span>Commissions ({widadDeliveredInput} colis) :</span>
                <span className="font-mono font-semibold">+{(widadDeliveredInput * widadCommissionRate).toFixed(2)} MAD</span>
              </div>
              <div className="flex justify-between text-gray-400">
                <span>Prime ancienneté (5%) :</span>
                <span className="font-mono text-white">+225.00 MAD</span>
              </div>
            </div>
            <div className="pt-2 border-t border-gray-800 flex justify-between font-bold text-emerald-400">
              <span>Nouveau Salaire Brut :</span>
              <span className="font-mono text-sm">
                {(4500 + 225 + 500 + widadDeliveredInput * widadCommissionRate).toLocaleString("fr-FR", { minimumFractionDigits: 2 })} MAD
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* PAYROLL REGISTER TABLE */}
      <div className="bg-[#111827] border border-gray-800 rounded-xl p-4">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-4">
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Users className="w-4 h-4 text-[#EF4444]" />
              Livre de Paie &amp; Déclarations Sociales (Maroc - CGNC)
            </h3>
            <p className="text-xs text-gray-400">
              Cotisations CNSS (4.48%), AMO (2.26%), Frais Professionnels (35% max 2,916.67 DH) et Barème IR 2025.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs text-gray-400 font-mono">Période :</span>
            <select
              value={payrollPeriod}
              onChange={(e) => setPayrollPeriod(e.target.value)}
              className="bg-[#0b0f19] border border-gray-700 text-white rounded-lg px-3 py-1.5 text-xs font-mono focus:outline-none focus:border-[#EF4444]"
            >
              <option value="Février 2025">Février 2025</option>
              <option value="Janvier 2025">Janvier 2025</option>
              <option value="Mars 2025 (Prévision)">Mars 2025 (Prévision)</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-gray-300">
            <thead className="bg-[#0b0f19] text-gray-400 uppercase font-mono text-[11px] border-b border-gray-800">
              <tr>
                <th className="py-2.5 px-3">Collaborateur</th>
                <th className="py-2.5 px-3">Rôle / Poste</th>
                <th className="py-2.5 px-3 text-right">Base</th>
                <th className="py-2.5 px-3 text-right">Commissions</th>
                <th className="py-2.5 px-3 text-right">Salaire Brut (SBG)</th>
                <th className="py-2.5 px-3 text-right">CNSS (4.48%)</th>
                <th className="py-2.5 px-3 text-right">AMO (2.26%)</th>
                <th className="py-2.5 px-3 text-right">IR Net</th>
                <th className="py-2.5 px-3 text-right font-bold text-emerald-400">Net à Payer</th>
                <th className="py-2.5 px-3 text-center">Bulletin</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800 font-mono">
              {employees.map((emp) => {
                const calc = calculateMoroccanPayroll(emp);
                return (
                  <tr key={emp.id} className="hover:bg-gray-800/40">
                    <td className="py-3 px-3 font-sans">
                      <div className="font-semibold text-white">{emp.fullName}</div>
                      <div className="text-[10px] text-gray-500 font-mono">
                        Mat: {emp.matricule} • CNSS: {emp.cnssNumber}
                      </div>
                    </td>
                    <td className="py-3 px-3 font-sans">
                      <span className="text-gray-300">{emp.role}</span>
                      <div className="text-[10px] text-[#EF4444]/80">{emp.department}</div>
                    </td>
                    <td className="py-3 px-3 text-right text-gray-300">{calc.baseSalary.toLocaleString()} MAD</td>
                    <td className="py-3 px-3 text-right">
                      {calc.commissions > 0 ? (
                        <span className="text-[#EF4444] font-bold">+{calc.commissions.toLocaleString()} MAD</span>
                      ) : (
                        <span className="text-gray-600">-</span>
                      )}
                    </td>
                    <td className="py-3 px-3 text-right font-bold text-white">
                      {calc.grossSalaryTotal.toLocaleString()} MAD
                    </td>
                    <td className="py-3 px-3 text-right text-[#EF4444]">-{calc.cnssEmployee.toFixed(2)}</td>
                    <td className="py-3 px-3 text-right text-[#EF4444]">-{calc.amoEmployee.toFixed(2)}</td>
                    <td className="py-3 px-3 text-right text-[#EF4444]">-{calc.irNet.toFixed(2)}</td>
                    <td className="py-3 px-3 text-right font-bold text-emerald-400 text-sm">
                      {calc.netPayableSalary.toLocaleString("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} MAD
                    </td>
                    <td className="py-3 px-3 text-center">
                      <button
                        onClick={() => setSelectedEmployeeForPayslip(emp)}
                        className="p-1.5 bg-gray-800 hover:bg-[#EF4444] hover:text-black rounded text-gray-300 transition"
                        title="Afficher Bulletin de Paie"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* MODAL: INTERACTIVE BULLETIN DE PAIE (MOROCCAN LEGAL FORMAT) */}
      {selectedEmployeeForPayslip && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-[#111827] border-2 border-[#EF4444]/30 rounded-2xl max-w-3xl w-full p-6 text-white shadow-2xl relative my-8">
            <button
              onClick={() => setSelectedEmployeeForPayslip(null)}
              className="absolute top-4 right-4 p-2 rounded-lg bg-gray-800 text-gray-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Payslip Header */}
            <div className="border-b border-gray-800 pb-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-bold font-sans tracking-tight text-white">
                    MLAHFNA SARL AU
                  </h2>
                  <p className="text-xs text-gray-400">
                    Siège Social : Boulevard Al-Massira Al-Khadra, Casablanca • RC : 589210 • ICE : 002981452000084 • Patente : 34810291
                  </p>
                </div>
                <div className="text-right">
                  <span className="px-3 py-1 rounded bg-[#EF4444]/10 border border-[#EF4444]/30 text-[#EF4444] text-xs font-mono font-bold">
                    BULLETIN DE PAIE
                  </span>
                  <div className="text-xs text-gray-400 mt-1 font-mono">Période : {payrollPeriod}</div>
                </div>
              </div>

              {/* Employee ID Details */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 bg-[#0b0f19] p-3 rounded-lg border border-gray-800 mt-4 text-xs">
                <div>
                  <span className="text-gray-500 block">Collaborateur :</span>
                  <span className="font-bold text-white">{selectedEmployeeForPayslip.fullName}</span>
                </div>
                <div>
                  <span className="text-gray-500 block">Matricule &amp; CIN :</span>
                  <span className="font-mono text-gray-200">{selectedEmployeeForPayslip.matricule} / {selectedEmployeeForPayslip.cin}</span>
                </div>
                <div>
                  <span className="text-gray-500 block">N° CNSS :</span>
                  <span className="font-mono text-[#EF4444]">{selectedEmployeeForPayslip.cnssNumber}</span>
                </div>
                <div>
                  <span className="text-gray-500 block">Poste Occupé :</span>
                  <span className="text-gray-200">{selectedEmployeeForPayslip.role}</span>
                </div>
              </div>
            </div>

            {/* Calculations Breakdown */}
            {(() => {
              const calc = calculateMoroccanPayroll(selectedEmployeeForPayslip);
              return (
                <div className="py-4 space-y-4">
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs text-left">
                      <thead className="bg-[#0b0f19] text-gray-400 uppercase font-mono text-[10px] border-b border-gray-800">
                        <tr>
                          <th className="py-2 px-3">Rubrique</th>
                          <th className="py-2 px-3 text-right">Base / Règle</th>
                          <th className="py-2 px-3 text-right">Taux</th>
                          <th className="py-2 px-3 text-right">Gains (MAD)</th>
                          <th className="py-2 px-3 text-right">Retenues (MAD)</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-800 font-mono text-gray-300">
                        <tr>
                          <td className="py-2 px-3 font-sans font-medium text-white">Salaire de Base</td>
                          <td className="py-2 px-3 text-right text-gray-400">191 Heures</td>
                          <td className="py-2 px-3 text-right text-gray-400">-</td>
                          <td className="py-2 px-3 text-right text-white">{calc.baseSalary.toFixed(2)}</td>
                          <td className="py-2 px-3 text-right text-gray-500">-</td>
                        </tr>
                        {calc.seniorityBonus > 0 && (
                          <tr>
                            <td className="py-2 px-3 font-sans">Prime d&apos;Ancienneté</td>
                            <td className="py-2 px-3 text-right text-gray-400">{calc.baseSalary.toFixed(2)}</td>
                            <td className="py-2 px-3 text-right text-gray-400">{selectedEmployeeForPayslip.seniorityBonusPct}%</td>
                            <td className="py-2 px-3 text-right text-white">{calc.seniorityBonus.toFixed(2)}</td>
                            <td className="py-2 px-3 text-right text-gray-500">-</td>
                          </tr>
                        )}
                        {calc.commissions > 0 && (
                          <tr className="bg-[#EF4444]/5">
                            <td className="py-2 px-3 font-sans font-semibold text-[#EF4444]">
                              Commissions de Suivi COD ({selectedEmployeeForPayslip.monthlyDeliveredOrdersCount} Colis Livrés)
                            </td>
                            <td className="py-2 px-3 text-right text-gray-400">{selectedEmployeeForPayslip.monthlyDeliveredOrdersCount} colis</td>
                            <td className="py-2 px-3 text-right text-[#EF4444]">{selectedEmployeeForPayslip.commissionPerDeliveredOrderMad.toFixed(2)} MAD</td>
                            <td className="py-2 px-3 text-right text-[#EF4444] font-bold">{calc.commissions.toFixed(2)}</td>
                            <td className="py-2 px-3 text-right text-gray-500">-</td>
                          </tr>
                        )}
                        <tr>
                          <td className="py-2 px-3 font-sans">Indemnité de Transport (Exonérée)</td>
                          <td className="py-2 px-3 text-right text-gray-400">Forfait</td>
                          <td className="py-2 px-3 text-right text-gray-400">-</td>
                          <td className="py-2 px-3 text-right text-white">{calc.transportAllowance.toFixed(2)}</td>
                          <td className="py-2 px-3 text-right text-gray-500">-</td>
                        </tr>
                        <tr className="border-t-2 border-gray-700 bg-gray-900/40 font-bold text-white">
                          <td className="py-2 px-3 font-sans uppercase">Total Salaire Brut Global (SBG)</td>
                          <td colSpan={2}></td>
                          <td className="py-2 px-3 text-right text-emerald-400">{calc.grossSalaryTotal.toFixed(2)}</td>
                          <td></td>
                        </tr>
                        {/* Deductions */}
                        <tr>
                          <td className="py-2 px-3 font-sans">Cotisation CNSS (Prestations Court &amp; Long Terme)</td>
                          <td className="py-2 px-3 text-right text-gray-400">Plafond 6,000 MAD</td>
                          <td className="py-2 px-3 text-right text-gray-400">4.48%</td>
                          <td className="py-2 px-3 text-right text-gray-500">-</td>
                          <td className="py-2 px-3 text-right text-red-400">{calc.cnssEmployee.toFixed(2)}</td>
                        </tr>
                        <tr>
                          <td className="py-2 px-3 font-sans">Assurance Maladie Obligatoire (AMO)</td>
                          <td className="py-2 px-3 text-right text-gray-400">{calc.grossTaxableSalary.toFixed(2)}</td>
                          <td className="py-2 px-3 text-right text-gray-400">2.26%</td>
                          <td className="py-2 px-3 text-right text-gray-500">-</td>
                          <td className="py-2 px-3 text-right text-red-400">{calc.amoEmployee.toFixed(2)}</td>
                        </tr>
                        <tr>
                          <td className="py-2 px-3 font-sans">Impôt sur le Revenu (IR Net)</td>
                          <td className="py-2 px-3 text-right text-gray-400">SNI: {calc.netTaxableIncome.toFixed(2)}</td>
                          <td className="py-2 px-3 text-right text-gray-400">Barème CGI</td>
                          <td className="py-2 px-3 text-right text-gray-500">-</td>
                          <td className="py-2 px-3 text-right text-red-400">{calc.irNet.toFixed(2)}</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>

                  {/* Summary Footer */}
                  <div className="bg-[#0b0f19] p-4 rounded-xl border border-gray-800 flex flex-col md:flex-row items-center justify-between gap-4">
                    <div className="text-xs text-gray-400 space-y-1">
                      <div>Frais professionnels déduits (35%) : <span className="font-mono text-white">{calc.professionalExpensesDeduction.toFixed(2)} MAD</span></div>
                      <div>Déductions charges familiales : <span className="font-mono text-white">{calc.familyRelief.toFixed(2)} MAD</span></div>
                      <div>Charges patronales totales : <span className="font-mono text-[#EF4444]">{(calc.cnssEmployer + calc.amoEmployer).toFixed(2)} MAD</span></div>
                    </div>

                    <div className="text-right bg-emerald-500/10 border border-emerald-500/30 p-3 rounded-xl">
                      <div className="text-xs font-mono uppercase text-emerald-400">NET À PAYER PAR VIREMENT</div>
                      <div className="text-2xl font-bold font-mono text-emerald-300">
                        {calc.netPayableSalary.toLocaleString("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} MAD
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-2">
                    <div className="text-[11px] text-gray-500 italic">
                      Conforme au Code du Travail marocain (Loi 65-99) et au Code Général des Impôts (CGI 2025).
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => window.print()}
                        className="px-4 py-2 bg-gray-800 hover:bg-gray-700 text-white rounded-lg text-xs font-medium flex items-center gap-2 transition"
                      >
                        <Printer className="w-4 h-4" /> Imprimer
                      </button>
                      <button
                        onClick={() => setSelectedEmployeeForPayslip(null)}
                        className="px-5 py-2 bg-[#EF4444] hover:bg-[#EF4444]/15 text-black font-bold rounded-lg text-xs transition"
                      >
                        Fermer
                      </button>
                    </div>
                  </div>
                </div>
              );
            })()}
          </div>
        </div>
      )}
    </div>
  );
}
