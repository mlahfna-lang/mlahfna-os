---
name: rep-custom-filter-presets
description: >-
  Saved Report Filter Presets (Enterprise Reporting & BI (PDF Generation, Excel, Audit Logs)). Use this skill when allowing users to bookmark common report filter combinations.
---

# Saved Report Filter Presets

- **Domain**: Enterprise Reporting & BI (PDF Generation, Excel, Audit Logs)
- **Standard**: Bilingual PDF Generation, Streaming Excel (.xlsx) Exports, Immutable Audit Logs, Executive KPI Dashboards

## 1. When to Use It
- Activate this skill whenever allowing users to bookmark common report filter combinations.
- Apply during architecture design, implementation, code review, and automated security auditing in **Mlahfna OS**.

## 2. Best Practices & Implementation Standards
1. **Strict Type Safety**: Never use `any`. All inputs, outputs, and domain models must use strict TypeScript types and Zod schemas.
2. **Security & Tenant Isolation**: Enforce OWASP controls, RBAC permission checks, and `companyId` multi-tenant scoping on all operations.
3. **Domain Excellence (reporting)**:
   - Allowing users to bookmark common report filter combinations.
   - Follow Bilingual PDF Generation, Streaming Excel (.xlsx) Exports, Immutable Audit Logs, Executive KPI Dashboards.
4. **Verification Checklist**:
   - Validate with `npx tsc --noEmit` and `npm run lint`.
   - Ensure structured error handling (`{ success: false, error: "message" }`) and zero raw database/stack trace leaks.
