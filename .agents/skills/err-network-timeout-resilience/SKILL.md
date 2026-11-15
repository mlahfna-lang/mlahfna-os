---
name: err-network-timeout-resilience
description: >-
  External API Timeout & Circuit Breaker Pattern (Error Handling, Observability & Logging (Sentry, Grafana)). Use this skill when failing fast with clear fallback errors when external services hang.
---

# External API Timeout & Circuit Breaker Pattern

- **Domain**: Error Handling, Observability & Logging (Sentry, Grafana)
- **Standard**: Structured Error Envelope, Correlation IDs, PII Redaction, Sentry Error Tracking, Grafana/Prometheus Metrics

## 1. When to Use It
- Activate this skill whenever failing fast with clear fallback errors when external services hang.
- Apply during architecture design, implementation, code review, and automated security auditing in **Mlahfna OS**.

## 2. Best Practices & Implementation Standards
1. **Strict Type Safety**: Never use `any`. All inputs, outputs, and domain models must use strict TypeScript types and Zod schemas.
2. **Security & Tenant Isolation**: Enforce OWASP controls, RBAC permission checks, and `companyId` multi-tenant scoping on all operations.
3. **Domain Excellence (error-logging)**:
   - Failing fast with clear fallback errors when external services hang.
   - Follow Structured Error Envelope, Correlation IDs, PII Redaction, Sentry Error Tracking, Grafana/Prometheus Metrics.
4. **Verification Checklist**:
   - Validate with `npx tsc --noEmit` and `npm run lint`.
   - Ensure structured error handling (`{ success: false, error: "message" }`) and zero raw database/stack trace leaks.
