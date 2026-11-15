---
name: sec-owasp-integrity-failures
description: >-
  OWASP A08: Software & Data Integrity Verification (Application Security (OWASP Top 10, XSS, CSRF, Auth, Rate Limiting, RBAC)). Use this skill when verifying webhook signatures, CSRF origins, and serialization safety.
---

# OWASP A08: Software & Data Integrity Verification

- **Domain**: Application Security (OWASP Top 10, XSS, CSRF, Auth, Rate Limiting, RBAC)
- **Standard**: OWASP ASVS v4.0, OWASP Top 10 (2021/2025), NextAuth v5 JWT/Session Hardening, RBAC + Permission Matrix

## 1. When to Use It
- Activate this skill whenever verifying webhook signatures, CSRF origins, and serialization safety.
- Apply during architecture design, implementation, code review, and automated security auditing in **Mlahfna OS**.

## 2. Best Practices & Implementation Standards
1. **Strict Type Safety**: Never use `any`. All inputs, outputs, and domain models must use strict TypeScript types and Zod schemas.
2. **Security & Tenant Isolation**: Enforce OWASP controls, RBAC permission checks, and `companyId` multi-tenant scoping on all operations.
3. **Domain Excellence (security)**:
   - Verifying webhook signatures, CSRF origins, and serialization safety.
   - Follow OWASP ASVS v4.0, OWASP Top 10 (2021/2025), NextAuth v5 JWT/Session Hardening, RBAC + Permission Matrix.
4. **Verification Checklist**:
   - Validate with `npx tsc --noEmit` and `npm run lint`.
   - Ensure structured error handling (`{ success: false, error: "message" }`) and zero raw database/stack trace leaks.
