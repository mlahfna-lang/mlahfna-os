# Database & Prisma Engineering (Prisma 7, PostgreSQL, Indexing, Migrations) — Domain Rules

**Standard**: Prisma 7 Client with @prisma/adapter-pg, Zero Raw SQL, Explicit Select/Include, Cursor Pagination, Versioned Migrations

## Mandatory Domain Directives
- **Prisma 7 Driver Adapter Singleton** (`db-prisma-client-singleton`): Configuring PrismaPg adapter singleton without connection leaks in dev/prod.
- **Strict Zero Raw SQL Policy** (`db-zero-raw-sql-policy`): Expressing all queries, aggregations, and filters strictly via typed Prisma Client.
- **Explicit Select & Include Query Optimization** (`db-explicit-select-projection`): Eliminating implicit SELECT * by specifying exact required fields.
- **High-Performance Cursor Pagination** (`db-cursor-pagination-engine`): Using cursor + take + skip:1 indexed traversal instead of offset skip.
- **Prisma Migrate Dev & Deploy Workflow** (`db-migration-lifecycle`): Managing schema evolution exclusively through versioned SQL migrations.
- **Composite B-Tree Index Design** (`db-composite-btree-indexing`): Ordering composite index columns by equality predicates then sort columns.
- **Prisma Interactive Transactions ($transaction)** (`db-interactive-transactions`): Enforcing ACID guarantees across multi-table inventory and ledger writes.
- **Tenant-Isolated Schema & Query Design** (`db-multi-tenant-scoping`): Indexing and filtering every business table by companyId.
- **Non-Destructive Archival (isActive / archivedAt)** (`db-soft-delete-archival`): Preserving historical financial and inventory integrity instead of hard deleting.
- **Strict Referential Integrity Actions** (`db-foreign-key-referential`): Choosing Restrict vs Cascade vs SetNull intentionally on every relation.
- **N+1 Query Elimination** (`db-n-plus-one-prevention`): Combining relation loads with nested select/include and dataloader batching.
- **PostgreSQL Decimal/Numeric Precision for Money** (`db-decimal-precision-schema`): Modeling monetary amounts with exact precision and scale.
- **Safe Prisma Enum Design & Evolution** (`db-enum-evolution-strategy`): Managing status and classification enums across migrations.
- **Time-Series AuditLog Indexing** (`db-audit-log-indexing`): Indexing [companyId, createdAt] and [entity, entityId] for fast compliance queries.
- **Compound Unique Constraints (@@unique)** (`db-unique-compound-constraints`): Enforcing business uniqueness such as [sku, companyId] or [code, companyId].
- **Idempotent Database Seeding** (`db-seed-idempotent-upsert`): Using prisma.model.upsert in seed scripts so re-runs never duplicate data.
- **PostgreSQL Connection Pool Sizing** (`db-connection-pool-tuning`): Tuning pg pool limits and timeouts for Next.js serverless and container runtimes.
- **Prisma.ModelGetPayload Type Derivation** (`db-payload-type-inference`): Deriving strict TypeScript types directly from select/include validator objects.
- **Immutable Stock Movement Ledger Schema** (`db-inventory-stock-ledger`): Tracking every stock in/out adjustment as an immutable ledger entry.
- **Self-Referencing Hierarchical Models** (`db-hierarchical-tree-models`): Modeling parent/child categories and CGNC account trees cleanly.
- **Typed JSON Metadata Columns** (`db-jsonb-structured-metadata`): Validating JSON columns with Zod before reading or writing.
- **Statement Timeout & Long-Query Protection** (`db-query-timeout-guards`): Preventing runaway queries from exhausting database resources.
- **Read/Write Query Splitting Readiness** (`db-read-replica-routing`): Structuring queries so analytics reads can scale independently.
- **PostgreSQL Backup & PITR Verification** (`db-backup-pitr-verification`): Testing automated logical dumps and point-in-time recovery.
- **Deterministic Lock Ordering in Transactions** (`db-deadlock-prevention`): Updating rows in consistent primary-key order to prevent deadlocks.
- **High-Throughput createMany & Upsert Patterns** (`db-bulk-create-many`): Inserting batch records efficiently while maintaining constraints.
- **Prisma Aggregate & GroupBy Analytics** (`db-aggregate-group-by`): Computing KPI totals, counts, and averages directly in PostgreSQL.
- **Consistent PascalCase Model & camelCase Field Naming** (`db-schema-naming-conventions`): Maintaining clean, standardized Prisma schema conventions.
- **High-Volume Log Retention Strategy** (`db-data-retention-partitioning`): Managing growth of audit and IoT telemetry tables.
- **Expand-and-Contract Zero-Downtime Migrations** (`db-zero-downtime-migrations`): Performing backward-compatible schema changes without downtime.
