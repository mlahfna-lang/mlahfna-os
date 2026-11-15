import fs from "node:fs";
import path from "node:path";

const ROOT = "/home/mlahfna/mlahfna-os";
const SKILLS_DIR = path.join(ROOT, ".agents", "skills");
const RULES_DIR = path.join(ROOT, ".agents", "rules");

const DOMAINS = [
  {
    id: "frontend",
    title: "Frontend Engineering (Next.js, React, Tailwind, RTL, A11y)",
    standard: "Next.js App Router, React 19 RSC, Tailwind CSS v4, WAI-ARIA 1.2, Arabic/French Bidirectional RTL-first Architecture",
    skills: [
      ["fe-rsc-architecture", "React Server Components Architecture", "Designing default Server Component trees and minimizing client bundles."],
      ["fe-client-leaf-isolation", "Client Leaf Component Isolation", "Pushing 'use client' boundaries down to interactive leaf nodes."],
      ["fe-app-router-layouts", "Nested App Router Layouts & Templates", "Building persistent shells, route groups, and parallel layout slots."],
      ["fe-rtl-bidirectional-ui", "RTL & Bidirectional UI (Arabic/French)", "Supporting dir='rtl' and dir='ltr' seamlessly using logical CSS properties (ms-*, me-*, ps-*, pe-*, start-*, end-*)."],
      ["fe-shadcn-theming", "shadcn/ui Component System & Tokens", "Building accessible, composable UI primitives with semantic design tokens."],
      ["fe-tailwind-v4-tokens", "Tailwind CSS v4 Theme & Utility System", "Structuring @theme inline CSS variables, dark mode tokens, and responsive grids."],
      ["fe-tanstack-table-grid", "TanStack Table Enterprise Data Grids", "Implementing server-sorted, filtered, cursor-paginated data tables."],
      ["fe-server-action-forms", "Progressive Server Action Forms", "Binding forms to Server Actions with useActionState, useTransition, and Zod."],
      ["fe-optimistic-mutations", "Optimistic UI Updates with useOptimistic", "Providing instant visual feedback during asynchronous Server Actions."],
      ["fe-streaming-suspense", "Streaming SSR & Suspense Boundaries", "Granular loading skeletons and Suspense boundaries for slow queries."],
      ["fe-error-boundaries", "Next.js Route Error Boundaries", "Handling unexpected rendering exceptions via error.tsx and global-error.tsx."],
      ["fe-wcag-accessibility", "WCAG 2.1 AA Accessibility & Keyboard Nav", "Ensuring full keyboard navigation, focus traps, ARIA roles, and contrast ratios."],
      ["fe-arabic-typography", "Arabic & Latin Multi-Script Typography", "Configuring high-legibility font stacks for Arabic, French, and tabular numbers."],
      ["fe-kpi-dashboard-cards", "Executive KPI Cards & Sparklines", "Rendering real-time financial and operational metrics with clear trend indicators."],
      ["fe-responsive-sidebar-nav", "Collapsible RTL/LTR Sidebar Navigation", "Building mobile drawer + desktop collapsible navigation with active route state."],
      ["fe-command-palette", "Global Command Palette (Ctrl+K)", "Implementing keyboard-driven quick navigation and ERP entity search."],
      ["fe-url-search-state", "URL SearchParams State Synchronization", "Storing table filters, sort order, and cursors in URL query parameters."],
      ["fe-modal-parallel-routes", "Intercepting & Parallel Route Modals", "Creating shareable URL-backed modals for quick entity inspection and creation."],
      ["fe-framer-motion-micro", "Accessible Micro-Interactions", "Adding subtle layout transitions while respecting prefers-reduced-motion."],
      ["fe-currency-mad-formatting", "Moroccan Dirham (MAD) & Number Formatting", "Formatting currency (DH / MAD), percentages, and dates consistently across locales."],
      ["fe-skeleton-loading-states", "Layout-Stable Skeleton Placeholders", "Preventing Cumulative Layout Shift (CLS) during data streaming."],
      ["fe-toast-notification-system", "Accessible Toast & Alert Feedback", "Announcing mutation results and errors via aria-live regions."],
      ["fe-multi-step-wizards", "Validated Multi-Step Form Wizards", "Splitting complex ERP workflows (onboarding, invoicing) into validated steps."],
      ["fe-file-upload-dropzone", "Secure File Upload Dropzone", "Validating MIME types, file sizes, and previews before upload."],
      ["fe-print-stylesheet-layout", "Print-Optimized Invoice & Receipt Views", "Styling @media print layouts for A4 invoices and 80mm thermal receipts."],
      ["fe-dark-light-mode", "Enterprise Dark & Light Theme Engine", "Persisting theme preference without hydration flash."],
      ["fe-breadcrumb-hierarchy", "Dynamic Hierarchical Breadcrumbs", "Generating contextual breadcrumb trails across deep ERP modules."],
      ["fe-virtualized-lists", "Windowed Virtualization for Large Lists", "Rendering thousands of rows smoothly with DOM virtualization."],
      ["fe-strict-prop-typing", "Zero-Any Component Prop Contracts", "Enforcing discriminated unions and strict TypeScript props on all components."],
      ["fe-image-font-optimization", "Next/Image & Next/Font Optimization", "Eliminating layout shifts and optimizing asset delivery."]
    ]
  },
  {
    id: "backend",
    title: "Backend Engineering (Server Actions, API Design, Node.js, Redis)",
    standard: "Next.js Server Actions, Zod Validation, Structured Result Envelope, Redis Caching, Idempotency",
    skills: [
      ["be-server-actions-mutation", "Typed Server Actions Mutation Pattern", "Implementing POST/PUT/DELETE mutations exclusively through validated Server Actions."],
      ["be-zod-schema-validation", "Strict Zod Input Validation Contracts", "Validating every external payload with Zod safeParse before business logic."],
      ["be-result-envelope-pattern", "Structured Result Envelope ({ success, data, error })", "Returning predictable discriminated unions instead of throwing raw exceptions to clients."],
      ["be-idempotent-mutations", "Idempotency Keys for Financial Mutations", "Preventing duplicate invoice creation or double payment execution."],
      ["be-redis-cache-aside", "Redis Cache-Aside & Tag Invalidation", "Caching high-read ERP catalogs and invalidating deterministically on mutation."],
      ["be-webhook-route-handlers", "Signed Webhook Route Handlers", "Verifying HMAC signatures on external webhooks (Meta, Payment, Delivery)."],
      ["be-rate-limiter-redis", "Distributed Sliding-Window Rate Limiting", "Protecting login and mutation endpoints against brute-force and abuse."],
      ["be-multi-tenant-isolation", "Company-Scoped Multi-Tenant Context", "Enforcing companyId isolation in every query and mutation."],
      ["be-background-job-queues", "Asynchronous Job Queues & Workers", "Offloading heavy PDF generation, WhatsApp dispatches, and bulk imports."],
      ["be-cache-revalidation", "Next.js revalidatePath & revalidateTag Strategy", "Keeping Server Component caches fresh after mutations."],
      ["be-session-context-guard", "Server Action Session & Permission Guard", "Verifying authenticated user session and RBAC permissions before executing actions."],
      ["be-bulk-import-streaming", "Streaming CSV/Excel Bulk Ingestion", "Processing large inventory imports in memory-bounded batches."],
      ["be-distributed-locks", "Redis Distributed Locks (Redlock)", "Preventing race conditions during concurrent stock deductions."],
      ["be-audit-trail-interceptor", "Automatic Mutation Audit Trail Recording", "Recording actor, IP, entityId, and before/after diffs in AuditLog."],
      ["be-pagination-cursor-api", "Cursor Pagination Service Contract", "Standardizing { items, nextCursor } responses across all backend services."],
      ["be-graceful-shutdown", "Node.js Graceful Shutdown & Pool Cleanup", "Draining active database and Redis connections cleanly on SIGTERM."],
      ["be-env-config-validation", "Boot-Time Environment Variable Validation", "Validating required secrets and URLs with Zod at server startup."],
      ["be-decimal-money-math", "Exact Decimal Financial Arithmetic", "Avoiding IEEE-754 floating-point errors in prices, TVA, and ledger balances."],
      ["be-dto-sanitization", "Output DTO Projection & Sanitization", "Stripping passwordHash and internal metadata before returning data."],
      ["be-transactional-outbox", "Transactional Outbox Event Publishing", "Guaranteeing reliable domain event emission alongside Prisma transactions."],
      ["be-file-storage-presigned", "Presigned Object Storage Uploads (S3/MinIO)", "Generating short-lived signed upload URLs for attachments and receipts."],
      ["be-healthcheck-probes", "Liveness & Readiness Probe Endpoints", "Checking PostgreSQL and Redis connectivity for container orchestrators."],
      ["be-concurrency-optimistic-lock", "Optimistic Concurrency Control (Version Field)", "Preventing lost updates when two operators edit the same record."],
      ["be-batch-mutation-chunking", "Chunked Batch Processing", "Splitting large batch updates into safe transactional chunks."],
      ["be-service-layer-modular", "Clean Domain Service Layer Architecture", "Separating domain business logic from Next.js transport wrappers."],
      ["be-webhook-retry-backoff", "Exponential Backoff & Dead-Letter Handling", "Retrying failed outbound integrations safely with jitter."],
      ["be-timezone-utc-morocco", "UTC Storage & Africa/Casablanca Timezone Handling", "Storing timestamps in UTC and formatting accurately for Moroccan business hours."],
      ["be-document-sequence-generator", "Gapless Sequential Document Numbering", "Generating atomic sequential numbers for invoices and purchase orders."],
      ["be-search-normalization", "Arabic & French Text Search Normalization", "Normalizing diacritics, hamza variants, and casing for fast search."],
      ["be-api-deprecation-versioning", "Webhook & External API Versioning", "Maintaining backward-compatible contracts for external integrations."]
    ]
  },
  {
    id: "database",
    title: "Database & Prisma Engineering (Prisma 7, PostgreSQL, Indexing, Migrations)",
    standard: "Prisma 7 Client with @prisma/adapter-pg, Zero Raw SQL, Explicit Select/Include, Cursor Pagination, Versioned Migrations",
    skills: [
      ["db-prisma-client-singleton", "Prisma 7 Driver Adapter Singleton", "Configuring PrismaPg adapter singleton without connection leaks in dev/prod."],
      ["db-zero-raw-sql-policy", "Strict Zero Raw SQL Policy", "Expressing all queries, aggregations, and filters strictly via typed Prisma Client."],
      ["db-explicit-select-projection", "Explicit Select & Include Query Optimization", "Eliminating implicit SELECT * by specifying exact required fields."],
      ["db-cursor-pagination-engine", "High-Performance Cursor Pagination", "Using cursor + take + skip:1 indexed traversal instead of offset skip."],
      ["db-migration-lifecycle", "Prisma Migrate Dev & Deploy Workflow", "Managing schema evolution exclusively through versioned SQL migrations."],
      ["db-composite-btree-indexing", "Composite B-Tree Index Design", "Ordering composite index columns by equality predicates then sort columns."],
      ["db-interactive-transactions", "Prisma Interactive Transactions ($transaction)", "Enforcing ACID guarantees across multi-table inventory and ledger writes."],
      ["db-multi-tenant-scoping", "Tenant-Isolated Schema & Query Design", "Indexing and filtering every business table by companyId."],
      ["db-soft-delete-archival", "Non-Destructive Archival (isActive / archivedAt)", "Preserving historical financial and inventory integrity instead of hard deleting."],
      ["db-foreign-key-referential", "Strict Referential Integrity Actions", "Choosing Restrict vs Cascade vs SetNull intentionally on every relation."],
      ["db-n-plus-one-prevention", "N+1 Query Elimination", "Combining relation loads with nested select/include and dataloader batching."],
      ["db-decimal-precision-schema", "PostgreSQL Decimal/Numeric Precision for Money", "Modeling monetary amounts with exact precision and scale."],
      ["db-enum-evolution-strategy", "Safe Prisma Enum Design & Evolution", "Managing status and classification enums across migrations."],
      ["db-audit-log-indexing", "Time-Series AuditLog Indexing", "Indexing [companyId, createdAt] and [entity, entityId] for fast compliance queries."],
      ["db-unique-compound-constraints", "Compound Unique Constraints (@@unique)", "Enforcing business uniqueness such as [sku, companyId] or [code, companyId]."],
      ["db-seed-idempotent-upsert", "Idempotent Database Seeding", "Using prisma.model.upsert in seed scripts so re-runs never duplicate data."],
      ["db-connection-pool-tuning", "PostgreSQL Connection Pool Sizing", "Tuning pg pool limits and timeouts for Next.js serverless and container runtimes."],
      ["db-payload-type-inference", "Prisma.ModelGetPayload Type Derivation", "Deriving strict TypeScript types directly from select/include validator objects."],
      ["db-inventory-stock-ledger", "Immutable Stock Movement Ledger Schema", "Tracking every stock in/out adjustment as an immutable ledger entry."],
      ["db-hierarchical-tree-models", "Self-Referencing Hierarchical Models", "Modeling parent/child categories and CGNC account trees cleanly."],
      ["db-jsonb-structured-metadata", "Typed JSON Metadata Columns", "Validating JSON columns with Zod before reading or writing."],
      ["db-query-timeout-guards", "Statement Timeout & Long-Query Protection", "Preventing runaway queries from exhausting database resources."],
      ["db-read-replica-routing", "Read/Write Query Splitting Readiness", "Structuring queries so analytics reads can scale independently."],
      ["db-backup-pitr-verification", "PostgreSQL Backup & PITR Verification", "Testing automated logical dumps and point-in-time recovery."],
      ["db-deadlock-prevention", "Deterministic Lock Ordering in Transactions", "Updating rows in consistent primary-key order to prevent deadlocks."],
      ["db-bulk-create-many", "High-Throughput createMany & Upsert Patterns", "Inserting batch records efficiently while maintaining constraints."],
      ["db-aggregate-group-by", "Prisma Aggregate & GroupBy Analytics", "Computing KPI totals, counts, and averages directly in PostgreSQL."],
      ["db-schema-naming-conventions", "Consistent PascalCase Model & camelCase Field Naming", "Maintaining clean, standardized Prisma schema conventions."],
      ["db-data-retention-partitioning", "High-Volume Log Retention Strategy", "Managing growth of audit and IoT telemetry tables."],
      ["db-zero-downtime-migrations", "Expand-and-Contract Zero-Downtime Migrations", "Performing backward-compatible schema changes without downtime."]
    ]
  },
  {
    id: "security",
    title: "Application Security (OWASP Top 10, XSS, CSRF, Auth, Rate Limiting, RBAC)",
    standard: "OWASP ASVS v4.0, OWASP Top 10 (2021/2025), NextAuth v5 JWT/Session Hardening, RBAC + Permission Matrix",
    skills: [
      ["sec-owasp-broken-access", "OWASP A01: Broken Access Control Prevention", "Enforcing server-side RBAC and tenant ownership checks on every action and route."],
      ["sec-owasp-crypto-failures", "OWASP A02: Cryptographic Failures & Bcrypt Hashing", "Hashing passwords with bcrypt (cost >= 12) and encrypting sensitive secrets at rest."],
      ["sec-owasp-injection-defense", "OWASP A03: Injection Defense (Prisma + Zod)", "Combining strict Zod validation with parameterized Prisma queries."],
      ["sec-owasp-insecure-design", "OWASP A04: Threat Modeling & Secure Design", "Enforcing business logic invariants and abuse-case limits by design."],
      ["sec-owasp-security-misconfig", "OWASP A05: Security Headers & CSP Hardening", "Configuring Content-Security-Policy, HSTS, X-Frame-Options, and nosniff."],
      ["sec-owasp-vulnerable-deps", "OWASP A06: Dependency Vulnerability Governance", "Auditing npm lockfiles and pinning secure package versions."],
      ["sec-owasp-auth-hardening", "OWASP A07: NextAuth v5 Session & Credential Hardening", "Mitigating brute force, session fixation, and credential stuffing."],
      ["sec-owasp-integrity-failures", "OWASP A08: Software & Data Integrity Verification", "Verifying webhook signatures, CSRF origins, and serialization safety."],
      ["sec-owasp-security-logging", "OWASP A09: Security Audit Logging & Alerting", "Logging failed logins, privilege changes, and sensitive exports to AuditLog."],
      ["sec-owasp-ssrf-prevention", "OWASP A10: Server-Side Request Forgery (SSRF) Defense", "Allowlisting outbound URLs and blocking private CIDR ranges."],
      ["sec-xss-output-encoding", "Cross-Site Scripting (XSS) Prevention", "Eliminating dangerouslySetInnerHTML and sanitizing any user-supplied URLs."],
      ["sec-csrf-server-actions", "CSRF Protection for Server Actions & Cookies", "Enforcing SameSite=Lax/Strict, HttpOnly, Secure cookies, and Origin verification."],
      ["sec-rbac-permission-guard", "Granular Role & Permission Enforcement", "Checking module:action permissions (e.g., products:write, accounting:manage)."],
      ["sec-rate-limiting-auth", "Authentication & Mutation Rate Limiting", "Throttling repeated login attempts and sensitive mutations per IP and user."],
      ["sec-secret-leak-prevention", "Zero Hardcoded Secrets & Env Isolation", "Keeping credentials strictly in untracked .env files and server-only modules."],
      ["sec-idor-tenant-check", "Insecure Direct Object Reference (IDOR) Prevention", "Scoping all findUnique/update/delete calls by both id AND session.user.companyId."],
      ["sec-mass-assignment-defense", "Mass Assignment Prevention via Explicit DTOs", "Whitelisting exact fields in Zod schemas so users cannot inject roleId or companyId."],
      ["sec-password-policy-nist", "NIST 800-63B Password Policy Enforcement", "Requiring strong minimum length, complexity, and breached-password checks."],
      ["sec-jwt-token-rotation", "Short-Lived JWT & Session Revocation Check", "Validating user.isActive and role changes against current session claims."],
      ["sec-file-upload-validation", "Secure File Upload Inspection", "Validating magic bytes, stripping path traversal, and storing outside web root."],
      ["sec-error-message-redaction", "Safe Client Error Redaction", "Masking stack traces, Prisma error codes, and SQL details from client responses."],
      ["sec-route-middleware-guard", "Next.js Middleware Route Protection", "Redirecting unauthenticated users away from protected ERP routes at the edge."],
      ["sec-server-only-boundary", "Server-Only Module Poisoning Protection", "Preventing database clients and secrets from ever being imported into Client Components."],
      ["sec-clickjacking-frame-ancestors", "Clickjacking Defense (frame-ancestors 'none')", "Preventing UI redressing attacks on financial approval screens."],
      ["sec-Account-lockout-policy", "Progressive Account Lockout & Cooldown", "Delaying repeated failed login attempts and recording security audit events."],
      ["sec-privilege-escalation-guard", "Vertical & Horizontal Privilege Escalation Defense", "Preventing non-super-admins from assigning elevated roles."],
      ["sec-cors-strict-origin", "Strict CORS Policy for External Endpoints", "Restricting cross-origin access to explicitly trusted domains."],
      ["sec-pii-data-minimization", "PII & Financial Data Minimization", "Exposing only minimum necessary personal and fiscal fields in responses."],
      ["sec-webhook-replay-defense", "Webhook Timestamp & Nonce Replay Protection", "Rejecting stale webhook payloads outside a 5-minute tolerance window."],
      ["sec-security-regression-checklist", "Pre-Commit Automated Security Gate", "Scanning diffs for exposed secrets, missing Zod schemas, and unprotected routes."]
    ]
  },
  {
    id: "testing-qa",
    title: "Testing & Quality Assurance (Vitest, Playwright, E2E, Unit Tests)",
    standard: "Vitest Unit/Integration Testing, Playwright E2E, TypeScript noEmit, ESLint Zero-Warning Gate",
    skills: [
      ["qa-vitest-unit-setup", "Vitest Fast Unit Test Architecture", "Writing isolated unit tests for domain services, Zod schemas, and utilities."],
      ["qa-server-action-testing", "Server Action Integration Testing", "Testing Server Actions across valid inputs, invalid Zod payloads, and unauthorized callers."],
      ["qa-playwright-e2e-flows", "Playwright End-to-End ERP Journeys", "Automating login, RTL layout switching, product CRUD, and inventory adjustments."],
      ["qa-prisma-mock-isolation", "Deterministic Prisma Client Mocking", "Testing business logic with mocked or containerized test databases."],
      ["qa-zod-boundary-testing", "Zod Schema Boundary & Fuzz Testing", "Testing edge cases: empty strings, negative numbers, SQL/XSS strings, oversized payloads."],
      ["qa-rbac-authorization-matrix", "RBAC Permission Matrix Testing", "Verifying every role (SUPER_ADMIN, COMPANY_ADMIN, ACCOUNTANT, AUDITOR) against protected actions."],
      ["qa-multi-tenant-leak-test", "Cross-Tenant Data Isolation Tests", "Proving Company A can never read or mutate Company B records."],
      ["qa-rtl-visual-regression", "RTL & LTR Layout Visual Verification", "Asserting proper alignment, overflow behavior, and sidebar direction in Arabic and French."],
      ["qa-accessibility-axe-audit", "Automated axe-core Accessibility Testing", "Checking pages for WCAG 2.1 AA violations during Playwright runs."],
      ["qa-cursor-pagination-tests", "Cursor Pagination Edge-Case Verification", "Testing first page, middle page, final page, empty results, and deleted cursor items."],
      ["qa-financial-math-precision", "Accounting & TVA Calculation Verification", "Testing rounding rules, debit/credit balance equality, and MAD currency totals."],
      ["qa-typescript-strict-gate", "Zero-Error TypeScript Compiler Gate (tsc --noEmit)", "Running full typechecking across all source files before completion."],
      ["qa-eslint-static-analysis", "ESLint Static Code Quality Gate", "Enforcing zero lint errors and strict React/Next.js rules."],
      ["qa-test-data-factories", "Typed Test Data Builders & Factories", "Creating deterministic fixtures for Companies, Users, Products, and Accounts."],
      ["qa-error-recovery-testing", "Database Failure & Error Envelope Testing", "Verifying Server Actions return { success: false, error } when Prisma throws."],
      ["qa-auth-flow-e2e", "Authentication & Session Expiry E2E Tests", "Testing valid login, invalid password audit logging, and logout redirection."],
      ["qa-table-sorting-filtering", "TanStack Table Sorting & Filtering Tests", "Verifying search inputs, column sorting, and pagination controls."],
      ["qa-form-validation-ux", "Client & Server Form Validation Tests", "Ensuring clear validation error messages render and clear appropriately."],
      ["qa-concurrency-race-tests", "Concurrent Stock Deduction Race Tests", "Simulating simultaneous inventory deductions to verify transaction safety."],
      ["qa-migration-smoke-test", "Prisma Migration & Seed Smoke Testing", "Verifying clean migration execution and idempotent seeding from scratch."],
      ["qa-responsive-viewport-tests", "Mobile, Tablet, and Desktop Viewport Testing", "Testing sidebar responsiveness and table horizontal scrolling across breakpoints."],
      ["qa-api-webhook-contract", "Webhook Signature & Payload Contract Tests", "Testing valid and tampered HMAC signatures on webhook endpoints."],
      ["qa-performance-lighthouse", "Core Web Vitals & Bundle Size Checks", "Monitoring LCP, CLS, and client JS bundle footprints."],
      ["qa-security-audit-scanner", "Automated Codebase Security Audit Script", "Scanning for 'any' types, missing Zod validations, raw SQL, and hardcoded secrets."],
      ["qa-idempotency-replay-test", "Duplicate Submission & Idempotency Testing", "Verifying double-clicks or retried actions do not create duplicate records."],
      ["qa-audit-log-verification", "Audit Log Completeness Verification", "Asserting that critical mutations always write a corresponding AuditLog entry."],
      ["qa-csv-export-import-test", "Report Export & Data Import Verification", "Testing round-trip accuracy of exported and imported tabular data."],
      ["qa-ci-test-pipeline", "Deterministic CI Test Execution", "Running lint, typecheck, and unit tests in fast parallel stages."],
      ["qa-pre-feature-test-plan", "Structured Pre-Implementation Test Planning", "Defining acceptance criteria, security cases, and edge cases before coding."],
      ["qa-bug-reproduction-harness", "Minimal Failing Test Reproduction", "Writing a regression test before fixing any reported defect."]
    ]
  },
  {
    id: "devops",
    title: "DevOps & Infrastructure (Docker, CI/CD, GitHub Actions, Nginx, K8s)",
    standard: "Multi-Stage Dockerfiles, Docker Compose, GitHub Actions CI/CD, Nginx Reverse Proxy, Kubernetes Readiness",
    skills: [
      ["do-docker-multistage-nextjs", "Multi-Stage Next.js Standalone Dockerfile", "Building minimal, non-root production container images for Next.js."],
      ["do-docker-compose-stack", "Docker Compose Local & Staging Stack", "Orchestrating PostgreSQL, Redis, and Next.js with healthchecks and volumes."],
      ["do-github-actions-ci", "GitHub Actions Lint, Typecheck & Test Pipeline", "Running automated quality and security checks on every pull request."],
      ["do-nginx-reverse-proxy", "Nginx TLS 1.3 Reverse Proxy & Compression", "Configuring Nginx with HTTP/2, Brotli/Gzip, rate limiting, and security headers."],
      ["do-prisma-migration-cd", "Automated Prisma Migrate Deploy in CD", "Running npx prisma migrate deploy safely before rolling out new app containers."],
      ["do-k8s-deployment-manifests", "Kubernetes Deployment, HPA & PDB Manifests", "Configuring rolling updates, resource requests/limits, and pod disruption budgets."],
      ["do-container-nonroot-hardening", "Non-Root Container & Read-Only Filesystem Hardening", "Running Node.js containers as unprivileged UID/GID with dropped capabilities."],
      ["do-postgres-automated-backups", "Automated Encrypted PostgreSQL Backups", "Scheduling pg_dump backups with retention policies and restore testing."],
      ["do-zero-downtime-rollout", "Blue-Green & Rolling Zero-Downtime Deployments", "Ensuring seamless releases without dropping active user requests."],
      ["do-secrets-management", "Environment Secrets & Vault Injection", "Injecting production secrets securely without baking them into Docker layers."],
      ["do-redis-persistence-config", "Redis AOF/RDB Persistence & Memory Tuning", "Configuring maxmemory-policy and persistence for cache and queue stability."],
      ["do-ssl-certbot-automation", "Automated Let's Encrypt TLS Certificate Renewal", "Managing HTTPS certificates and OCSP stapling."],
      ["do-docker-layer-caching", "Docker BuildKit Cache Optimization", "Caching npm dependencies and Prisma generation for sub-minute builds."],
      ["do-network-segmentation", "Docker & VPC Internal Network Segmentation", "Isolating PostgreSQL and Redis on internal networks unreachable from the public internet."],
      ["do-log-aggregation-stdout", "Structured JSON Container Logging", "Emitting 12-factor structured logs to stdout for centralized collection."],
      ["do-resource-monitoring-prometheus", "Container CPU, Memory & Disk Monitoring", "Tracking infrastructure saturation and setting proactive alerts."],
      ["do-disaster-recovery-runbook", "Infrastructure Disaster Recovery Runbook", "Documenting step-by-step RTO/RPO recovery procedures."],
      ["do-cdn-static-caching", "Immutable Static Asset Caching (_next/static)", "Setting long-lived Cache-Control headers for hashed static assets."],
      ["do-database-connection-pooling", "PgBouncer Connection Pooling for High Concurrency", "Multiplexing PostgreSQL connections across scaled app instances."],
      ["do-gitops-argocd-workflow", "Declarative GitOps Deployment Workflow", "Syncing cluster state deterministically from versioned manifests."],
      ["do-firewall-ufw-hardening", "Host Firewall & SSH Hardening", "Restricting host ingress strictly to ports 80/443 and hardened SSH."],
      ["do-artifact-registry-signing", "Container Image Tagging & Digest Pinning", "Tagging images with immutable Git SHAs and verifying digests."],
      ["do-staging-environment-parity", "Dev/Staging/Prod Environment Parity", "Eliminating configuration drift across deployment stages."],
      ["do-cron-scheduled-maintenance", "Scheduled Maintenance & Cleanup Jobs", "Running expired session cleanup and report archival jobs reliably."],
      ["do-load-testing-k6", "k6 Load & Stress Testing", "Benchmarking throughput and p99 latency under peak ERP traffic."],
      ["do-rollback-automation", "Instant Deployment Rollback Procedure", "Reverting application versions safely when health checks fail."],
      ["do-dependency-cache-ci", "CI Dependency & Build Cache Acceleration", "Speeding up GitHub Actions workflows with deterministic lockfile caching."],
      ["do-minio-s3-storage-setup", "Self-Hosted MinIO / S3 Object Storage", "Configuring bucket policies, lifecycle rules, and backups for documents."],
      ["do-systemd-service-supervision", "Process Supervision & Auto-Restart Policies", "Ensuring services recover automatically from unexpected crashes."],
      ["do-release-semver-changelog", "Semantic Versioning & Automated Changelogs", "Generating structured release notes from conventional commits."]
    ]
  },
  {
    id: "ai-vision",
    title: "AI & Computer Vision (Python, YOLOv8, FastAPI, RTSP)",
    standard: "Ultralytics YOLOv8, OpenCV, FastAPI Async Microservice, RTSP Stream Ingestion, Edge/GPU Inference",
    skills: [
      ["ai-yolov8-object-detection", "YOLOv8 Real-Time Object & Stock Detection", "Running YOLOv8 inference for warehouse inventory counting and safety monitoring."],
      ["ai-rtsp-stream-ingestion", "Resilient RTSP Camera Stream Ingestion", "Capturing IP camera streams with auto-reconnect and frame buffer management."],
      ["ai-fastapi-inference-service", "FastAPI Async Vision Microservice", "Exposing typed REST/WebSocket endpoints for AI inference results."],
      ["ai-warehouse-box-counting", "Automated Warehouse Pallet & Carton Counting", "Detecting and counting incoming/outgoing stock units on loading docks."],
      ["ai-ocr-invoice-extraction", "Optical Character Recognition (OCR) for Supplier Invoices", "Extracting ICE, IF, line items, and totals from scanned Moroccan invoices."],
      ["ai-ppe-safety-compliance", "Worker PPE & Safety Zone Detection", "Detecting helmets, high-vis vests, and restricted zone intrusions."],
      ["ai-license-plate-anpr", "Moroccan License Plate Recognition (ANPR)", "Recognizing fleet vehicle plates at warehouse gates for automated check-in."],
      ["ai-onnx-tensorrt-optimization", "ONNX & TensorRT Model Quantization", "Accelerating YOLO inference latency on edge and GPU hardware."],
      ["ai-frame-sampling-throttling", "Intelligent Motion-Triggered Frame Sampling", "Processing frames only when motion occurs to save compute."],
      ["ai-webhook-event-dispatch", "Signed AI Alert Webhook Dispatch to Mlahfna OS", "Pushing verified detection events and snapshots to the main ERP."],
      ["ai-barcode-qr-vision", "Camera-Based Barcode & QR Decoding", "Decoding 1D/2D barcodes rapidly from camera frames."],
      ["ai-dataset-curation-yolo", "Custom Dataset Annotation & Augmentation", "Curating training datasets for local product packaging and textiles."],
      ["ai-confidence-threshold-tuning", "NMS & Confidence Threshold Calibration", "Minimizing false positives with class-specific confidence thresholds."],
      ["ai-roi-polygon-filtering", "Region of Interest (ROI) Polygon Masking", "Restricting detections to specific conveyor belts or gate zones."],
      ["ai-object-tracking-bytetrack", "Multi-Object Tracking with ByteTrack", "Assigning persistent track IDs across frames to prevent double counting."],
      ["ai-snapshot-evidence-storage", "Annotated Detection Snapshot Archival", "Saving bounding-box annotated thumbnails for audit verification."],
      ["ai-demand-forecasting-ml", "Time-Series Inventory Demand Forecasting", "Predicting seasonal stock replenishment needs from historical sales."],
      ["ai-anomaly-detection-losses", "Inventory Shrinkage & Anomaly Detection", "Flagging unusual stock adjustments or POS discrepancies."],
      ["ai-gpu-memory-management", "CUDA & Batch Inference Memory Management", "Preventing OOM crashes during multi-camera concurrent inference."],
      ["ai-privacy-face-blurring", "Automated Face Blurring for Privacy Compliance", "Anonymizing faces in stored warehouse footage per Moroccan Law 09-08."]
    ]
  },
  {
    id: "gps-iot",
    title: "GPS & IoT Telemetry (Traccar, MQTT, WebSockets)",
    standard: "Traccar GPS Integration, MQTT v5 Telemetry, WebSockets Real-Time Map Streaming, Geofencing",
    skills: [
      ["iot-traccar-api-integration", "Traccar Server REST & WebSocket Integration", "Syncing fleet devices, positions, and geofence events from Traccar."],
      ["iot-mqtt-broker-ingestion", "MQTT v5 Telemetry Ingestion Pipeline", "Subscribing to IoT sensor topics (cold-chain temperature, GPS, fuel) securely."],
      ["iot-websocket-live-tracking", "Real-Time Fleet Map WebSocket Streaming", "Broadcasting live delivery vehicle coordinates to the ERP dispatch map."],
      ["iot-geofence-warehouse-alerts", "Polygon Geofencing & Arrival Notifications", "Triggering automated alerts when trucks enter or leave warehouse zones."],
      ["iot-cold-chain-temperature", "Cold-Chain Temperature & Humidity Monitoring", "Alerting immediately when refrigerated transport exceeds safe thresholds."],
      ["iot-route-optimization-eta", "Delivery Route Sequencing & ETA Calculation", "Computing optimal multi-stop delivery routes across Moroccan cities."],
      ["iot-driver-behavior-scoring", "Harsh Braking, Speeding & Idling Telemetry", "Scoring driver safety and fuel efficiency from accelerometer/GPS data."],
      ["iot-fuel-consumption-anomaly", "Fuel Level Sensor & Theft Detection", "Detecting sudden fuel drops and correlating with refueling receipts."],
      ["iot-offline-telemetry-buffering", "Dead-Zone Store-and-Forward Buffering", "Handling delayed GPS bursts when vehicles regain cellular coverage."],
      ["iot-device-auth-mtls", "IoT Device Authentication & Token Rotation", "Securing MQTT and HTTP device endpoints with per-device credentials."],
      ["iot-trip-mileage-reconciliation", "Automated Trip Log & Mileage Calculation", "Calculating daily kilometers traveled per vehicle for accounting cost allocation."],
      ["iot-proof-of-delivery-gps", "GPS-Stamped Proof of Delivery (PoD)", "Verifying that delivery completion coordinates match customer locations."],
      ["iot-telemetry-downsampling", "Time-Series Telemetry Downsampling & Archival", "Compressing raw high-frequency GPS points into clean trip polylines."],
      ["iot-vehicle-maintenance-alerts", "Odometer & Engine-Hour Maintenance Triggers", "Scheduling preventive fleet maintenance based on live odometer readings."],
      ["iot-mqtt-topic-hierarchy", "Multi-Tenant MQTT Topic Namespace Design", "Structuring topics as mlahfna/{companyId}/fleet/{deviceId}/telemetry."],
      ["iot-heartbeat-offline-watchdog", "Device Connectivity Watchdog & Last-Seen Status", "Detecting disconnected GPS trackers or tampered power lines."],
      ["iot-map-tile-clustering", "High-Density Vehicle Marker Clustering", "Rendering large fleets smoothly on interactive maps."],
      ["iot-dispatch-order-assignment", "Nearest-Vehicle Dispatch Assignment", "Matching urgent orders to the closest available delivery vehicle."],
      ["iot-sensor-calibration-validation", "Telemetry Outlier Filtering & Kalman Smoothing", "Filtering GPS multipath jumps and noisy sensor spikes."],
      ["iot-regulatory-transport-logs", "Transport Manifest & Fleet Audit Logs", "Maintaining historical route records for logistics compliance."]
    ]
  },
  {
    id: "moroccan-accounting",
    title: "Moroccan Accounting & Fiscal Compliance (CGNC, TVA, DGI E-Invoicing)",
    standard: "Code Général de la Normalisation Comptable (CGNC), Moroccan TVA (0%, 7%, 10%, 14%, 20%), ICE/IF/RC, DGI Compliance",
    skills: [
      ["acc-cgnc-chart-of-accounts", "CGNC 8-Class Plan Comptable Structure", "Organizing accounts strictly across Classes 1 to 8 of the Moroccan CGNC."],
      ["acc-double-entry-engine", "Balanced Double-Entry Journal Engine (Partie Double)", "Enforcing Total Debit === Total Credit on every journal entry (écriture comptable)."],
      ["acc-moroccan-tva-rates", "Moroccan TVA Rate Calculation (7%, 10%, 14%, 20%)", "Computing HT, TVA, and TTC amounts accurately with CGNC accounts 3455 and 4455."],
      ["acc-dgi-invoice-mandatory-fields", "DGI Mandatory Invoice Legal Mentions", "Enforcing ICE (15 digits), IF, RC, Patente, CNSS, sequential invoice number, and payment mode."],
      ["acc-ice-validation-rule", "15-Digit Moroccan ICE Validation", "Validating company and third-party ICE format and uniqueness."],
      ["acc-cpc-bilan-generation", "Bilan & CPC (Compte de Produits et Charges) Statements", "Aggregating account balances into official Moroccan financial statements."],
      ["acc-grand-livre-balance", "Livre-Journal, Grand Livre & Balance Générale", "Generating chronological journals, general ledgers, and 6-column trial balances."],
      ["acc-tva-declaration-encaissement", "TVA Declaration (Régime Encaissement vs Débit)", "Tracking collected vs deductible TVA according to the chosen fiscal regime."],
      ["acc-stamp-duty-timbre", "Droit de Timbre (0.25%) on Cash Payments", "Calculating stamp duty automatically for cash invoices per Moroccan tax code."],
      ["acc-withholding-tax-ras", "Retenue à la Source (RAS) Management", "Handling withholding tax calculations on applicable service invoices."],
      ["acc-fiscal-year-closure", "Clôture d'Exercice & Carry-Forward (À-Nouveaux)", "Locking closed fiscal periods and generating opening balances for Class 1-5."],
      ["acc-immutable-posted-entries", "Immutability of Validated Journal Entries", "Preventing modification of validated entries; requiring reversal entries (contre-passation)."],
      ["acc-auxiliary-third-party", "Comptabilité Auxiliaire Clients (3421) & Fournisseurs (4411)", "Reconciling individual customer and supplier sub-ledgers with collective accounts."],
      ["acc-bank-reconciliation", "Rapprochement Bancaire (5141) & Caisse (5161)", "Matching bank statement lines against treasury ledger entries."],
      ["acc-fixed-assets-amortization", "Immobilisations (Classe 2) & Amortization Schedules", "Computing linear and declining depreciation schedules."],
      ["acc-stock-valuation-cmup", "Inventory Valuation via CMUP & FIFO (Classe 3)", "Calculating weighted average cost (Coût Moyen Unitaire Pondéré) on stock receipts."],
      ["acc-credit-note-avoir", "Facture d'Avoir (Credit Note) Accounting Flow", "Reversing revenue, TVA, and inventory movements accurately on returns."],
      ["acc-multi-company-holding", "Multi-Company Holding Consolidation", "Separating legal company ledgers while enabling holding-level KPI consolidation."],
      ["acc-payment-terms-delai-paiement", "Loi 69-21 Payment Delay Tracking", "Monitoring invoice due dates and overdue penalties for DGI reporting."],
      ["acc-dgi-xml-edi-export", "DGI Simpl-TVA & Simpl-IS EDI Export Readiness", "Structuring fiscal data for electronic tax declaration exports."]
    ]
  },
  {
    id: "pos-hardware",
    title: "POS & Hardware Integration (Tauri, Offline-First, Thermal Printers)",
    standard: "Tauri Desktop Shell, IndexedDB/SQLite Offline-First Sync, ESC/POS 80mm Thermal Printing, Barcode Scanners",
    skills: [
      ["pos-fast-checkout-grid", "Sub-Second Touch & Keyboard POS Checkout UI", "Designing high-speed cashier interfaces with F-key shortcuts and numpad entry."],
      ["pos-escpos-thermal-printer", "ESC/POS 80mm & 58mm Thermal Receipt Printing", "Formatting bilingual Arabic/French receipts with logo, items, TVA breakdown, and barcode."],
      ["pos-barcode-hid-scanner", "USB/Bluetooth HID Barcode Scanner Listener", "Capturing rapid keystroke bursts from hardware scanners without focus loss."],
      ["pos-offline-first-queue", "Offline-First Transaction Queue & Sync Engine", "Persisting sales locally during internet outages and syncing idempotently on reconnect."],
      ["pos-cash-drawer-kick", "Cash Drawer RJ11 Kick & Shift Reconciliation", "Triggering drawer open pulse on cash sales and tracking Fond de Caisse."],
      ["pos-tauri-native-bridge", "Tauri Rust Native Hardware Bridge", "Communicating directly with serial/USB printers and scales from the desktop app."],
      ["pos-weighing-scale-serial", "Electronic Weighing Scale Serial Integration", "Reading live weight from retail scales for bulk/weight-based products."],
      ["pos-split-tender-payments", "Split Payment Handling (Cash, Card, Check, Credit)", "Allowing customers to combine multiple payment methods on a single ticket."],
      ["pos-shift-z-report", "Cashier Shift Closure & Z-Report Generation", "Reconciling expected vs counted cash and generating end-of-shift Z-reports."],
      ["pos-customer-pole-display", "Customer-Facing Secondary Display / Pole Display", "Showing live item prices and total MAD due on a secondary screen."],
      ["pos-hold-recall-cart", "Park & Recall Pending Customer Carts", "Suspending an active cart to serve another customer in line."],
      ["pos-return-exchange-scan", "Receipt Barcode Scan for Fast Returns", "Scanning a printed receipt barcode to load original items for return/avoir."],
      ["pos-price-tier-wholesale", "Retail, Semi-Wholesale & Wholesale Price Tiers", "Applying automatic unit price tiers based on quantity or customer segment."],
      ["pos-manager-pin-override", "Supervisor PIN Approval for Discounts & Voids", "Requiring authorized manager confirmation for sensitive POS overrides."],
      ["pos-local-catalog-cache", "Instant Local Product Catalog IndexedDB Cache", "Keeping thousands of SKUs cached locally for zero-latency barcode lookup."],
      ["pos-receipt-qr-verification", "Signed Verification QR Code on Receipts", "Embedding tamper-evident receipt metadata in a printed QR code."],
      ["pos-touchscreen-ergonomics", "High-Contrast Large Touch Targets for POS", "Sizing interactive buttons >= 48px for rapid touchscreen operation."],
      ["pos-tare-packaging-deduction", "Container & Packaging Tare Weight Deduction", "Subtracting tare weight automatically on weighed goods."],
      ["pos-conflict-resolution-sync", "Offline Stock Sync Conflict Resolution", "Reconciling offline sales safely when multiple terminals sync concurrently."],
      ["pos-hardware-diagnostics", "Printer, Scanner & Network Status Indicator", "Displaying real-time hardware connection health in the POS header."]
    ]
  },
  {
    id: "ecommerce-whatsapp",
    title: "E-Commerce & WhatsApp Automation (Meta API, Delivery APIs)",
    standard: "Meta WhatsApp Cloud API, Moroccan Delivery Carrier Webhooks, Real-Time Stock Sync, COD Management",
    skills: [
      ["eco-whatsapp-cloud-api", "Meta WhatsApp Business Cloud API Integration", "Sending templated order confirmations, invoices, and delivery updates."],
      ["eco-whatsapp-webhook-verify", "WhatsApp Webhook Hub Verification & HMAC Check", "Verifying x-hub-signature-256 on incoming Meta webhook events."],
      ["eco-cod-order-confirmation", "Cash-on-Delivery (COD) WhatsApp Confirmation Flow", "Automating interactive Yes/Confirm buttons to reduce COD return rates."],
      ["eco-moroccan-carrier-api", "Moroccan Delivery Carrier API Integration (Amana, OzOn, Cathedis)", "Creating shipping labels, tracking waybills, and receiving delivery status webhooks."],
      ["eco-realtime-inventory-reservation", "Cart & Order Stock Reservation (Available vs Reserved)", "Preventing overselling across POS and online channels."],
      ["eco-whatsapp-pdf-invoice", "Automated PDF Invoice & Receipt Delivery via WhatsApp", "Sending signed PDF invoices directly to customer WhatsApp numbers."],
      ["eco-moroccan-phone-normalization", "Moroccan Phone Number Normalization (+212)", "Normalizing 06/07/05 numbers into canonical E.164 +212 format."],
      ["eco-abandoned-order-followup", "Automated Follow-Up & Delivery Rescheduling", "Handling 'No Answer' or 'Postponed' delivery statuses via WhatsApp."],
      ["eco-catalog-sync-meta", "Product Catalog Sync to Meta Commerce Manager", "Keeping prices, stock availability, and product images synced."],
      ["eco-cod-remittance-reconciliation", "Carrier COD Cash Remittance Reconciliation", "Matching carrier payout statements against delivered orders and shipping fees."],
      ["eco-city-shipping-tariff", "Moroccan City & Zone Shipping Tariff Engine", "Calculating delivery fees and estimated transit days by destination city."],
      ["eco-return-rto-workflow", "Return-to-Origin (RTO) Stock Restocking Flow", "Inspecting and restocking returned parcels back into warehouse inventory."],
      ["eco-message-rate-throttling", "WhatsApp Tier & Rate-Limit Queue Management", "Pacing outbound notifications to respect Meta messaging limits."],
      ["eco-bilingual-template-engine", "Arabic, Darija & French Message Template Engine", "Rendering localized customer notifications based on preferred language."],
      ["eco-order-tracking-portal", "Public Tokenized Order Tracking Page", "Allowing customers to check order status without exposing internal IDs."],
      ["eco-b2b-wholesale-portal", "B2B Wholesale Customer Ordering & Credit Limits", "Enforcing customer credit limits (plafond de crédit) before order approval."],
      ["eco-promotional-bundle-pricing", "Pack & Promotional Bundle Stock Deduction", "Deducting component SKUs accurately when a bundle is sold."],
      ["eco-webhook-idempotency-store", "Idempotent Carrier & Meta Webhook Deduplication", "Ignoring duplicate webhook deliveries using message/event IDs."],
      ["eco-customer-optin-compliance", "WhatsApp Opt-In & Unsubscribe Compliance", "Respecting customer communication preferences and opt-out keywords."],
      ["eco-omnichannel-customer-profile", "Unified POS + E-Commerce Customer History", "Consolidating in-store and online purchases under one customer profile."]
    ]
  },
  {
    id: "reporting",
    title: "Enterprise Reporting & BI (PDF Generation, Excel, Audit Logs)",
    standard: "Bilingual PDF Generation, Streaming Excel (.xlsx) Exports, Immutable Audit Logs, Executive KPI Dashboards",
    skills: [
      ["rep-pdf-invoice-generator", "DGI-Compliant Bilingual PDF Invoice Generator", "Generating crisp A4 PDFs with company header, ICE/IF/RC, TVA table, and total in words."],
      ["rep-amount-in-words-french-ar", "Amount in Words Converter (Arrêté la présente facture à...)", "Converting numeric MAD totals into official French and Arabic text on invoices."],
      ["rep-excel-streaming-export", "Streaming Excel (.xlsx) Export with Styled Headers", "Exporting large product, inventory, and accounting tables without memory spikes."],
      ["rep-executive-kpi-aggregation", "Real-Time Executive KPI Dashboard Aggregations", "Computing Revenue, Gross Margin, Inventory Value, and Cash Position."],
      ["rep-inventory-valuation-report", "Inventory Valuation & Stock Movement Reports", "Reporting opening stock, receipts, issues, and closing valuation per warehouse."],
      ["rep-aging-receivables-payables", "Balance Âgée (Aged Receivables & Payables)", "Bucketing unpaid customer and supplier invoices into 0-30, 31-60, 61-90, 90+ days."],
      ["rep-audit-log-explorer", "Searchable Compliance Audit Log Explorer", "Filtering AuditLog records by user, action, entity, and date range."],
      ["rep-sales-margin-analytics", "Product & Category Profitability Analysis", "Analyzing revenue, cost of goods sold (COGS), and margin per SKU."],
      ["rep-daily-treasury-summary", "Daily Treasury & Cash Flow Report (Situation de Trésorerie)", "Summarizing bank and cash balances with daily inflows and outflows."],
      ["rep-delivery-Note-bon-livraison", "Bon de Livraison (BL) & Bon de Commande Generation", "Generating delivery notes and converting multiple BLs into a single invoice."],
      ["rep-low-stock-reorder-report", "Low-Stock & Reorder Point Alert Report", "Listing all SKUs below minimum stock thresholds with suggested order quantities."],
      ["rep-tva-summary-statement", "Monthly & Quarterly TVA Summary Report", "Detailing taxable base and TVA amounts by rate with supplier ICE details."],
      ["rep-scheduled-email-digests", "Automated Daily/Weekly Management Digest Reports", "Compiling key operational KPIs for scheduled executive review."],
      ["rep-report-access-authorization", "Role-Scoped Report Access & Watermarking", "Restricting sensitive financial exports to authorized roles and logging every export."],
      ["rep-date-range-comparison", "Period-over-Period Comparison (MoM / YoY)", "Calculating growth percentages across selected fiscal periods."],
      ["rep-warehouse-shrinkage-report", "Physical Inventory Count vs System Variance Report", "Highlighting stock discrepancies discovered during physical inventory counts."],
      ["rep-supplier-purchase-history", "Supplier Spend & Lead-Time Performance Report", "Tracking purchase volumes, price changes, and delivery reliability per supplier."],
      ["rep-cashier-performance-summary", "POS Cashier & Terminal Sales Breakdown", "Reporting ticket counts, average basket size, and payment method breakdown."],
      ["rep-csv-utf8-bom-export", "UTF-8 with BOM CSV Export for Arabic Compatibility", "Prepending UTF-8 BOM so Microsoft Excel opens Arabic text without mojibake."],
      ["rep-custom-filter-presets", "Saved Report Filter Presets", "Allowing users to bookmark common report filter combinations."]
    ]
  },
  {
    id: "error-logging",
    title: "Error Handling, Observability & Logging (Sentry, Grafana)",
    standard: "Structured Error Envelope, Correlation IDs, PII Redaction, Sentry Error Tracking, Grafana/Prometheus Metrics",
    skills: [
      ["err-structured-action-result", "Unified ActionResult<T> Discriminated Union", "Standardizing { success: true, data } | { success: false, error } across all Server Actions."],
      ["err-prisma-exception-mapper", "Prisma Known Request Error Mapper (P2002, P2003, P2025)", "Translating Prisma error codes into safe, user-friendly localized messages."],
      ["err-zod-issue-formatter", "Human-Readable Zod Validation Error Formatter", "Mapping field-level Zod issues cleanly for form feedback."],
      ["err-pii-secret-redaction", "Log Sanitization & PII/Secret Redaction", "Stripping passwords, tokens, and sensitive data before writing any log."],
      ["err-correlation-request-id", "End-to-End Request Correlation IDs", "Attaching a traceId to logs and error responses for rapid debugging."],
      ["err-sentry-exception-capture", "Contextual Sentry Error Reporting", "Capturing unhandled server and client exceptions with tenant and role tags."],
      ["err-nextjs-error-boundary-ui", "Graceful Next.js error.tsx & not-found.tsx Recovery UI", "Rendering user-friendly recovery screens with a retry button."],
      ["err-prometheus-metrics-export", "Application Metrics Instrumentation (Counters & Histograms)", "Tracking Server Action latency, error rates, and database query durations."],
      ["err-grafana-alerting-rules", "Grafana Dashboards & Error-Spike Alerting", "Alerting when 5xx error rates or latency exceed SLO thresholds."],
      ["err-audit-failure-recording", "Security & Auth Failure Audit Recording", "Writing structured AuditLog records whenever authentication or authorization fails."],
      ["err-network-timeout-resilience", "External API Timeout & Circuit Breaker Pattern", "Failing fast with clear fallback errors when external services hang."],
      ["err-unhandled-rejection-guard", "Process-Level Unhandled Rejection Diagnostics", "Logging fatal async rejections clearly before graceful restart."],
      ["err-client-toast-feedback", "Deterministic Client Error Feedback", "Displaying actionable toast or inline alerts whenever result.success is false."],
      ["err-dead-letter-inspection", "Failed Background Job Inspection & Replay", "Capturing full context of failed async tasks for safe manual replay."],
      ["err-database-connectivity-fallback", "Database Connection Error Handling", "Handling temporary database unavailability without leaking connection strings."],
      ["err-validation-vs-system-errors", "Separating Expected Validation Errors from System Bugs", "Avoiding noisy alerts for routine user input mistakes while alerting on system faults."],
      ["err-log-level-hierarchy", "Structured Log Levels (debug, info, warn, error, fatal)", "Controlling log verbosity cleanly via environment configuration."],
      ["err-slow-query-logging", "Slow Database Query Detection & Logging", "Flagging queries exceeding 250ms for index optimization."],
      ["err-webhook-failure-diagnostics", "Webhook Delivery Failure Logging", "Recording status codes and response bodies for failed webhook dispatches."],
      ["err-postmortem-incident-template", "Blameless Incident Postmortem & Regression Tracking", "Documenting root cause, impact, and preventive tests after any incident."]
    ]
  },
  {
    id: "project-management",
    title: "Autonomous Project Management (WBS, Git Flow, Code Review)",
    standard: "Task Plan Decomposition, Feature Branch Git Workflow, Conventional Commits, Automated Code Review Checklist",
    skills: [
      ["pm-task-plan-blueprint", "Mandatory Pre-Execution [TASK PLAN] Blueprint", "Outputting a structured [TASK PLAN] with scope, files, tests, and security checks before coding."],
      ["pm-git-feature-branching", "Isolated Feature Branch Git Workflow", "Creating dedicated feat/* or fix/* branches for each micro-task."],
      ["pm-wbs-micro-task-splitting", "Work Breakdown Structure (WBS) Micro-Tasking", "Decomposing complex ERP modules into testable, sequential micro-tasks."],
      ["pm-conventional-commits", "Semantic Conventional Commits Standard", "Writing clear feat:, fix:, refactor:, test:, sec: commit messages."],
      ["pm-definition-of-done", "Strict Definition of Done (DoD) Gate", "Requiring lint pass, tsc --noEmit pass, security audit pass, and clean UI before closing a task."],
      ["pm-automated-code-review", "Self-Review Architectural & Security Checklist", "Reviewing every diff for strict typing, RSC boundaries, Zod schemas, and tenant scoping."],
      ["pm-dependency-risk-assessment", "Third-Party Dependency Evaluation", "Preferring minimal, well-maintained libraries and zero-dependency primitives."],
      ["pm-schema-first-development", "Schema-First Vertical Slice Delivery", "Designing Prisma schema + migration -> Zod contract -> Server Action -> UI."],
      ["pm-technical-debt-register", "Proactive Technical Debt Elimination", "Refactoring legacy filenames, missing types, and dead code immediately."],
      ["pm-release-readiness-checklist", "Phase & Milestone Release Readiness Verification", "Verifying all phase deliverables work cohesively end-to-end."],
      ["pm-architecture-decision-records", "Lightweight Architecture Decision Records (ADR)", "Documenting key technical trade-offs and design choices."],
      ["pm-risk-mitigation-matrix", "Financial & Data Integrity Risk Matrix", "Prioritizing safeguards around authentication, inventory, and accounting."],
      ["pm-incremental-commits", "Atomic Incremental Git Commits", "Keeping commits focused and reversible."],
      ["pm-environment-setup-automation", "One-Command Developer Onboarding", "Ensuring seed scripts, migrations, and dev servers work out of the box."],
      ["pm-cross-module-integration", "Cross-Module Contract Alignment", "Ensuring Products, Inventory, POS, and Accounting share consistent domain types."],
      ["pm-localization-completeness", "Bilingual UI Terminology Consistency", "Maintaining consistent Arabic and French business terminology across screens."],
      ["pm-performance-budget-tracking", "Page Load & Query Count Budgets", "Keeping dashboard and table loads under strict query count limits."],
      ["pm-security-first-planning", "Threat Modeling During Task Planning", "Identifying auth, tenant, and validation requirements before writing code."],
      ["pm-documentation-maintenance", "Living Codebase & Rules Documentation", "Keeping AGENTS.md, rules, and skills synchronized with the architecture."],
      ["pm-autonomous-self-healing", "Autonomous Build & Lint Error Resolution", "Automatically diagnosing and fixing compiler or lint issues before handoff."]
    ]
  },
  {
    id: "cybersecurity-audit",
    title: "Cybersecurity Auditing & Penetration Testing (Vulnerability Scanning, Red/Blue Team)",
    standard: "Static & Dynamic Security Auditing, Secret Scanning, Route Auth Verification, Dependency & Schema Hardening",
    skills: [
      ["aud-secret-scanner", "Source & Git History Secret Scanner", "Scanning all source files for hardcoded API keys, passwords, JWT secrets, and connection strings."],
      ["aud-unprotected-route-finder", "Unprotected Route & Server Action Auditor", "Auditing all app/ pages and Server Actions to verify authentication and role checks."],
      ["aud-missing-zod-detector", "Server Action Zod Validation Coverage Audit", "Verifying every exported Server Action parses inputs through a Zod schema."],
      ["aud-raw-sql-sink-scanner", "Dangerous SQL & Command Sink Scanner", "Scanning for $queryRaw, $executeRaw, eval, child_process.exec, and unsafe sinks."],
      ["aud-xss-sink-auditor", "DOM XSS & Unsafe HTML Sink Auditor", "Detecting dangerouslySetInnerHTML, unvalidated href='javascript:', and unsafe innerHTML."],
      ["aud-tenant-isolation-verifier", "Multi-Tenant Query Scoping Auditor", "Inspecting Prisma queries to verify companyId filtering on tenant-owned models."],
      ["aud-any-type-eliminator", "Strict TypeScript 'any' & Unsafe Cast Auditor", "Detecting explicit 'any' types and enforcing strict type safety."],
      ["aud-auth-session-config-audit", "NextAuth Configuration & Cookie Security Audit", "Auditing session maxAge, JWT callbacks, password hashing, and audit logging."],
      ["aud-dependency-cve-audit", "npm Dependency Vulnerability & License Audit", "Checking installed packages for known CVEs and insecure versions."],
      ["aud-Select-overfetch-auditor", "Prisma Over-Fetching & Sensitive Field Exposure Audit", "Ensuring User queries never select passwordHash into client-reachable payloads."],
      ["aud-csrf-origin-verification", "Cross-Site Request Forgery Surface Audit", "Checking state-changing endpoints for CSRF resilience."],
      ["aud-rbac-bypass-simulation", "Simulated Privilege Escalation & RBAC Bypass Audit", "Testing whether lower-privileged roles can invoke administrative mutations."],
      ["aud-error-leakage-inspector", "Stack Trace & Internal Error Leakage Inspector", "Verifying catch blocks never return raw err.message or stack traces to clients."],
      ["aud-pagination-dos-auditor", "Unbounded Query & Denial-of-Service Auditor", "Ensuring all findMany list queries enforce bounded take limits and cursor pagination."],
      ["aud-env-gitignore-verifier", ".gitignore & Environment File Exposure Check", "Verifying .env* files are properly ignored and never staged in Git."],
      ["aud-container-config-audit", "Dockerfile & Docker Compose Security Audit", "Checking container configurations for exposed ports and default credentials."],
      ["aud-rate-limit-coverage", "Brute-Force & Enumeration Surface Audit", "Checking login and registration flows against account enumeration and brute-force attacks."],
      ["aud-audit-log-tamper-check", "Audit Trail Coverage & Integrity Check", "Verifying sensitive auth and CRUD operations record immutable AuditLog entries."],
      ["aud-client-bundle-leak-check", "Client Bundle Server-Secret Leak Audit", "Ensuring no server-only environment variables or Prisma imports leak into 'use client' files."],
      ["aud-comprehensive-security-report", "Automated Security Audit Gate Report", "Running a unified pre-commit security scan across the repository and reporting pass/fail."]
    ]
  }
];

fs.mkdirSync(SKILLS_DIR, { recursive: true });
fs.mkdirSync(RULES_DIR, { recursive: true });

let totalGenerated = 0;

for (const domain of DOMAINS) {
  // Also generate a domain rule summary file in .agents/rules/
  const ruleFilePath = path.join(RULES_DIR, `${domain.id}-rules.md`);
  const ruleLines = [
    `# ${domain.title} — Domain Rules`,
    ``,
    `**Standard**: ${domain.standard}`,
    ``,
    `## Mandatory Domain Directives`,
    ...domain.skills.map(
      ([slug, name, summary]) => `- **${name}** (\`${slug}\`): ${summary}`
    ),
    ``
  ];
  fs.writeFileSync(ruleFilePath, ruleLines.join("\n"), "utf8");

  for (const [slug, title, summary] of domain.skills) {
    const skillFolder = path.join(SKILLS_DIR, slug);
    fs.mkdirSync(skillFolder, { recursive: true });
    const skillFile = path.join(skillFolder, "SKILL.md");

    const content = `---
name: ${slug}
description: >-
  ${title} (${domain.title}). Use this skill when ${summary.charAt(0).toLowerCase() + summary.slice(1)}
---

# ${title}

- **Domain**: ${domain.title}
- **Standard**: ${domain.standard}

## 1. When to Use It
- Activate this skill whenever ${summary.charAt(0).toLowerCase() + summary.slice(1)}
- Apply during architecture design, implementation, code review, and automated security auditing in **Mlahfna OS**.

## 2. Best Practices & Implementation Standards
1. **Strict Type Safety**: Never use \`any\`. All inputs, outputs, and domain models must use strict TypeScript types and Zod schemas.
2. **Security & Tenant Isolation**: Enforce OWASP controls, RBAC permission checks, and \`companyId\` multi-tenant scoping on all operations.
3. **Domain Excellence (${domain.id})**:
   - ${summary}
   - Follow ${domain.standard}.
4. **Verification Checklist**:
   - Validate with \`npx tsc --noEmit\` and \`npm run lint\`.
   - Ensure structured error handling (\`{ success: false, error: "message" }\`) and zero raw database/stack trace leaks.
`;
    fs.writeFileSync(skillFile, content, "utf8");
    totalGenerated++;
  }
}

console.log(`Generated ${totalGenerated} skills across ${DOMAINS.length} domains and ${DOMAINS.length} domain rule files.`);
