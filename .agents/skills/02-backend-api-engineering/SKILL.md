---
name: 02-backend-api-engineering
description: "Backend API Engineering & Server Actions — Enforced by 🧠 The Chief Architect & 🛡️ The Red Team Hacker"
---

# Backend API Engineering & Server Actions
**Enforcing Council Persona:** 🧠 The Chief Architect & 🛡️ The Red Team Hacker

## 20 Strict Council Rules
1. Validate 100% of incoming payloads (body, query params, headers, credentials) using strict `zod` schemas.
2. Authenticate every API Route Handler and Server Action via `auth()` from `@/auth` before executing business logic.
3. Authorize every action against the user's RBAC permissions using `hasPermission()` / `requirePermission()`.
4. Return standardized JSON error envelopes (`{ error, code }`) with appropriate HTTP status codes (400, 401, 403, 404, 409, 422, 500).
5. Never leak stack traces, SQL queries, or Prisma internal error codes (`P2002`, etc.) directly to the browser.
6. Normalize email inputs (`.trim().toLowerCase()`) before querying or persisting.
7. Scope every database query by `companyId` from the authenticated session unless the user holds `system:admin`.
8. Make all write operations idempotent or protected by unique constraints.
9. Log security-relevant mutations and failures to the `AuditLog` table within the same Prisma transaction.
10. Enforce strict payload size limits on API endpoints to prevent memory exhaustion.
11. Use HTTP `POST`/`PATCH`/`DELETE` appropriately and reject mutated state on `GET` requests.
12. Set `Cache-Control: no-store` on sensitive financial and authentication API responses.
13. Sanitize string fields against XSS and HTML injection before storage.
14. Verify target entity existence and tenant ownership before performing updates or deletions (anti-IDOR).
15. Use structured server logging with timestamp, actor ID, action name, and correlation context.
16. Handle external service timeouts (Redis, webhooks) gracefully with bounded retries and circuit breaking.
17. Separate pure domain calculation logic from HTTP transport so it can be unit-tested independently.
18. Ensure pagination parameters (`page`, `pageSize`) are coerced to positive integers and capped at `pageSize <= 100`.
19. Reject deactivated users (`isActive === false`) immediately even if they hold a non-expired JWT.
20. Enforce strict TypeScript return types on all data-fetching and action functions.
