---
name: acc-dgi-xml-edi-export
description: >-
  DGI Simpl-TVA & Simpl-IS EDI Export Readiness (Moroccan Accounting & Fiscal Compliance (CGNC, TVA, DGI E-Invoicing)). Use this skill when structuring fiscal data for electronic tax declaration exports.
---

# DGI Simpl-TVA & Simpl-IS EDI Export Readiness

- **Domain**: Moroccan Accounting & Fiscal Compliance (CGNC, TVA, DGI E-Invoicing)
- **Standard**: Code Général de la Normalisation Comptable (CGNC), Moroccan TVA (0%, 7%, 10%, 14%, 20%), ICE/IF/RC, DGI Compliance

## 1. When to Use It
- Activate this skill whenever structuring fiscal data for electronic tax declaration exports.
- Apply during architecture design, implementation, code review, and automated security auditing in **Mlahfna OS**.

## 2. Best Practices & Implementation Standards
1. **Strict Type Safety**: Never use `any`. All inputs, outputs, and domain models must use strict TypeScript types and Zod schemas.
2. **Security & Tenant Isolation**: Enforce OWASP controls, RBAC permission checks, and `companyId` multi-tenant scoping on all operations.
3. **Domain Excellence (moroccan-accounting)**:
   - Structuring fiscal data for electronic tax declaration exports.
   - Follow Code Général de la Normalisation Comptable (CGNC), Moroccan TVA (0%, 7%, 10%, 14%, 20%), ICE/IF/RC, DGI Compliance.
4. **Verification Checklist**:
   - Validate with `npx tsc --noEmit` and `npm run lint`.
   - Ensure structured error handling (`{ success: false, error: "message" }`) and zero raw database/stack trace leaks.
