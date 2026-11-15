# Autonomous Project Management (WBS, Git Flow, Code Review) — Domain Rules

**Standard**: Task Plan Decomposition, Feature Branch Git Workflow, Conventional Commits, Automated Code Review Checklist

## Mandatory Domain Directives
- **Mandatory Pre-Execution [TASK PLAN] Blueprint** (`pm-task-plan-blueprint`): Outputting a structured [TASK PLAN] with scope, files, tests, and security checks before coding.
- **Isolated Feature Branch Git Workflow** (`pm-git-feature-branching`): Creating dedicated feat/* or fix/* branches for each micro-task.
- **Work Breakdown Structure (WBS) Micro-Tasking** (`pm-wbs-micro-task-splitting`): Decomposing complex ERP modules into testable, sequential micro-tasks.
- **Semantic Conventional Commits Standard** (`pm-conventional-commits`): Writing clear feat:, fix:, refactor:, test:, sec: commit messages.
- **Strict Definition of Done (DoD) Gate** (`pm-definition-of-done`): Requiring lint pass, tsc --noEmit pass, security audit pass, and clean UI before closing a task.
- **Self-Review Architectural & Security Checklist** (`pm-automated-code-review`): Reviewing every diff for strict typing, RSC boundaries, Zod schemas, and tenant scoping.
- **Third-Party Dependency Evaluation** (`pm-dependency-risk-assessment`): Preferring minimal, well-maintained libraries and zero-dependency primitives.
- **Schema-First Vertical Slice Delivery** (`pm-schema-first-development`): Designing Prisma schema + migration -> Zod contract -> Server Action -> UI.
- **Proactive Technical Debt Elimination** (`pm-technical-debt-register`): Refactoring legacy filenames, missing types, and dead code immediately.
- **Phase & Milestone Release Readiness Verification** (`pm-release-readiness-checklist`): Verifying all phase deliverables work cohesively end-to-end.
- **Lightweight Architecture Decision Records (ADR)** (`pm-architecture-decision-records`): Documenting key technical trade-offs and design choices.
- **Financial & Data Integrity Risk Matrix** (`pm-risk-mitigation-matrix`): Prioritizing safeguards around authentication, inventory, and accounting.
- **Atomic Incremental Git Commits** (`pm-incremental-commits`): Keeping commits focused and reversible.
- **One-Command Developer Onboarding** (`pm-environment-setup-automation`): Ensuring seed scripts, migrations, and dev servers work out of the box.
- **Cross-Module Contract Alignment** (`pm-cross-module-integration`): Ensuring Products, Inventory, POS, and Accounting share consistent domain types.
- **Bilingual UI Terminology Consistency** (`pm-localization-completeness`): Maintaining consistent Arabic and French business terminology across screens.
- **Page Load & Query Count Budgets** (`pm-performance-budget-tracking`): Keeping dashboard and table loads under strict query count limits.
- **Threat Modeling During Task Planning** (`pm-security-first-planning`): Identifying auth, tenant, and validation requirements before writing code.
- **Living Codebase & Rules Documentation** (`pm-documentation-maintenance`): Keeping AGENTS.md, rules, and skills synchronized with the architecture.
- **Autonomous Build & Lint Error Resolution** (`pm-autonomous-self-healing`): Automatically diagnosing and fixing compiler or lint issues before handoff.
