---
name: rep-amount-in-words-french-ar
description: >-
  Amount in Words Converter (Arrêté la présente facture à...) (Enterprise Reporting & BI (PDF Generation, Excel, Audit Logs)). Use this skill when converting numeric MAD totals into official French and Arabic text on invoices.
---

# Amount in Words Converter (Arrêté la présente facture à...)

- **Domain**: Enterprise Reporting & BI (PDF Generation, Excel, Audit Logs)
- **Standard**: Bilingual PDF Generation, Streaming Excel (.xlsx) Exports, Immutable Audit Logs, Executive KPI Dashboards

## 1. When to Use It
- Activate this skill whenever converting numeric MAD totals into official French and Arabic text on invoices.
- Apply during architecture design, implementation, code review, and automated security auditing in **Mlahfna OS**.

## 2. Best Practices & Implementation Standards
1. **Strict Type Safety**: Never use `any`. All inputs, outputs, and domain models must use strict TypeScript types and Zod schemas.
2. **Security & Tenant Isolation**: Enforce OWASP controls, RBAC permission checks, and `companyId` multi-tenant scoping on all operations.
3. **Domain Excellence (reporting)**:
   - Converting numeric MAD totals into official French and Arabic text on invoices.
   - Follow Bilingual PDF Generation, Streaming Excel (.xlsx) Exports, Immutable Audit Logs, Executive KPI Dashboards.
4. **Verification Checklist**:
   - Validate with `npx tsc --noEmit` and `npm run lint`.
   - Ensure structured error handling (`{ success: false, error: "message" }`) and zero raw database/stack trace leaks.
