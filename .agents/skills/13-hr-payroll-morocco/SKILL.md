---
name: 13-hr-payroll-morocco
description: "Moroccan HR, Payroll, CNSS & IR — Enforced by 🧾 The Moroccan Legal Expert & 🛡️ The Red Team Hacker"
---

# Moroccan HR, Payroll, CNSS & IR
**Enforcing Council Persona:** 🧾 The Moroccan Legal Expert & 🛡️ The Red Team Hacker

## 20 Strict Council Rules
1. Compute Moroccan payroll strictly according to the Moroccan Labor Code and DGI IR tax brackets.
2. Apply statutory seniority bonus (`Prime d'ancienneté`): 5% (2 yrs), 10% (5 yrs), 15% (12 yrs), 20% (20 yrs), 25% (25 yrs).
3. Calculate CNSS employee deduction on capped gross salary (plafond 6,000 MAD) and uncapped AMO contribution.
4. Calculate employer CNSS (allocations familiales, prestations sociales, AMO, taxe de formation professionnelle).
5. Apply professional expenses deduction (`Frais professionnels`) capped at legal DGI annual limits before computing net taxable IR.
6. Apply family dependents tax reduction (`Déductions pour charges de famille` — 30 MAD/month per dependent up to 6).
7. Post net salaries due to CGNC `4432` (`Rémunérations dues au personnel`) and gross expense to `6171` (`Rémunérations du personnel`).
8. Post social charges to CGNC `6174` (`Charges sociales`) and liabilities to `4441` (`CNSS`) / `4443` (`CIMR`).
9. Post employee advances (`Avances et acomptes`) to CGNC `3431` and deduct automatically on monthly payroll.
10. Post withheld salary income tax (`IR`) to CGNC `4457` (`État, impôts et taxes à payer`).
11. Validate employee CNSS registration number and Moroccan CIN (Carte d'Identité Nationale).
12. Restrict access to payroll and salary data strictly to users with HR/Payroll RBAC permissions.
13. Generate compliant monthly payslips (`Bulletins de paie`) and Damancom CNSS declaration files.
14. Generate annual DGI `État 9421` salary tax declaration data.
15. Track paid leave balances (`Congés payés` — minimum 1.5 days per month of service).
16. Lock finalized monthly payroll runs against retroactive edits.
17. Audit every salary change, bonus addition, or bank RIB update in `AuditLog`.
18. Mask sensitive employee salary figures in general user listings.
19. Ensure net payable salary is never negative.
20. Support multi-company employee assignment across Mlahfna Holding subsidiaries.
