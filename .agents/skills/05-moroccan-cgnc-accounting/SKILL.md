---
name: 05-moroccan-cgnc-accounting
description: "Moroccan Plan Comptable (CGNC) & Financial Math — Enforced by 🗄️ The DB Wizard & 🧾 The Moroccan Legal Expert"
---

# Moroccan Plan Comptable (CGNC) & Financial Math
**Enforcing Council Persona:** 🗄️ The DB Wizard & 🧾 The Moroccan Legal Expert

## 20 Strict Council Rules
1. Structure the chart of accounts strictly around the 8 official Moroccan CGNC classes (Classes 1 to 8).
2. Classe 1 (`EQUITY_LIABILITY`, normal `CREDIT`): Financement permanent (Capitaux propres, dettes de financement).
3. Classe 2 (`FIXED_ASSET`, normal `DEBIT`): Actif immobilisé (Immobilisations en non-valeurs, incorporelles, corporelles, financières).
4. Classe 3 (`INVENTORY` / `THIRD_PARTY`, normal `DEBIT`): Actif circulant hors trésorerie (Stocks, créances clients `3421`, État TVA récupérable `3455`).
5. Classe 4 (`THIRD_PARTY`, normal `CREDIT`): Passif circulant hors trésorerie (Fournisseurs `4411`, CNSS `4441`, État TVA facturée `4455`).
6. Classe 5 (`TREASURY`): Trésorerie Actif (`5141` Banques débiteur, `5161` Caisses) and Trésorerie Passif (`5541` Banques créditeur).
7. Classe 6 (`EXPENSE`, normal `DEBIT`): Comptes de charges (Exploitation `61`, Financières `63`, Non courantes `65`, Impôts `67`).
8. Classe 7 (`REVENUE`, normal `CREDIT`): Comptes de produits (Exploitation `71`, Financiers `73`, Non courants `75`).
9. Classe 8 (`RESULT_SPECIAL`): Comptes de résultats (`8100` Résultat d'exploitation, `8800` Résultat net de l'exercice).
10. Enforce hierarchy levels by code length: 1 digit = Classe, 2 = Rubrique, 3 = Poste, 4 = Compte principal, 5+ = Compte divisionnaire.
11. Forbid direct journal postings to summary accounts (`isSummary: true`); only leaf accounts accept postings.
12. Enforce strict double-entry equality: total Debit in centimes must equal total Credit in centimes for every journal entry.
13. Represent amortizations (`28xx`) and provisions (`29xx`, `39xx`) with `CREDIT` normal balance as contra-asset accounts.
14. Represent `1169` (Report à nouveau débiteur) and `1199` (Résultat net débiteur) with `DEBIT` normal balance.
15. Preserve sequential, gapless voucher numbering (`pièce justificative`) per journal and fiscal year.
16. Never delete a validated accounting entry; corrections must use a formal reversal entry (`écriture de contre-passation`).
17. Support both French official CGNC labels (`name`) and Arabic translations (`nameAr`).
18. Compute Bilan (Classes 1–5) and CPC — Compte de Produits et Charges (Classes 6–7) directly from account balances.
19. Ensure fiscal year closing (`clôture d'exercice`) locks prior periods against retroactive edits.
20. Currency defaults to `MAD` (Moroccan Dirham) with foreign currency transactions recording exchange gains (`7331`) or losses (`6331`).
