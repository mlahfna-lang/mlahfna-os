---
name: rep-pdf-invoice-generator
description: >-
  DGI-Compliant Bilingual PDF Invoice Generator (Enterprise Reporting & BI (PDF Generation, Excel, Audit Logs)). Use this skill when generating crisp A4 PDFs with company header, ICE/IF/RC, TVA table, and total in words.
---

# DGI-Compliant Bilingual PDF Invoice Generator

- **Domain**: Enterprise Reporting & BI (PDF Generation, Excel, Audit Logs)
- **Standard**: Bilingual PDF Generation, Streaming Excel (.xlsx) Exports, Immutable Audit Logs, Executive KPI Dashboards

## 1. When to Use It
- Activate this skill whenever generating crisp A4 PDFs with company header, ICE/IF/RC, TVA table, and total in words.
- Apply during architecture design, implementation, code review, and automated security auditing in **Mlahfna OS**.

## 2. Best Practices & Implementation Standards
1. **Strict Type Safety**: Never use `any`. All inputs, outputs, and domain models must use strict TypeScript types and Zod schemas.
2. **Security & Tenant Isolation**: Enforce OWASP controls, RBAC permission checks, and `companyId` multi-tenant scoping on all operations.
3. **Domain Excellence (reporting)**:
   - Generating crisp A4 PDFs with company header, ICE/IF/RC, TVA table, and total in words.
   - Follow Bilingual PDF Generation, Streaming Excel (.xlsx) Exports, Immutable Audit Logs, Executive KPI Dashboards.
4. **Verification Checklist**:
   - Validate with `npx tsc --noEmit` and `npm run lint`.
   - Ensure structured error handling (`{ success: false, error: "message" }`) and zero raw database/stack trace leaks.
