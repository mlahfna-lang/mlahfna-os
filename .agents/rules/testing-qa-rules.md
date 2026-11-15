# Testing & Quality Assurance (Vitest, Playwright, E2E, Unit Tests) — Domain Rules

**Standard**: Vitest Unit/Integration Testing, Playwright E2E, TypeScript noEmit, ESLint Zero-Warning Gate

## Mandatory Domain Directives
- **Vitest Fast Unit Test Architecture** (`qa-vitest-unit-setup`): Writing isolated unit tests for domain services, Zod schemas, and utilities.
- **Server Action Integration Testing** (`qa-server-action-testing`): Testing Server Actions across valid inputs, invalid Zod payloads, and unauthorized callers.
- **Playwright End-to-End ERP Journeys** (`qa-playwright-e2e-flows`): Automating login, RTL layout switching, product CRUD, and inventory adjustments.
- **Deterministic Prisma Client Mocking** (`qa-prisma-mock-isolation`): Testing business logic with mocked or containerized test databases.
- **Zod Schema Boundary & Fuzz Testing** (`qa-zod-boundary-testing`): Testing edge cases: empty strings, negative numbers, SQL/XSS strings, oversized payloads.
- **RBAC Permission Matrix Testing** (`qa-rbac-authorization-matrix`): Verifying every role (SUPER_ADMIN, COMPANY_ADMIN, ACCOUNTANT, AUDITOR) against protected actions.
- **Cross-Tenant Data Isolation Tests** (`qa-multi-tenant-leak-test`): Proving Company A can never read or mutate Company B records.
- **RTL & LTR Layout Visual Verification** (`qa-rtl-visual-regression`): Asserting proper alignment, overflow behavior, and sidebar direction in Arabic and French.
- **Automated axe-core Accessibility Testing** (`qa-accessibility-axe-audit`): Checking pages for WCAG 2.1 AA violations during Playwright runs.
- **Cursor Pagination Edge-Case Verification** (`qa-cursor-pagination-tests`): Testing first page, middle page, final page, empty results, and deleted cursor items.
- **Accounting & TVA Calculation Verification** (`qa-financial-math-precision`): Testing rounding rules, debit/credit balance equality, and MAD currency totals.
- **Zero-Error TypeScript Compiler Gate (tsc --noEmit)** (`qa-typescript-strict-gate`): Running full typechecking across all source files before completion.
- **ESLint Static Code Quality Gate** (`qa-eslint-static-analysis`): Enforcing zero lint errors and strict React/Next.js rules.
- **Typed Test Data Builders & Factories** (`qa-test-data-factories`): Creating deterministic fixtures for Companies, Users, Products, and Accounts.
- **Database Failure & Error Envelope Testing** (`qa-error-recovery-testing`): Verifying Server Actions return { success: false, error } when Prisma throws.
- **Authentication & Session Expiry E2E Tests** (`qa-auth-flow-e2e`): Testing valid login, invalid password audit logging, and logout redirection.
- **TanStack Table Sorting & Filtering Tests** (`qa-table-sorting-filtering`): Verifying search inputs, column sorting, and pagination controls.
- **Client & Server Form Validation Tests** (`qa-form-validation-ux`): Ensuring clear validation error messages render and clear appropriately.
- **Concurrent Stock Deduction Race Tests** (`qa-concurrency-race-tests`): Simulating simultaneous inventory deductions to verify transaction safety.
- **Prisma Migration & Seed Smoke Testing** (`qa-migration-smoke-test`): Verifying clean migration execution and idempotent seeding from scratch.
- **Mobile, Tablet, and Desktop Viewport Testing** (`qa-responsive-viewport-tests`): Testing sidebar responsiveness and table horizontal scrolling across breakpoints.
- **Webhook Signature & Payload Contract Tests** (`qa-api-webhook-contract`): Testing valid and tampered HMAC signatures on webhook endpoints.
- **Core Web Vitals & Bundle Size Checks** (`qa-performance-lighthouse`): Monitoring LCP, CLS, and client JS bundle footprints.
- **Automated Codebase Security Audit Script** (`qa-security-audit-scanner`): Scanning for 'any' types, missing Zod validations, raw SQL, and hardcoded secrets.
- **Duplicate Submission & Idempotency Testing** (`qa-idempotency-replay-test`): Verifying double-clicks or retried actions do not create duplicate records.
- **Audit Log Completeness Verification** (`qa-audit-log-verification`): Asserting that critical mutations always write a corresponding AuditLog entry.
- **Report Export & Data Import Verification** (`qa-csv-export-import-test`): Testing round-trip accuracy of exported and imported tabular data.
- **Deterministic CI Test Execution** (`qa-ci-test-pipeline`): Running lint, typecheck, and unit tests in fast parallel stages.
- **Structured Pre-Implementation Test Planning** (`qa-pre-feature-test-plan`): Defining acceptance criteria, security cases, and edge cases before coding.
- **Minimal Failing Test Reproduction** (`qa-bug-reproduction-harness`): Writing a regression test before fixing any reported defect.
