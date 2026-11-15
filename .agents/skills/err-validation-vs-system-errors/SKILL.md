---
name: err-validation-vs-system-errors
description: >-
  Separating Expected Validation Errors from System Bugs (Error Handling, Observability & Logging (Sentry, Grafana)). Use this skill when avoiding noisy alerts for routine user input mistakes while alerting on system faults.
---

# Separating Expected Validation Errors from System Bugs

- **Domain**: Error Handling, Observability & Logging (Sentry, Grafana)
- **Standard**: Structured Error Envelope, Correlation IDs, PII Redaction, Sentry Error Tracking, Grafana/Prometheus Metrics

## 1. When to Use It
- Activate this skill whenever avoiding noisy alerts for routine user input mistakes while alerting on system faults.
- Apply during architecture design, implementation, code review, and automated security auditing in **Mlahfna OS**.

## 2. Best Practices & Implementation Standards
1. **Strict Type Safety**: Never use `any`. All inputs, outputs, and domain models must use strict TypeScript types and Zod schemas.
2. **Security & Tenant Isolation**: Enforce OWASP controls, RBAC permission checks, and `companyId` multi-tenant scoping on all operations.
3. **Domain Excellence (error-logging)**:
   - Avoiding noisy alerts for routine user input mistakes while alerting on system faults.
   - Follow Structured Error Envelope, Correlation IDs, PII Redaction, Sentry Error Tracking, Grafana/Prometheus Metrics.
4. **Verification Checklist**:
   - Validate with `npx tsc --noEmit` and `npm run lint`.
   - Ensure structured error handling (`{ success: false, error: "message" }`) and zero raw database/stack trace leaks.
