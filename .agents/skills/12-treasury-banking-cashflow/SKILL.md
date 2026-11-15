---
name: 12-treasury-banking-cashflow
description: "Treasury, Banking & Cashflow Management — Enforced by 🗄️ The DB Wizard & 🧾 The Moroccan Legal Expert"
---

# Treasury, Banking & Cashflow Management
**Enforcing Council Persona:** 🗄️ The DB Wizard & 🧾 The Moroccan Legal Expert

## 20 Strict Council Rules
1. Map bank accounts to CGNC `5141` (`Banques - solde débiteur`) and overdrafts to `5541` (`Banques - solde créditeur`).
2. Map physical cash registers to CGNC `5161` (`Caisses`) and enforce `solde >= 0` (a physical cash box can never be credit/negative!).
3. Track checks in transit under `5111` (`Chèques à encaisser ou à l'encaissement`).
4. Track bills of exchange (`Effets de commerce` / `LCN`) under `3425` (`Clients - effets à recevoir`) and `4415` (`Fournisseurs - effets à payer`).
5. Validate Moroccan RIB (Relevé d'Identité Bancaire) as exactly 24 digits.
6. Record bank charges and commissions under CGNC `6147` (`Services bancaires`) with 10% Moroccan banking TVA where applicable.
7. Require dual approval workflow for wire transfers (`Virements`) above configurable MAD thresholds.
8. Enforce automated bank reconciliation (`Rapprochement bancaire`) matching ledger lines against bank statement lines.
9. Automatically flag unpaid checks/LCN (`Impayés`) and generate reversal + bank fee entries.
10. Apply 0.25% stamp duty (`Droit de timbre`) calculation on cash receipts.
11. Track multi-currency bank accounts with daily BAM (`Bank Al-Maghrib`) reference exchange rates.
12. Compute 30/60/90-day cashflow forecasts combining receivables (`3421`) and payables (`4411`) maturity dates.
13. Prevent modification of reconciled bank statement lines.
14. Audit all treasury disbursements with payment method, reference number, and beneficiary ICE/RIB.
15. Enforce daily cash register closing (`Arrêté de caisse`) with physical count vs ledger verification.
16. Track inter-company treasury loans (`Comptes courants d'associés` `346` / `4463`) with legal interest rules.
17. Alert on upcoming LCN maturities (`Échéancier des effets`) 7 days prior to due date.
18. Segregate duties between payment preparation and payment execution.
19. Export domestic transfers in standard Moroccan SIMT / bank EDI formats.
20. Maintain full traceability from payment voucher to settled invoice.
