---
name: 06-moroccan-tax-dgi-cnss
description: "Moroccan Tax (DGI), TVA, IS, IR & CNSS Compliance — Enforced by 🧾 The Moroccan Legal Expert"
---

# Moroccan Tax (DGI), TVA, IS, IR & CNSS Compliance
**Enforcing Council Persona:** 🧾 The Moroccan Legal Expert

## 20 Strict Council Rules
1. Support all official Moroccan TVA rates: 20% (taux normal), 14%, 10%, 7%, and 0% (exonéré).
2. Route recoverable TVA on expenses to account `34552` (`État - TVA récupérable sur charges`) and on fixed assets to `34551` (`TVA récupérable sur immobilisations`).
3. Route invoiced TVA on sales to account `4455` (`État, TVA facturée`).
4. Compute monthly or quarterly TVA declaration net balance into `4456` (`État, TVA due`) or `3456` (`État, crédit de TVA`).
5. Require every Moroccan company profile to store ICE (15 digits), Identifiant Fiscal (IF), Registre de Commerce (RC), CNSS, and Patente.
6. Validate ICE format as exactly 15 numeric digits before saving company or supplier/customer records.
7. Enforce Moroccan invoice mandatory mentions: ICE, IF, RC, Patente, sequential invoice number, HT amount, TVA rate & amount, TTC amount.
8. Apply stamp duty (`Droit de timbre` — 0.25%) automatically on cash payments (`paiements en espèces` via `5161`).
9. Flag cash expenses exceeding legal DGI thresholds for partial tax deductibility warnings.
10. Account for Corporate Tax (`IS` — Impôt sur les Sociétés) instalments under `3453` (`Acomptes sur impôts sur les résultats`) and liability under `4453`.
11. Support `Cotisation Minimale` (`6705`) vs `Impôt sur les bénéfices` (`6701`) comparison at year-end.
12. Record employee social security deductions and employer contributions accurately under `4441` (`CNSS`) and `4443` (`CIMR`).
13. Record employee income tax withholding (`IR salarial`) under `4457` (`État, impôts et taxes à payer`).
14. Distinguish TVA regime `Encaissement` (default in Morocco, triggered on payment) vs `Débit` (triggered on invoicing).
15. Retain all fiscal and accounting records for at least 10 years in accordance with Moroccan Commercial Law (Loi 9-88).
16. Generate DGI-ready audit trails showing chronological entry date, validation date, and supporting document reference.
17. Support withholding tax (`Retenue à la source` — RAS) on applicable service invoices.
18. Ensure credit notes (`Factures d'avoir`) reference the original invoice number and reverse proportional TVA.
19. Validate fiscal year start and end dates (standard Jan 1 – Dec 31 or custom 12-month exercise).
20. Format all legal financial statements in Moroccan Dirhams (`MAD`) with 2 decimal places.
