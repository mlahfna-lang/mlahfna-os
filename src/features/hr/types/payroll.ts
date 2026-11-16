export interface EmployeePayrollProfile {
  id: string;
  matricule: string;
  fullName: string;
  fullNameAr?: string;
  cin: string;
  cnssNumber: string;
  role: string;
  department: "Logistics & COD Tracking" | "Warehouse & WMS" | "Finance & Accounting" | "Executive Management" | "Boutique Sales";
  hireDate: string;
  baseSalaryMad: number;
  seniorityBonusPct: number; // Ancienneté
  transportAllowanceMad: number; // Indemnité de transport (exonérée jusqu'à 500 MAD)
  familyDeductionsCount: number; // Nombre de personnes à charge (30 MAD / pers / mois, max 6)

  // Commission Specifics (Tracking Agents like Widad Belaaissoui)
  isTrackingAgent: boolean;
  commissionPerDeliveredOrderMad: number; // e.g. 7.50 MAD per "Livré" order
  monthlyDeliveredOrdersCount: number; // e.g. 820 delivered
  monthlyCancelledOrdersCount: number; // 0 commission
  monthlyReturnedOrdersCount: number; // 0 commission
}

export interface BulletinDePaieCalculations {
  baseSalary: number;
  seniorityBonus: number;
  commissions: number;
  transportAllowance: number;
  grossSalaryTotal: number; // Salaire Brut Global (SBG)
  grossTaxableSalary: number; // Salaire Brut Imposable (SBI)

  // Social contributions
  cnssEmployee: number; // 4.48% (plafonné à 6000 MAD)
  amoEmployee: number; // 2.26% (non plafonné)
  professionalExpensesDeduction: number; // Frais professionnels (35% plafonné à 2916.67 MAD/mois)
  netTaxableIncome: number; // Salaire Net Imposable (SNI)

  // Income Tax (IR)
  irGross: number; // IR Brut calculé selon barème progressif marocain
  familyRelief: number; // Déduction pour charges de famille
  irNet: number; // IR Net à retenir

  // Net Payable
  netPayableSalary: number; // Salaire Net à Payer (MAD)

  // Employer Charges
  cnssEmployer: number; // 21.09%
  amoEmployer: number; // 4.11%
  totalEmployerCost: number; // Coût total employeur
}
