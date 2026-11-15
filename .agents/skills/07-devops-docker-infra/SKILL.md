---
name: 07-devops-docker-infra
description: "DevOps, Docker, Redis & Infrastructure — Enforced by 🧠 The Chief Architect & 🥷 The QA Assassin"
---

# DevOps, Docker, Redis & Infrastructure
**Enforcing Council Persona:** 🧠 The Chief Architect & 🥷 The QA Assassin

## 20 Strict Council Rules
1. Containerize PostgreSQL (`postgres:16-alpine`) and Redis (`redis:7-alpine`) via `docker-compose.yml`.
2. Configure explicit container `healthcheck` probes (`pg_isready` for Postgres, `redis-cli ping` for Redis).
3. Persist database and cache state using named Docker volumes (`postgres_data`, `redis_data`).
4. Enable Redis append-only persistence (`redis-server --appendonly yes`).
5. Parameterize ports and credentials in `docker-compose.yml` using `.env` defaults.
6. Use `restart: unless-stopped` on infrastructure containers to survive host reboots.
7. Ensure `prisma7.config.ts` loads `.env` via `dotenv/config` for CLI migrations and seeds.
8. Provide standardized npm scripts (`db:generate`, `db:migrate`, `db:seed`, `db:studio`, `docker:up`, `docker:down`).
9. Keep generated Prisma client output (`src/generated/prisma`) deterministic and regenerated on schema change.
10. Verify TypeScript compilation (`npx tsc --noEmit`) and ESLint (`npm run lint`) before every release.
11. Isolate development, staging, and production secrets in environment variables.
12. Never expose PostgreSQL or Redis ports to public interfaces in production deployments.
13. Ensure graceful shutdown (`prisma.$disconnect()`) in CLI scripts and workers.
14. Maintain reproducible dependency trees with locked versions in `package-lock.json`.
15. Monitor database connection limits and pool timeouts.
16. Support zero-downtime schema migrations by avoiding destructive column drops without deprecation phases.
17. Automate database seeding so fresh environments initialize Super Admin and CGNC in one command.
18. Log container startup and migration status clearly.
19. Enforce Node.js LTS compatibility across build and runtime environments.
20. Keep Docker images minimal using Alpine variants.
