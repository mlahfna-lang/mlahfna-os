---
name: db-n-plus-one-prevention
description: >-
  N+1 Query Elimination (Database & Prisma Engineering (Prisma 7, PostgreSQL, Indexing, Migrations)). Use this skill when combining relation loads with nested select/include and dataloader batching.
---

# N+1 Query Elimination

- **Domain**: Database & Prisma Engineering (Prisma 7, PostgreSQL, Indexing, Migrations)
- **Standard**: Prisma 7 Client with @prisma/adapter-pg, Zero Raw SQL, Explicit Select/Include, Cursor Pagination, Versioned Migrations

## 1. When to Use It
- Activate this skill whenever combining relation loads with nested select/include and dataloader batching.
- Apply during architecture design, implementation, code review, and automated security auditing in **Mlahfna OS**.

## 2. Best Practices & Implementation Standards
1. **Strict Type Safety**: Never use `any`. All inputs, outputs, and domain models must use strict TypeScript types and Zod schemas.
2. **Security & Tenant Isolation**: Enforce OWASP controls, RBAC permission checks, and `companyId` multi-tenant scoping on all operations.
3. **Domain Excellence (database)**:
   - Combining relation loads with nested select/include and dataloader batching.
   - Follow Prisma 7 Client with @prisma/adapter-pg, Zero Raw SQL, Explicit Select/Include, Cursor Pagination, Versioned Migrations.
4. **Verification Checklist**:
   - Validate with `npx tsc --noEmit` and `npm run lint`.
   - Ensure structured error handling (`{ success: false, error: "message" }`) and zero raw database/stack trace leaks.
