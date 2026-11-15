---
name: pm-performance-budget-tracking
description: >-
  Page Load & Query Count Budgets (Autonomous Project Management (WBS, Git Flow, Code Review)). Use this skill when keeping dashboard and table loads under strict query count limits.
---

# Page Load & Query Count Budgets

- **Domain**: Autonomous Project Management (WBS, Git Flow, Code Review)
- **Standard**: Task Plan Decomposition, Feature Branch Git Workflow, Conventional Commits, Automated Code Review Checklist

## 1. When to Use It
- Activate this skill whenever keeping dashboard and table loads under strict query count limits.
- Apply during architecture design, implementation, code review, and automated security auditing in **Mlahfna OS**.

## 2. Best Practices & Implementation Standards
1. **Strict Type Safety**: Never use `any`. All inputs, outputs, and domain models must use strict TypeScript types and Zod schemas.
2. **Security & Tenant Isolation**: Enforce OWASP controls, RBAC permission checks, and `companyId` multi-tenant scoping on all operations.
3. **Domain Excellence (project-management)**:
   - Keeping dashboard and table loads under strict query count limits.
   - Follow Task Plan Decomposition, Feature Branch Git Workflow, Conventional Commits, Automated Code Review Checklist.
4. **Verification Checklist**:
   - Validate with `npx tsc --noEmit` and `npm run lint`.
   - Ensure structured error handling (`{ success: false, error: "message" }`) and zero raw database/stack trace leaks.
