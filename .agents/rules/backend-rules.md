# Backend Engineering (Server Actions, API Design, Node.js, Redis) — Domain Rules

**Standard**: Next.js Server Actions, Zod Validation, Structured Result Envelope, Redis Caching, Idempotency

## Mandatory Domain Directives
- **Typed Server Actions Mutation Pattern** (`be-server-actions-mutation`): Implementing POST/PUT/DELETE mutations exclusively through validated Server Actions.
- **Strict Zod Input Validation Contracts** (`be-zod-schema-validation`): Validating every external payload with Zod safeParse before business logic.
- **Structured Result Envelope ({ success, data, error })** (`be-result-envelope-pattern`): Returning predictable discriminated unions instead of throwing raw exceptions to clients.
- **Idempotency Keys for Financial Mutations** (`be-idempotent-mutations`): Preventing duplicate invoice creation or double payment execution.
- **Redis Cache-Aside & Tag Invalidation** (`be-redis-cache-aside`): Caching high-read ERP catalogs and invalidating deterministically on mutation.
- **Signed Webhook Route Handlers** (`be-webhook-route-handlers`): Verifying HMAC signatures on external webhooks (Meta, Payment, Delivery).
- **Distributed Sliding-Window Rate Limiting** (`be-rate-limiter-redis`): Protecting login and mutation endpoints against brute-force and abuse.
- **Company-Scoped Multi-Tenant Context** (`be-multi-tenant-isolation`): Enforcing companyId isolation in every query and mutation.
- **Asynchronous Job Queues & Workers** (`be-background-job-queues`): Offloading heavy PDF generation, WhatsApp dispatches, and bulk imports.
- **Next.js revalidatePath & revalidateTag Strategy** (`be-cache-revalidation`): Keeping Server Component caches fresh after mutations.
- **Server Action Session & Permission Guard** (`be-session-context-guard`): Verifying authenticated user session and RBAC permissions before executing actions.
- **Streaming CSV/Excel Bulk Ingestion** (`be-bulk-import-streaming`): Processing large inventory imports in memory-bounded batches.
- **Redis Distributed Locks (Redlock)** (`be-distributed-locks`): Preventing race conditions during concurrent stock deductions.
- **Automatic Mutation Audit Trail Recording** (`be-audit-trail-interceptor`): Recording actor, IP, entityId, and before/after diffs in AuditLog.
- **Cursor Pagination Service Contract** (`be-pagination-cursor-api`): Standardizing { items, nextCursor } responses across all backend services.
- **Node.js Graceful Shutdown & Pool Cleanup** (`be-graceful-shutdown`): Draining active database and Redis connections cleanly on SIGTERM.
- **Boot-Time Environment Variable Validation** (`be-env-config-validation`): Validating required secrets and URLs with Zod at server startup.
- **Exact Decimal Financial Arithmetic** (`be-decimal-money-math`): Avoiding IEEE-754 floating-point errors in prices, TVA, and ledger balances.
- **Output DTO Projection & Sanitization** (`be-dto-sanitization`): Stripping passwordHash and internal metadata before returning data.
- **Transactional Outbox Event Publishing** (`be-transactional-outbox`): Guaranteeing reliable domain event emission alongside Prisma transactions.
- **Presigned Object Storage Uploads (S3/MinIO)** (`be-file-storage-presigned`): Generating short-lived signed upload URLs for attachments and receipts.
- **Liveness & Readiness Probe Endpoints** (`be-healthcheck-probes`): Checking PostgreSQL and Redis connectivity for container orchestrators.
- **Optimistic Concurrency Control (Version Field)** (`be-concurrency-optimistic-lock`): Preventing lost updates when two operators edit the same record.
- **Chunked Batch Processing** (`be-batch-mutation-chunking`): Splitting large batch updates into safe transactional chunks.
- **Clean Domain Service Layer Architecture** (`be-service-layer-modular`): Separating domain business logic from Next.js transport wrappers.
- **Exponential Backoff & Dead-Letter Handling** (`be-webhook-retry-backoff`): Retrying failed outbound integrations safely with jitter.
- **UTC Storage & Africa/Casablanca Timezone Handling** (`be-timezone-utc-morocco`): Storing timestamps in UTC and formatting accurately for Moroccan business hours.
- **Gapless Sequential Document Numbering** (`be-document-sequence-generator`): Generating atomic sequential numbers for invoices and purchase orders.
- **Arabic & French Text Search Normalization** (`be-search-normalization`): Normalizing diacritics, hamza variants, and casing for fast search.
- **Webhook & External API Versioning** (`be-api-deprecation-versioning`): Maintaining backward-compatible contracts for external integrations.
