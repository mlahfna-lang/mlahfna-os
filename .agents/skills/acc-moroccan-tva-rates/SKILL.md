---
name: acc-moroccan-tva-rates
description: >-
  Moroccan TVA Rate Calculation (7%, 10%, 14%, 20%) (Moroccan Accounting & Fiscal Compliance (CGNC, TVA, DGI E-Invoicing)). Use this skill when computing HT, TVA, and TTC amounts accurately with CGNC accounts 3455 and 4455.
---

# Moroccan TVA Rate Calculation (7%, 10%, 14%, 20%)

- **Domain**: Moroccan Accounting & Fiscal Compliance (CGNC, TVA, DGI E-Invoicing)
- **Standard**: Code Général de la Normalisation Comptable (CGNC), Moroccan TVA (0%, 7%, 10%, 14%, 20%), ICE/IF/RC, DGI Compliance

## 1. When to Use It
- Activate this skill whenever computing HT, TVA, and TTC amounts accurately with CGNC accounts 3455 and 4455.
- Apply during architecture design, implementation, code review, and automated security auditing in **Mlahfna OS**.

## 2. Best Practices & Implementation Standards
1. **Strict Type Safety**: Never use `any`. All inputs, outputs, and domain models must use strict TypeScript types and Zod schemas.
2. **Security & Tenant Isolation**: Enforce OWASP controls, RBAC permission checks, and `companyId` multi-tenant scoping on all operations.
3. **Domain Excellence (moroccan-accounting)**:
   - Computing HT, TVA, and TTC amounts accurately with CGNC accounts 3455 and 4455.
   - Follow Code Général de la Normalisation Comptable (CGNC), Moroccan TVA (0%, 7%, 10%, 14%, 20%), ICE/IF/RC, DGI Compliance.
4. **Verification Checklist**:
   - Validate with `npx tsc --noEmit` and `npm run lint`.
   - Ensure structured error handling (`{ success: false, error: "message" }`) and zero raw database/stack trace leaks.
