# Project Overview & General Rules (mlahfna-os)

## Tech Stack
- Next.js 15 (App Router), TypeScript (strict mode), TailwindCSS, Prisma, PostgreSQL.

## Core Guidelines
1. **Strict TypeScript**: Never use `any`. Define explicit interfaces, types, or infer types from Zod schemas and Prisma generated types (`Prisma.<Model>GetPayload`).
2. **Server-First Architecture**:
   - Default to React Server Components (RSC).
   - Add `'use client'` only at the leaf component level when interactivity (hooks, event listeners, browser APIs) is required.
   - Perform all data mutations via **Server Actions** (`'use server'`). Reserve Route Handlers (`app/api/...`) strictly for external webhooks or third-party callbacks.
3. **Validation & Error Contract**:
   - Validate every Server Action input using **Zod** (`schema.safeParse(...)`).
   - Wrap Server Action logic in `try/catch` and always return a structured response:
     - Success: `{ success: true, data: ... }`
     - Failure: `{ success: false, error: "Descriptive message" }`
   - Never leak raw database or runtime exceptions to the client.
4. **Database & Prisma Discipline**:
   - Use Prisma Client exclusively—no `$queryRaw` or `$executeRaw`.
   - Always scope queries with explicit `select` or `include` to prevent over-fetching.
   - Use **cursor-based pagination** (`cursor`, `take`, `skip: 1`) for large datasets (e.g., Products, Invoices). Never use offset pagination (`skip: page * pageSize`) on large tables.
   - Manage schema changes strictly through `npx prisma migrate dev` (and `npx prisma migrate deploy` in production). Never run `prisma db push` in production.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
