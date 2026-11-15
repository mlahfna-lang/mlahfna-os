---
name: qa-zod-boundary-testing
description: >-
  Zod Schema Boundary & Fuzz Testing (Testing & Quality Assurance (Vitest, Playwright, E2E, Unit Tests)). Use this skill when testing edge cases: empty strings, negative numbers, SQL/XSS strings, oversized payloads.
---

# Zod Schema Boundary & Fuzz Testing

- **Domain**: Testing & Quality Assurance (Vitest, Playwright, E2E, Unit Tests)
- **Standard**: Vitest Unit/Integration Testing, Playwright E2E, TypeScript noEmit, ESLint Zero-Warning Gate

## 1. When to Use It
- Activate this skill whenever testing edge cases: empty strings, negative numbers, SQL/XSS strings, oversized payloads.
- Apply during architecture design, implementation, code review, and automated security auditing in **Mlahfna OS**.

## 2. Best Practices & Implementation Standards
1. **Strict Type Safety**: Never use `any`. All inputs, outputs, and domain models must use strict TypeScript types and Zod schemas.
2. **Security & Tenant Isolation**: Enforce OWASP controls, RBAC permission checks, and `companyId` multi-tenant scoping on all operations.
3. **Domain Excellence (testing-qa)**:
   - Testing edge cases: empty strings, negative numbers, SQL/XSS strings, oversized payloads.
   - Follow Vitest Unit/Integration Testing, Playwright E2E, TypeScript noEmit, ESLint Zero-Warning Gate.
4. **Verification Checklist**:
   - Validate with `npx tsc --noEmit` and `npm run lint`.
   - Ensure structured error handling (`{ success: false, error: "message" }`) and zero raw database/stack trace leaks.
