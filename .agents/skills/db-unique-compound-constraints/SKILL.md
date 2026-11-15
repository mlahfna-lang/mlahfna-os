---
name: db-unique-compound-constraints
description: >-
  Compound Unique Constraints (@@unique) (Database & Prisma Engineering (Prisma 7, PostgreSQL, Indexing, Migrations)). Use this skill when enforcing business uniqueness such as [sku, companyId] or [code, companyId].
---

# Compound Unique Constraints (@@unique)

- **Domain**: Database & Prisma Engineering (Prisma 7, PostgreSQL, Indexing, Migrations)
- **Standard**: Prisma 7 Client with @prisma/adapter-pg, Zero Raw SQL, Explicit Select/Include, Cursor Pagination, Versioned Migrations

## 1. When to Use It
- Activate this skill whenever enforcing business uniqueness such as [sku, companyId] or [code, companyId].
- Apply during architecture design, implementation, code review, and automated security auditing in **Mlahfna OS**.

## 2. Best Practices & Implementation Standards
1. **Strict Type Safety**: Never use `any`. All inputs, outputs, and domain models must use strict TypeScript types and Zod schemas.
2. **Security & Tenant Isolation**: Enforce OWASP controls, RBAC permission checks, and `companyId` multi-tenant scoping on all operations.
3. **Domain Excellence (database)**:
   - Enforcing business uniqueness such as [sku, companyId] or [code, companyId].
   - Follow Prisma 7 Client with @prisma/adapter-pg, Zero Raw SQL, Explicit Select/Include, Cursor Pagination, Versioned Migrations.
4. **Verification Checklist**:
   - Validate with `npx tsc --noEmit` and `npm run lint`.
   - Ensure structured error handling (`{ success: false, error: "message" }`) and zero raw database/stack trace leaks.
