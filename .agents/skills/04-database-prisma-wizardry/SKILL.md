---
name: 04-database-prisma-wizardry
description: "Database Architecture & Prisma Optimization — Enforced by 🗄️ The DB Wizard"
---

# Database Architecture & Prisma Optimization
**Enforcing Council Persona:** 🗄️ The DB Wizard

## 20 Strict Council Rules
1. Use a singleton `PrismaClient` instance with `@prisma/adapter-pg` in development to prevent connection pool exhaustion.
2. Wrap multi-step writes (e.g., login update + audit log, journal entry header + lines) in `prisma.$transaction()`.
3. Index all foreign keys (`companyId`, `roleId`, `userId`) and frequent lookup columns (`code`, `email`, `createdAt`).
4. Eliminate N+1 queries by using explicit `include` or `select` joins in a single round-trip.
5. Use `select` to fetch only required columns on high-volume tables instead of loading entire rows.
6. Enforce composite uniqueness (`@@unique([code, companyId])`) for multi-tenant chart of accounts.
7. Use `onDelete: Restrict` on critical relations (`User.role`) to prevent accidental orphan records.
8. Use `onDelete: SetNull` on `AuditLog` user/company relations so audit history survives entity removal.
9. Make all seed scripts 100% idempotent using `upsert` keyed on unique identifiers.
10. Never use `$queryRawUnsafe` or string interpolation in SQL queries; use parameterized `$queryRaw` only if needed.
11. Track `createdAt` (`@default(now())`) and `updatedAt` (`@updatedAt`) on all mutable domain models.
12. Use enum types (`AccountType`, `BalanceSide`) at the PostgreSQL schema level for strict data integrity.
13. Store structured metadata in `Json` (`jsonb`) columns for flexible audit trails.
14. Validate database connection health before running migrations or seed pipelines.
15. Keep migrations atomic, descriptive, and committed under `prisma/migrations/`.
16. Avoid unbounded `.findMany()` calls; always specify `take` and `orderBy`.
17. Use database-level aggregation (`_count`, `_sum`, `groupBy`) instead of aggregating in Node.js memory.
18. Maintain hierarchical references (`parentCode`, `level`, `classNumber`) on `Account` for fast rollups.
19. Separate summary accounts (`isSummary: true`) from postable leaf accounts (`isSummary: false`).
20. Ensure all connection strings use explicit schema parameters (`?schema=public`).
