# Next.js & Prisma Development Rules

## Tech Stack
- Next.js 15 (App Router), TypeScript (strict mode), TailwindCSS, Prisma, PostgreSQL.

## Coding Standards
- **NO `any` types**: Always use strict TypeScript typing.
- **Server Components by default**: Use `'use client'` ONLY when absolutely necessary (e.g., hooks, browser APIs).
- **Server Actions**: Use Server Actions for all data mutations (POST, PUT, DELETE). Do not create API routes unless strictly needed for webhooks.
- **Validation**: Every Server Action MUST use Zod for input validation.
- **Error Handling**: Use `try/catch` blocks and return `{ success: false, error: "message" }` instead of throwing raw errors to the client.

## Prisma & Database
- **No raw SQL**: Always use the Prisma Client for database operations.
- **Query Optimization**: Use `select` or `include` to fetch only the fields you need. Avoid `SELECT *` implicitly.
- **Pagination**: Always use cursor-based pagination for large lists (e.g., Products, Invoices), never offset pagination.
- **Migrations**: Never use `prisma db push` in production. Always generate a migration file using `npx prisma migrate dev`.
