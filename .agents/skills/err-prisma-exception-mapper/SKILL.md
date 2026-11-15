---
name: err-prisma-exception-mapper
description: >-
  Prisma Known Request Error Mapper (P2002, P2003, P2025) (Error Handling, Observability & Logging (Sentry, Grafana)). Use this skill when translating Prisma error codes into safe, user-friendly localized messages.
---

# Prisma Known Request Error Mapper (P2002, P2003, P2025)

- **Domain**: Error Handling, Observability & Logging (Sentry, Grafana)
- **Standard**: Structured Error Envelope, Correlation IDs, PII Redaction, Sentry Error Tracking, Grafana/Prometheus Metrics

## 1. When to Use It
- Activate this skill whenever translating Prisma error codes into safe, user-friendly localized messages.
- Apply during architecture design, implementation, code review, and automated security auditing in **Mlahfna OS**.

## 2. Best Practices & Implementation Standards
1. **Strict Type Safety**: Never use `any`. All inputs, outputs, and domain models must use strict TypeScript types and Zod schemas.
2. **Security & Tenant Isolation**: Enforce OWASP controls, RBAC permission checks, and `companyId` multi-tenant scoping on all operations.
3. **Domain Excellence (error-logging)**:
   - Translating Prisma error codes into safe, user-friendly localized messages.
   - Follow Structured Error Envelope, Correlation IDs, PII Redaction, Sentry Error Tracking, Grafana/Prometheus Metrics.
4. **Verification Checklist**:
   - Validate with `npx tsc --noEmit` and `npm run lint`.
   - Ensure structured error handling (`{ success: false, error: "message" }`) and zero raw database/stack trace leaks.
