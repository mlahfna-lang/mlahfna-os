# Moroccan Accounting & Fiscal Compliance (CGNC, TVA, DGI E-Invoicing) — Domain Rules

**Standard**: Code Général de la Normalisation Comptable (CGNC), Moroccan TVA (0%, 7%, 10%, 14%, 20%), ICE/IF/RC, DGI Compliance

## Mandatory Domain Directives
- **CGNC 8-Class Plan Comptable Structure** (`acc-cgnc-chart-of-accounts`): Organizing accounts strictly across Classes 1 to 8 of the Moroccan CGNC.
- **Balanced Double-Entry Journal Engine (Partie Double)** (`acc-double-entry-engine`): Enforcing Total Debit === Total Credit on every journal entry (écriture comptable).
- **Moroccan TVA Rate Calculation (7%, 10%, 14%, 20%)** (`acc-moroccan-tva-rates`): Computing HT, TVA, and TTC amounts accurately with CGNC accounts 3455 and 4455.
- **DGI Mandatory Invoice Legal Mentions** (`acc-dgi-invoice-mandatory-fields`): Enforcing ICE (15 digits), IF, RC, Patente, CNSS, sequential invoice number, and payment mode.
- **15-Digit Moroccan ICE Validation** (`acc-ice-validation-rule`): Validating company and third-party ICE format and uniqueness.
- **Bilan & CPC (Compte de Produits et Charges) Statements** (`acc-cpc-bilan-generation`): Aggregating account balances into official Moroccan financial statements.
- **Livre-Journal, Grand Livre & Balance Générale** (`acc-grand-livre-balance`): Generating chronological journals, general ledgers, and 6-column trial balances.
- **TVA Declaration (Régime Encaissement vs Débit)** (`acc-tva-declaration-encaissement`): Tracking collected vs deductible TVA according to the chosen fiscal regime.
- **Droit de Timbre (0.25%) on Cash Payments** (`acc-stamp-duty-timbre`): Calculating stamp duty automatically for cash invoices per Moroccan tax code.
- **Retenue à la Source (RAS) Management** (`acc-withholding-tax-ras`): Handling withholding tax calculations on applicable service invoices.
- **Clôture d'Exercice & Carry-Forward (À-Nouveaux)** (`acc-fiscal-year-closure`): Locking closed fiscal periods and generating opening balances for Class 1-5.
- **Immutability of Validated Journal Entries** (`acc-immutable-posted-entries`): Preventing modification of validated entries; requiring reversal entries (contre-passation).
- **Comptabilité Auxiliaire Clients (3421) & Fournisseurs (4411)** (`acc-auxiliary-third-party`): Reconciling individual customer and supplier sub-ledgers with collective accounts.
- **Rapprochement Bancaire (5141) & Caisse (5161)** (`acc-bank-reconciliation`): Matching bank statement lines against treasury ledger entries.
- **Immobilisations (Classe 2) & Amortization Schedules** (`acc-fixed-assets-amortization`): Computing linear and declining depreciation schedules.
- **Inventory Valuation via CMUP & FIFO (Classe 3)** (`acc-stock-valuation-cmup`): Calculating weighted average cost (Coût Moyen Unitaire Pondéré) on stock receipts.
- **Facture d'Avoir (Credit Note) Accounting Flow** (`acc-credit-note-avoir`): Reversing revenue, TVA, and inventory movements accurately on returns.
- **Multi-Company Holding Consolidation** (`acc-multi-company-holding`): Separating legal company ledgers while enabling holding-level KPI consolidation.
- **Loi 69-21 Payment Delay Tracking** (`acc-payment-terms-delai-paiement`): Monitoring invoice due dates and overdue penalties for DGI reporting.
- **DGI Simpl-TVA & Simpl-IS EDI Export Readiness** (`acc-dgi-xml-edi-export`): Structuring fiscal data for electronic tax declaration exports.
