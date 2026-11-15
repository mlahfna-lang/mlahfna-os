# DevOps & Infrastructure (Docker, CI/CD, GitHub Actions, Nginx, K8s) — Domain Rules

**Standard**: Multi-Stage Dockerfiles, Docker Compose, GitHub Actions CI/CD, Nginx Reverse Proxy, Kubernetes Readiness

## Mandatory Domain Directives
- **Multi-Stage Next.js Standalone Dockerfile** (`do-docker-multistage-nextjs`): Building minimal, non-root production container images for Next.js.
- **Docker Compose Local & Staging Stack** (`do-docker-compose-stack`): Orchestrating PostgreSQL, Redis, and Next.js with healthchecks and volumes.
- **GitHub Actions Lint, Typecheck & Test Pipeline** (`do-github-actions-ci`): Running automated quality and security checks on every pull request.
- **Nginx TLS 1.3 Reverse Proxy & Compression** (`do-nginx-reverse-proxy`): Configuring Nginx with HTTP/2, Brotli/Gzip, rate limiting, and security headers.
- **Automated Prisma Migrate Deploy in CD** (`do-prisma-migration-cd`): Running npx prisma migrate deploy safely before rolling out new app containers.
- **Kubernetes Deployment, HPA & PDB Manifests** (`do-k8s-deployment-manifests`): Configuring rolling updates, resource requests/limits, and pod disruption budgets.
- **Non-Root Container & Read-Only Filesystem Hardening** (`do-container-nonroot-hardening`): Running Node.js containers as unprivileged UID/GID with dropped capabilities.
- **Automated Encrypted PostgreSQL Backups** (`do-postgres-automated-backups`): Scheduling pg_dump backups with retention policies and restore testing.
- **Blue-Green & Rolling Zero-Downtime Deployments** (`do-zero-downtime-rollout`): Ensuring seamless releases without dropping active user requests.
- **Environment Secrets & Vault Injection** (`do-secrets-management`): Injecting production secrets securely without baking them into Docker layers.
- **Redis AOF/RDB Persistence & Memory Tuning** (`do-redis-persistence-config`): Configuring maxmemory-policy and persistence for cache and queue stability.
- **Automated Let's Encrypt TLS Certificate Renewal** (`do-ssl-certbot-automation`): Managing HTTPS certificates and OCSP stapling.
- **Docker BuildKit Cache Optimization** (`do-docker-layer-caching`): Caching npm dependencies and Prisma generation for sub-minute builds.
- **Docker & VPC Internal Network Segmentation** (`do-network-segmentation`): Isolating PostgreSQL and Redis on internal networks unreachable from the public internet.
- **Structured JSON Container Logging** (`do-log-aggregation-stdout`): Emitting 12-factor structured logs to stdout for centralized collection.
- **Container CPU, Memory & Disk Monitoring** (`do-resource-monitoring-prometheus`): Tracking infrastructure saturation and setting proactive alerts.
- **Infrastructure Disaster Recovery Runbook** (`do-disaster-recovery-runbook`): Documenting step-by-step RTO/RPO recovery procedures.
- **Immutable Static Asset Caching (_next/static)** (`do-cdn-static-caching`): Setting long-lived Cache-Control headers for hashed static assets.
- **PgBouncer Connection Pooling for High Concurrency** (`do-database-connection-pooling`): Multiplexing PostgreSQL connections across scaled app instances.
- **Declarative GitOps Deployment Workflow** (`do-gitops-argocd-workflow`): Syncing cluster state deterministically from versioned manifests.
- **Host Firewall & SSH Hardening** (`do-firewall-ufw-hardening`): Restricting host ingress strictly to ports 80/443 and hardened SSH.
- **Container Image Tagging & Digest Pinning** (`do-artifact-registry-signing`): Tagging images with immutable Git SHAs and verifying digests.
- **Dev/Staging/Prod Environment Parity** (`do-staging-environment-parity`): Eliminating configuration drift across deployment stages.
- **Scheduled Maintenance & Cleanup Jobs** (`do-cron-scheduled-maintenance`): Running expired session cleanup and report archival jobs reliably.
- **k6 Load & Stress Testing** (`do-load-testing-k6`): Benchmarking throughput and p99 latency under peak ERP traffic.
- **Instant Deployment Rollback Procedure** (`do-rollback-automation`): Reverting application versions safely when health checks fail.
- **CI Dependency & Build Cache Acceleration** (`do-dependency-cache-ci`): Speeding up GitHub Actions workflows with deterministic lockfile caching.
- **Self-Hosted MinIO / S3 Object Storage** (`do-minio-s3-storage-setup`): Configuring bucket policies, lifecycle rules, and backups for documents.
- **Process Supervision & Auto-Restart Policies** (`do-systemd-service-supervision`): Ensuring services recover automatically from unexpected crashes.
- **Semantic Versioning & Automated Changelogs** (`do-release-semver-changelog`): Generating structured release notes from conventional commits.
