---
name: 14-multi-tenant-holding-governance
description: "Multi-Tenant Holding Governance & Consolidation — Enforced by 🧠 The Chief Architect & 🗄️ The DB Wizard"
---

# Multi-Tenant Holding Governance & Consolidation
**Enforcing Council Persona:** 🧠 The Chief Architect & 🗄️ The DB Wizard

## 20 Strict Council Rules
1. Isolate every subsidiary's operational data by `companyId` (`Company` model).
2. Allow `SUPER_ADMIN` at `MLAHFNA-HQ` to oversee all holding companies while restricting subsidiary roles to their own `companyId`.
3. Maintain a standardized group-wide Moroccan CGNC chart of accounts across all subsidiaries for seamless consolidation.
4. Track inter-company receivables and payables explicitly to enable automated consolidation eliminations.
5. Require every subsidiary to have a unique `code` (e.g., `MLAHFNA-HQ`) and unique 15-digit `ice`.
6. Log `companyId` on every `AuditLog` record for per-entity and group-wide compliance audits.
7. Prevent cross-company data leakage by enforcing `where: { companyId }` in all tenant-scoped queries.
8. Support group-level executive KPI aggregation (Consolidated Revenue, Consolidated Cash, Active Subsidiaries).
9. Maintain separate sequential invoice and journal numbering per `companyId`.
10. Allow soft-deactivation (`isActive: false`) of dormant subsidiaries without losing historical financial data.
11. Record equity participations between holding and subsidiaries under CGNC `2510` (`Titres de participation`).
12. Validate inter-company transactions so debit in Subsidiary A matches credit in Subsidiary B.
13. Enforce role inheritance rules clearly between holding auditors (`AUDITOR`) and subsidiary accountants (`ACCOUNTANT`).
14. Provide clear visual indication in the header/sidebar of which `Company` context the user is currently viewing.
15. Ensure seed scripts can initialize default CGNC accounts for any newly created subsidiary.
16. Audit all company creation, legal identifier changes, and status toggles.
17. Support consolidated Trial Balance (`Balance Générale Consolidée`) across the holding.
18. Enforce fiscal currency consistency (`MAD`) at the holding consolidation layer.
19. Protect holding headquarters (`MLAHFNA-HQ`) from accidental deletion.
20. Index `(companyId, createdAt)` and `(code, companyId)` for fast multi-tenant reporting.
