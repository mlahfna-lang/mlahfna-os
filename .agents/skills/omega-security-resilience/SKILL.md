---
name: omega-security-resilience
description: >-
  Enforces OMEGA-1 Zero-Trust Security, Sliding-Window Rate Limiting, Circuit Breakers with Exponential Backoff, OpenTelemetry Tracing, and Strict Zod-Inferred Type Discipline (no interfaces).
---

# Skill: OMEGA-1 Zero-Trust Security & Chaos Resilience

## 1. Type Discipline (No `interface` for Data Models)
- **Strict Zod Inference**: Define runtime schemas using `z.object(...)` and infer static types via `export type Model = z.infer<typeof ModelSchema>;`.
- **Forbidden**: Never use `interface` for data models or `any` anywhere in the codebase.

## 2. Zero-Trust Server Action Contract
Every Server Action (`"use server"`) MUST execute in this exact sequence:
1. **OpenTelemetry Span**: Wrap execution in `withSpan("action.name", async (span) => ...)`.
2. **Rate Limiting**: Enforce IP/User sliding-window rate limits via `rateLimitOrThrow(key, config)` before touching the database.
3. **Authentication & RBAC**: Verify active session and permissions via `requireAuth()` / `requirePermission("module:action")` (except public auth endpoints which still enforce strict IP + identifier rate limiting).
4. **Zod Validation**: Parse inputs with `schema.safeParse(rawInput)`.
5. **Resilient Execution**: Wrap DB and external I/O in `withResilience(() => ...)` (Circuit Breaker + Exponential Backoff with Jitter).
6. **Structured Result**: Always return `{ success: true, data }` or `{ success: false, error, code }`—never leak stack traces or raw Prisma errors.

## 3. Timing-Attack Prevention in Authentication
- Always run a constant-time dummy `bcrypt.compare(password, DUMMY_BCRYPT_HASH)` when a user email does not exist or is inactive so attackers cannot enumerate valid accounts via response latency.
