# Cybersecurity Auditing & Penetration Testing (Vulnerability Scanning, Red/Blue Team) — Domain Rules

**Standard**: Static & Dynamic Security Auditing, Secret Scanning, Route Auth Verification, Dependency & Schema Hardening

## Mandatory Domain Directives
- **Source & Git History Secret Scanner** (`aud-secret-scanner`): Scanning all source files for hardcoded API keys, passwords, JWT secrets, and connection strings.
- **Unprotected Route & Server Action Auditor** (`aud-unprotected-route-finder`): Auditing all app/ pages and Server Actions to verify authentication and role checks.
- **Server Action Zod Validation Coverage Audit** (`aud-missing-zod-detector`): Verifying every exported Server Action parses inputs through a Zod schema.
- **Dangerous SQL & Command Sink Scanner** (`aud-raw-sql-sink-scanner`): Scanning for $queryRaw, $executeRaw, eval, child_process.exec, and unsafe sinks.
- **DOM XSS & Unsafe HTML Sink Auditor** (`aud-xss-sink-auditor`): Detecting dangerouslySetInnerHTML, unvalidated href='javascript:', and unsafe innerHTML.
- **Multi-Tenant Query Scoping Auditor** (`aud-tenant-isolation-verifier`): Inspecting Prisma queries to verify companyId filtering on tenant-owned models.
- **Strict TypeScript 'any' & Unsafe Cast Auditor** (`aud-any-type-eliminator`): Detecting explicit 'any' types and enforcing strict type safety.
- **NextAuth Configuration & Cookie Security Audit** (`aud-auth-session-config-audit`): Auditing session maxAge, JWT callbacks, password hashing, and audit logging.
- **npm Dependency Vulnerability & License Audit** (`aud-dependency-cve-audit`): Checking installed packages for known CVEs and insecure versions.
- **Prisma Over-Fetching & Sensitive Field Exposure Audit** (`aud-Select-overfetch-auditor`): Ensuring User queries never select passwordHash into client-reachable payloads.
- **Cross-Site Request Forgery Surface Audit** (`aud-csrf-origin-verification`): Checking state-changing endpoints for CSRF resilience.
- **Simulated Privilege Escalation & RBAC Bypass Audit** (`aud-rbac-bypass-simulation`): Testing whether lower-privileged roles can invoke administrative mutations.
- **Stack Trace & Internal Error Leakage Inspector** (`aud-error-leakage-inspector`): Verifying catch blocks never return raw err.message or stack traces to clients.
- **Unbounded Query & Denial-of-Service Auditor** (`aud-pagination-dos-auditor`): Ensuring all findMany list queries enforce bounded take limits and cursor pagination.
- **.gitignore & Environment File Exposure Check** (`aud-env-gitignore-verifier`): Verifying .env* files are properly ignored and never staged in Git.
- **Dockerfile & Docker Compose Security Audit** (`aud-container-config-audit`): Checking container configurations for exposed ports and default credentials.
- **Brute-Force & Enumeration Surface Audit** (`aud-rate-limit-coverage`): Checking login and registration flows against account enumeration and brute-force attacks.
- **Audit Trail Coverage & Integrity Check** (`aud-audit-log-tamper-check`): Verifying sensitive auth and CRUD operations record immutable AuditLog entries.
- **Client Bundle Server-Secret Leak Audit** (`aud-client-bundle-leak-check`): Ensuring no server-only environment variables or Prisma imports leak into 'use client' files.
- **Automated Security Audit Gate Report** (`aud-comprehensive-security-report`): Running a unified pre-commit security scan across the repository and reporting pass/fail.
