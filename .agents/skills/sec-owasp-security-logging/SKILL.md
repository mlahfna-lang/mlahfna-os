---
name: sec-owasp-security-logging
description: >-
  OWASP A09: Security Audit Logging & Alerting (Application Security (OWASP Top 10, XSS, CSRF, Auth, Rate Limiting, RBAC)). Use this skill when logging failed logins, privilege changes, and sensitive exports to AuditLog.
---

# OWASP A09: Security Audit Logging & Alerting

- **Domain**: Application Security (OWASP Top 10, XSS, CSRF, Auth, Rate Limiting, RBAC)
- **Standard**: OWASP ASVS v4.0, OWASP Top 10 (2021/2025), NextAuth v5 JWT/Session Hardening, RBAC + Permission Matrix

## 1. When to Use It
- Activate this skill whenever logging failed logins, privilege changes, and sensitive exports to AuditLog.
- Apply during architecture design, implementation, code review, and automated security auditing in **Mlahfna OS**.

## 2. Best Practices & Implementation Standards
1. **Strict Type Safety**: Never use `any`. All inputs, outputs, and domain models must use strict TypeScript types and Zod schemas.
2. **Security & Tenant Isolation**: Enforce OWASP controls, RBAC permission checks, and `companyId` multi-tenant scoping on all operations.
3. **Domain Excellence (security)**:
   - Logging failed logins, privilege changes, and sensitive exports to AuditLog.
   - Follow OWASP ASVS v4.0, OWASP Top 10 (2021/2025), NextAuth v5 JWT/Session Hardening, RBAC + Permission Matrix.
4. **Verification Checklist**:
   - Validate with `npx tsc --noEmit` and `npm run lint`.
   - Ensure structured error handling (`{ success: false, error: "message" }`) and zero raw database/stack trace leaks.
