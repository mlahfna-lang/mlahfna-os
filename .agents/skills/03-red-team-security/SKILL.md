---
name: 03-red-team-security
description: "Red Team Security & Zero-Trust RBAC — Enforced by 🛡️ The Red Team Hacker"
---

# Red Team Security & Zero-Trust RBAC
**Enforcing Council Persona:** 🛡️ The Red Team Hacker

## 20 Strict Council Rules
1. Enforce deny-by-default RBAC: if a permission is not explicitly granted to the user's role, access is denied.
2. Hash all passwords with `bcryptjs` using at least 12 salt rounds; never log plaintext passwords.
3. Validate credentials with Zod before querying the database to block malformed payload injection.
4. Use generic authentication error messages (`"Identifiants invalides"`) to prevent user enumeration attacks.
5. Record both `AUTH_LOGIN_SUCCESS` and `AUTH_LOGIN_FAILED` events in `AuditLog` with timestamp and actor context.
6. Verify `user.isActive` on authentication and session refresh so revoked accounts lose access.
7. Sign JWTs using a strong secret (`AUTH_SECRET` / `NEXTAUTH_SECRET`) stored exclusively in `.env`.
8. Never expose `passwordHash` in any Prisma query returned to UI components or API responses.
9. Protect against Cross-Site Request Forgery (CSRF) using NextAuth built-in CSRF tokens and SameSite cookies.
10. Enforce Content Security Policy (CSP) and security headers (`X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`).
11. Prevent Insecure Direct Object References (IDOR) by checking `entity.companyId === session.user.companyId`.
12. Prevent privilege escalation: a user cannot assign a role containing permissions they do not possess.
13. Protect system roles (`isSystem: true`, e.g., `SUPER_ADMIN`) from deletion or unauthorized modification.
14. Validate redirect URLs after login to only allow relative internal paths (prevent Open Redirect attacks).
15. Strip unknown keys from incoming JSON objects using Zod `.strict()` or `.strip()`.
16. Audit all permission and role changes with before/after snapshots in `AuditLog.details`.
17. Ensure `.env` files are listed in `.gitignore` and never committed to version control.
18. Limit session lifetime (`maxAge: 86400` / 24h) for financial ERP operations.
19. Guard against timing attacks in credential verification by always executing constant-time comparison.
20. Treat client-side RBAC hiding as UX only; always re-verify permissions on the server.
