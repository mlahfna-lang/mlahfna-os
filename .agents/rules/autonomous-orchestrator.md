# Autonomous Orchestrator & Subagent Workflow (`mlahfna-os`)

## 1. Central Orchestrator Mandate
`project_manager_support` acts as the **Central Autonomous Orchestrator** for `/home/mlahfna/mlahfna-os` (`dash.mlahfna.com` — **MLAHFNA SARL AU**, Laayoune, Morocco). No manual copy-pasting between chat panes is required.

## 2. Sequential Wave Execution (Anti-Overload Protocol)
- Never spawn 8 parallel chats at once.
- Invoke specialist subagents (`databases_specialist`, `frontend_specialist`, `backend_specialist`, `cybersecurity_specialist`, `qa_specialist`) **sequentially in waves** with strict, non-overlapping file locks.
- Within a wave, at most 2 non-overlapping specialists run concurrently (e.g., Wave 1: `databases_specialist` on `prisma/*` + `frontend_specialist` on `src/app/*` and `Sidebar.tsx`).

## 3. Shared State Bus (`TASK_PLAN.md`)
- Every ticket lives in `/home/mlahfna/mlahfna-os/TASK_PLAN.md` with:
  - Ticket ID (`W1-DB`, `W1-FE`, `W2-BE`, `W2-SEC`, `W2-FE`, `W3-QA`)
  - Status: `[TODO]` | `[IN_PROGRESS]` | `[VERIFIED]` | `[BLOCKED]` | `[DONE]`
  - Exact File Locks (subagents MUST NEVER edit files outside their lock)
  - Verification Gate Commands
  - 4-Line Handoff (`[ARTIFACT]`, `[VERIFIED]`, `[INVARIANT_CHECK]`, `[NEXT_AGENT]`)

## 4. Self-Advancing Verification Loop
1. Orchestrator marks Wave N tickets `[IN_PROGRESS]` in `TASK_PLAN.md` and invokes specialist subagents.
2. Specialist subagent executes strictly within its file lock, runs local checks, and reports back with the 4-line handoff.
3. Orchestrator runs the wave-level verification gate (`npx prisma validate`, `npx tsc --noEmit`, `npx vitest run`).
4. If green: mark tickets `[VERIFIED]` in `TASK_PLAN.md`, commit atomically, and **automatically advance** to Wave N+1.
5. If failed: mark `[BLOCKED]` with exact error trace, invoke owning specialist to fix, and re-verify before advancing.

## 5. Mandatory `AGENTS.md` Compliance
- Strict TypeScript (zero `any`, Zod + `Prisma.<Model>GetPayload`).
- Server-First RSC; `'use client'` only on interactive leaves.
- Mutations strictly via `'use server'` Server Actions returning `{ success: true, data } | { success: false, error }`.
- Prisma Client only (zero `$queryRaw` / `$executeRaw`), explicit `select`/`include`, cursor pagination (`cursor`, `take`, `skip: 1`).
- Next.js 16 (`16.4.6`) async `params`/`searchParams` (`await params`).
