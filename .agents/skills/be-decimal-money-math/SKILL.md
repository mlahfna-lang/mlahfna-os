---
name: be-decimal-money-math
description: >-
  Exact Decimal Financial Arithmetic (Backend Engineering (Server Actions, API Design, Node.js, Redis)). Use this skill when avoiding IEEE-754 floating-point errors in prices, TVA, and ledger balances.
---

# Exact Decimal Financial Arithmetic

- **Domain**: Backend Engineering (Server Actions, API Design, Node.js, Redis)
- **Standard**: Next.js Server Actions, Zod Validation, Structured Result Envelope, Redis Caching, Idempotency

## 1. When to Use It
- Activate this skill whenever avoiding IEEE-754 floating-point errors in prices, TVA, and ledger balances.
- Apply during architecture design, implementation, code review, and automated security auditing in **Mlahfna OS**.

## 2. Best Practices & Implementation Standards
1. **Strict Type Safety**: Never use `any`. All inputs, outputs, and domain models must use strict TypeScript types and Zod schemas.
2. **Security & Tenant Isolation**: Enforce OWASP controls, RBAC permission checks, and `companyId` multi-tenant scoping on all operations.
3. **Domain Excellence (backend)**:
   - Avoiding IEEE-754 floating-point errors in prices, TVA, and ledger balances.
   - Follow Next.js Server Actions, Zod Validation, Structured Result Envelope, Redis Caching, Idempotency.
4. **Verification Checklist**:
   - Validate with `npx tsc --noEmit` and `npm run lint`.
   - Ensure structured error handling (`{ success: false, error: "message" }`) and zero raw database/stack trace leaks.
