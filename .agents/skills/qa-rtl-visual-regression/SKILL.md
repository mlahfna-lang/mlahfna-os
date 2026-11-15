---
name: qa-rtl-visual-regression
description: >-
  RTL & LTR Layout Visual Verification (Testing & Quality Assurance (Vitest, Playwright, E2E, Unit Tests)). Use this skill when asserting proper alignment, overflow behavior, and sidebar direction in Arabic and French.
---

# RTL & LTR Layout Visual Verification

- **Domain**: Testing & Quality Assurance (Vitest, Playwright, E2E, Unit Tests)
- **Standard**: Vitest Unit/Integration Testing, Playwright E2E, TypeScript noEmit, ESLint Zero-Warning Gate

## 1. When to Use It
- Activate this skill whenever asserting proper alignment, overflow behavior, and sidebar direction in Arabic and French.
- Apply during architecture design, implementation, code review, and automated security auditing in **Mlahfna OS**.

## 2. Best Practices & Implementation Standards
1. **Strict Type Safety**: Never use `any`. All inputs, outputs, and domain models must use strict TypeScript types and Zod schemas.
2. **Security & Tenant Isolation**: Enforce OWASP controls, RBAC permission checks, and `companyId` multi-tenant scoping on all operations.
3. **Domain Excellence (testing-qa)**:
   - Asserting proper alignment, overflow behavior, and sidebar direction in Arabic and French.
   - Follow Vitest Unit/Integration Testing, Playwright E2E, TypeScript noEmit, ESLint Zero-Warning Gate.
4. **Verification Checklist**:
   - Validate with `npx tsc --noEmit` and `npm run lint`.
   - Ensure structured error handling (`{ success: false, error: "message" }`) and zero raw database/stack trace leaks.
