---
name: be-webhook-route-handlers
description: >-
  Signed Webhook Route Handlers (Backend Engineering (Server Actions, API Design, Node.js, Redis)). Use this skill when verifying HMAC signatures on external webhooks (Meta, Payment, Delivery).
---

# Signed Webhook Route Handlers

- **Domain**: Backend Engineering (Server Actions, API Design, Node.js, Redis)
- **Standard**: Next.js Server Actions, Zod Validation, Structured Result Envelope, Redis Caching, Idempotency

## 1. When to Use It
- Activate this skill whenever verifying HMAC signatures on external webhooks (Meta, Payment, Delivery).
- Apply during architecture design, implementation, code review, and automated security auditing in **Mlahfna OS**.

## 2. Best Practices & Implementation Standards
1. **Strict Type Safety**: Never use `any`. All inputs, outputs, and domain models must use strict TypeScript types and Zod schemas.
2. **Security & Tenant Isolation**: Enforce OWASP controls, RBAC permission checks, and `companyId` multi-tenant scoping on all operations.
3. **Domain Excellence (backend)**:
   - Verifying HMAC signatures on external webhooks (Meta, Payment, Delivery).
   - Follow Next.js Server Actions, Zod Validation, Structured Result Envelope, Redis Caching, Idempotency.
4. **Verification Checklist**:
   - Validate with `npx tsc --noEmit` and `npm run lint`.
   - Ensure structured error handling (`{ success: false, error: "message" }`) and zero raw database/stack trace leaks.
