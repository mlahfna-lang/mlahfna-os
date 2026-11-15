# Application Security (OWASP Top 10, XSS, CSRF, Auth, Rate Limiting, RBAC) — Domain Rules

**Standard**: OWASP ASVS v4.0, OWASP Top 10 (2021/2025), NextAuth v5 JWT/Session Hardening, RBAC + Permission Matrix

## Mandatory Domain Directives
- **OWASP A01: Broken Access Control Prevention** (`sec-owasp-broken-access`): Enforcing server-side RBAC and tenant ownership checks on every action and route.
- **OWASP A02: Cryptographic Failures & Bcrypt Hashing** (`sec-owasp-crypto-failures`): Hashing passwords with bcrypt (cost >= 12) and encrypting sensitive secrets at rest.
- **OWASP A03: Injection Defense (Prisma + Zod)** (`sec-owasp-injection-defense`): Combining strict Zod validation with parameterized Prisma queries.
- **OWASP A04: Threat Modeling & Secure Design** (`sec-owasp-insecure-design`): Enforcing business logic invariants and abuse-case limits by design.
- **OWASP A05: Security Headers & CSP Hardening** (`sec-owasp-security-misconfig`): Configuring Content-Security-Policy, HSTS, X-Frame-Options, and nosniff.
- **OWASP A06: Dependency Vulnerability Governance** (`sec-owasp-vulnerable-deps`): Auditing npm lockfiles and pinning secure package versions.
- **OWASP A07: NextAuth v5 Session & Credential Hardening** (`sec-owasp-auth-hardening`): Mitigating brute force, session fixation, and credential stuffing.
- **OWASP A08: Software & Data Integrity Verification** (`sec-owasp-integrity-failures`): Verifying webhook signatures, CSRF origins, and serialization safety.
- **OWASP A09: Security Audit Logging & Alerting** (`sec-owasp-security-logging`): Logging failed logins, privilege changes, and sensitive exports to AuditLog.
- **OWASP A10: Server-Side Request Forgery (SSRF) Defense** (`sec-owasp-ssrf-prevention`): Allowlisting outbound URLs and blocking private CIDR ranges.
- **Cross-Site Scripting (XSS) Prevention** (`sec-xss-output-encoding`): Eliminating dangerouslySetInnerHTML and sanitizing any user-supplied URLs.
- **CSRF Protection for Server Actions & Cookies** (`sec-csrf-server-actions`): Enforcing SameSite=Lax/Strict, HttpOnly, Secure cookies, and Origin verification.
- **Granular Role & Permission Enforcement** (`sec-rbac-permission-guard`): Checking module:action permissions (e.g., products:write, accounting:manage).
- **Authentication & Mutation Rate Limiting** (`sec-rate-limiting-auth`): Throttling repeated login attempts and sensitive mutations per IP and user.
- **Zero Hardcoded Secrets & Env Isolation** (`sec-secret-leak-prevention`): Keeping credentials strictly in untracked .env files and server-only modules.
- **Insecure Direct Object Reference (IDOR) Prevention** (`sec-idor-tenant-check`): Scoping all findUnique/update/delete calls by both id AND session.user.companyId.
- **Mass Assignment Prevention via Explicit DTOs** (`sec-mass-assignment-defense`): Whitelisting exact fields in Zod schemas so users cannot inject roleId or companyId.
- **NIST 800-63B Password Policy Enforcement** (`sec-password-policy-nist`): Requiring strong minimum length, complexity, and breached-password checks.
- **Short-Lived JWT & Session Revocation Check** (`sec-jwt-token-rotation`): Validating user.isActive and role changes against current session claims.
- **Secure File Upload Inspection** (`sec-file-upload-validation`): Validating magic bytes, stripping path traversal, and storing outside web root.
- **Safe Client Error Redaction** (`sec-error-message-redaction`): Masking stack traces, Prisma error codes, and SQL details from client responses.
- **Next.js Middleware Route Protection** (`sec-route-middleware-guard`): Redirecting unauthenticated users away from protected ERP routes at the edge.
- **Server-Only Module Poisoning Protection** (`sec-server-only-boundary`): Preventing database clients and secrets from ever being imported into Client Components.
- **Clickjacking Defense (frame-ancestors 'none')** (`sec-clickjacking-frame-ancestors`): Preventing UI redressing attacks on financial approval screens.
- **Progressive Account Lockout & Cooldown** (`sec-Account-lockout-policy`): Delaying repeated failed login attempts and recording security audit events.
- **Vertical & Horizontal Privilege Escalation Defense** (`sec-privilege-escalation-guard`): Preventing non-super-admins from assigning elevated roles.
- **Strict CORS Policy for External Endpoints** (`sec-cors-strict-origin`): Restricting cross-origin access to explicitly trusted domains.
- **PII & Financial Data Minimization** (`sec-pii-data-minimization`): Exposing only minimum necessary personal and fiscal fields in responses.
- **Webhook Timestamp & Nonce Replay Protection** (`sec-webhook-replay-defense`): Rejecting stale webhook payloads outside a 5-minute tolerance window.
- **Pre-Commit Automated Security Gate** (`sec-security-regression-checklist`): Scanning diffs for exposed secrets, missing Zod schemas, and unprotected routes.
