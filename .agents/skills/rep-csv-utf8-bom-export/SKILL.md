---
name: rep-csv-utf8-bom-export
description: >-
  UTF-8 with BOM CSV Export for Arabic Compatibility (Enterprise Reporting & BI (PDF Generation, Excel, Audit Logs)). Use this skill when prepending UTF-8 BOM so Microsoft Excel opens Arabic text without mojibake.
---

# UTF-8 with BOM CSV Export for Arabic Compatibility

- **Domain**: Enterprise Reporting & BI (PDF Generation, Excel, Audit Logs)
- **Standard**: Bilingual PDF Generation, Streaming Excel (.xlsx) Exports, Immutable Audit Logs, Executive KPI Dashboards

## 1. When to Use It
- Activate this skill whenever prepending UTF-8 BOM so Microsoft Excel opens Arabic text without mojibake.
- Apply during architecture design, implementation, code review, and automated security auditing in **Mlahfna OS**.

## 2. Best Practices & Implementation Standards
1. **Strict Type Safety**: Never use `any`. All inputs, outputs, and domain models must use strict TypeScript types and Zod schemas.
2. **Security & Tenant Isolation**: Enforce OWASP controls, RBAC permission checks, and `companyId` multi-tenant scoping on all operations.
3. **Domain Excellence (reporting)**:
   - Prepending UTF-8 BOM so Microsoft Excel opens Arabic text without mojibake.
   - Follow Bilingual PDF Generation, Streaming Excel (.xlsx) Exports, Immutable Audit Logs, Executive KPI Dashboards.
4. **Verification Checklist**:
   - Validate with `npx tsc --noEmit` and `npm run lint`.
   - Ensure structured error handling (`{ success: false, error: "message" }`) and zero raw database/stack trace leaks.
