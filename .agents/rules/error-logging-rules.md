# Error Handling, Observability & Logging (Sentry, Grafana) — Domain Rules

**Standard**: Structured Error Envelope, Correlation IDs, PII Redaction, Sentry Error Tracking, Grafana/Prometheus Metrics

## Mandatory Domain Directives
- **Unified ActionResult<T> Discriminated Union** (`err-structured-action-result`): Standardizing { success: true, data } | { success: false, error } across all Server Actions.
- **Prisma Known Request Error Mapper (P2002, P2003, P2025)** (`err-prisma-exception-mapper`): Translating Prisma error codes into safe, user-friendly localized messages.
- **Human-Readable Zod Validation Error Formatter** (`err-zod-issue-formatter`): Mapping field-level Zod issues cleanly for form feedback.
- **Log Sanitization & PII/Secret Redaction** (`err-pii-secret-redaction`): Stripping passwords, tokens, and sensitive data before writing any log.
- **End-to-End Request Correlation IDs** (`err-correlation-request-id`): Attaching a traceId to logs and error responses for rapid debugging.
- **Contextual Sentry Error Reporting** (`err-sentry-exception-capture`): Capturing unhandled server and client exceptions with tenant and role tags.
- **Graceful Next.js error.tsx & not-found.tsx Recovery UI** (`err-nextjs-error-boundary-ui`): Rendering user-friendly recovery screens with a retry button.
- **Application Metrics Instrumentation (Counters & Histograms)** (`err-prometheus-metrics-export`): Tracking Server Action latency, error rates, and database query durations.
- **Grafana Dashboards & Error-Spike Alerting** (`err-grafana-alerting-rules`): Alerting when 5xx error rates or latency exceed SLO thresholds.
- **Security & Auth Failure Audit Recording** (`err-audit-failure-recording`): Writing structured AuditLog records whenever authentication or authorization fails.
- **External API Timeout & Circuit Breaker Pattern** (`err-network-timeout-resilience`): Failing fast with clear fallback errors when external services hang.
- **Process-Level Unhandled Rejection Diagnostics** (`err-unhandled-rejection-guard`): Logging fatal async rejections clearly before graceful restart.
- **Deterministic Client Error Feedback** (`err-client-toast-feedback`): Displaying actionable toast or inline alerts whenever result.success is false.
- **Failed Background Job Inspection & Replay** (`err-dead-letter-inspection`): Capturing full context of failed async tasks for safe manual replay.
- **Database Connection Error Handling** (`err-database-connectivity-fallback`): Handling temporary database unavailability without leaking connection strings.
- **Separating Expected Validation Errors from System Bugs** (`err-validation-vs-system-errors`): Avoiding noisy alerts for routine user input mistakes while alerting on system faults.
- **Structured Log Levels (debug, info, warn, error, fatal)** (`err-log-level-hierarchy`): Controlling log verbosity cleanly via environment configuration.
- **Slow Database Query Detection & Logging** (`err-slow-query-logging`): Flagging queries exceeding 250ms for index optimization.
- **Webhook Delivery Failure Logging** (`err-webhook-failure-diagnostics`): Recording status codes and response bodies for failed webhook dispatches.
- **Blameless Incident Postmortem & Regression Tracking** (`err-postmortem-incident-template`): Documenting root cause, impact, and preventive tests after any incident.
