---
name: do-k8s-deployment-manifests
description: >-
  Kubernetes Deployment, HPA & PDB Manifests (DevOps & Infrastructure (Docker, CI/CD, GitHub Actions, Nginx, K8s)). Use this skill when configuring rolling updates, resource requests/limits, and pod disruption budgets.
---

# Kubernetes Deployment, HPA & PDB Manifests

- **Domain**: DevOps & Infrastructure (Docker, CI/CD, GitHub Actions, Nginx, K8s)
- **Standard**: Multi-Stage Dockerfiles, Docker Compose, GitHub Actions CI/CD, Nginx Reverse Proxy, Kubernetes Readiness

## 1. When to Use It
- Activate this skill whenever configuring rolling updates, resource requests/limits, and pod disruption budgets.
- Apply during architecture design, implementation, code review, and automated security auditing in **Mlahfna OS**.

## 2. Best Practices & Implementation Standards
1. **Strict Type Safety**: Never use `any`. All inputs, outputs, and domain models must use strict TypeScript types and Zod schemas.
2. **Security & Tenant Isolation**: Enforce OWASP controls, RBAC permission checks, and `companyId` multi-tenant scoping on all operations.
3. **Domain Excellence (devops)**:
   - Configuring rolling updates, resource requests/limits, and pod disruption budgets.
   - Follow Multi-Stage Dockerfiles, Docker Compose, GitHub Actions CI/CD, Nginx Reverse Proxy, Kubernetes Readiness.
4. **Verification Checklist**:
   - Validate with `npx tsc --noEmit` and `npm run lint`.
   - Ensure structured error handling (`{ success: false, error: "message" }`) and zero raw database/stack trace leaks.
