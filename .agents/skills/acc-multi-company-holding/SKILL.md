---
name: acc-multi-company-holding
description: >-
  Multi-Company Holding Consolidation (Moroccan Accounting & Fiscal Compliance (CGNC, TVA, DGI E-Invoicing)). Use this skill when separating legal company ledgers while enabling holding-level KPI consolidation.
---

# Multi-Company Holding Consolidation

- **Domain**: Moroccan Accounting & Fiscal Compliance (CGNC, TVA, DGI E-Invoicing)
- **Standard**: Code Général de la Normalisation Comptable (CGNC), Moroccan TVA (0%, 7%, 10%, 14%, 20%), ICE/IF/RC, DGI Compliance

## 1. When to Use It
- Activate this skill whenever separating legal company ledgers while enabling holding-level KPI consolidation.
- Apply during architecture design, implementation, code review, and automated security auditing in **Mlahfna OS**.

## 2. Best Practices & Implementation Standards
1. **Strict Type Safety**: Never use `any`. All inputs, outputs, and domain models must use strict TypeScript types and Zod schemas.
2. **Security & Tenant Isolation**: Enforce OWASP controls, RBAC permission checks, and `companyId` multi-tenant scoping on all operations.
3. **Domain Excellence (moroccan-accounting)**:
   - Separating legal company ledgers while enabling holding-level KPI consolidation.
   - Follow Code Général de la Normalisation Comptable (CGNC), Moroccan TVA (0%, 7%, 10%, 14%, 20%), ICE/IF/RC, DGI Compliance.
4. **Verification Checklist**:
   - Validate with `npx tsc --noEmit` and `npm run lint`.
   - Ensure structured error handling (`{ success: false, error: "message" }`) and zero raw database/stack trace leaks.
