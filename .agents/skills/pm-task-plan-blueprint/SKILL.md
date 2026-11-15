---
name: pm-task-plan-blueprint
description: >-
  Mandatory Pre-Execution [TASK PLAN] Blueprint (Autonomous Project Management (WBS, Git Flow, Code Review)). Use this skill when outputting a structured [TASK PLAN] with scope, files, tests, and security checks before coding.
---

# Mandatory Pre-Execution [TASK PLAN] Blueprint

- **Domain**: Autonomous Project Management (WBS, Git Flow, Code Review)
- **Standard**: Task Plan Decomposition, Feature Branch Git Workflow, Conventional Commits, Automated Code Review Checklist

## 1. When to Use It
- Activate this skill whenever outputting a structured [TASK PLAN] with scope, files, tests, and security checks before coding.
- Apply during architecture design, implementation, code review, and automated security auditing in **Mlahfna OS**.

## 2. Best Practices & Implementation Standards
1. **Strict Type Safety**: Never use `any`. All inputs, outputs, and domain models must use strict TypeScript types and Zod schemas.
2. **Security & Tenant Isolation**: Enforce OWASP controls, RBAC permission checks, and `companyId` multi-tenant scoping on all operations.
3. **Domain Excellence (project-management)**:
   - Outputting a structured [TASK PLAN] with scope, files, tests, and security checks before coding.
   - Follow Task Plan Decomposition, Feature Branch Git Workflow, Conventional Commits, Automated Code Review Checklist.
4. **Verification Checklist**:
   - Validate with `npx tsc --noEmit` and `npm run lint`.
   - Ensure structured error handling (`{ success: false, error: "message" }`) and zero raw database/stack trace leaks.
