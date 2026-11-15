---
name: aud-auth-session-config-audit
description: >-
  NextAuth Configuration & Cookie Security Audit (Cybersecurity Auditing & Penetration Testing (Vulnerability Scanning, Red/Blue Team)). Use this skill when auditing session maxAge, JWT callbacks, password hashing, and audit logging.
---

# NextAuth Configuration & Cookie Security Audit

- **Domain**: Cybersecurity Auditing & Penetration Testing (Vulnerability Scanning, Red/Blue Team)
- **Standard**: Static & Dynamic Security Auditing, Secret Scanning, Route Auth Verification, Dependency & Schema Hardening

## 1. When to Use It
- Activate this skill whenever auditing session maxAge, JWT callbacks, password hashing, and audit logging.
- Apply during architecture design, implementation, code review, and automated security auditing in **Mlahfna OS**.

## 2. Best Practices & Implementation Standards
1. **Strict Type Safety**: Never use `any`. All inputs, outputs, and domain models must use strict TypeScript types and Zod schemas.
2. **Security & Tenant Isolation**: Enforce OWASP controls, RBAC permission checks, and `companyId` multi-tenant scoping on all operations.
3. **Domain Excellence (cybersecurity-audit)**:
   - Auditing session maxAge, JWT callbacks, password hashing, and audit logging.
   - Follow Static & Dynamic Security Auditing, Secret Scanning, Route Auth Verification, Dependency & Schema Hardening.
4. **Verification Checklist**:
   - Validate with `npx tsc --noEmit` and `npm run lint`.
   - Ensure structured error handling (`{ success: false, error: "message" }`) and zero raw database/stack trace leaks.
