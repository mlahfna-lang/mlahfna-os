---
name: prisma-expert
description: >-
  Use this skill when designing Prisma schemas, writing database queries, implementing cursor-based pagination, optimizing queries with select/include, or running Prisma migrations in mlahfna-os.
---

# Prisma Expert Skill

Follow these procedures and patterns whenever working with Prisma and PostgreSQL in this project.

## 1. Strict Query Rules
- **No Raw SQL**: Never use `$queryRaw`, `$queryRawUnsafe`, `$executeRaw`, or `$executeRawUnsafe`. Express all queries and mutations through the typed Prisma Client API.
- **Explicit Field Selection**: Avoid fetching entire rows by default. Always pass `select` (or `include` with nested `select`) to fetch only the columns required by the UI or action:

```ts
const product = await prisma.product.findUnique({
  where: { id: productId },
  select: {
    id: true,
    name: true,
    price: true,
    category: {
      select: { id: true, name: true },
    },
  },
});
```

## 2. Cursor-Based Pagination Pattern
Never use offset pagination (`skip: (page - 1) * limit`) for large collections such as Products or Invoices. Always implement cursor-based pagination:

```ts
export async function getProductsCursor(params: {
  cursor?: string;
  limit?: number;
}) {
  const limit = Math.min(params.limit ?? 20, 100);

  const items = await prisma.product.findMany({
    take: limit + 1, // Fetch one extra item to determine if there is a next page
    ...(params.cursor
      ? {
          cursor: { id: params.cursor },
          skip: 1, // Skip the cursor item itself
        }
      : {}),
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      name: true,
      price: true,
      createdAt: true,
    },
  });

  let nextCursor: string | null = null;
  if (items.length > limit) {
    const nextItem = items.pop();
    nextCursor = nextItem!.id;
  }

  return {
    items,
    nextCursor,
  };
}
```

## 3. Type Safety with Prisma Payloads
Instead of using `any` or manually duplicating model types, derive exact payload types matching your `select` or `include` clauses using `Prisma.<Model>GetPayload`:

```ts
import { Prisma } from "@prisma/client";

const invoiceSelect = {
  id: true,
  total: true,
  status: true,
  customer: {
    select: { id: true, name: true },
  },
} satisfies Prisma.InvoiceSelect;

export type InvoiceSummary = Prisma.InvoiceGetPayload<{
  select: typeof invoiceSelect;
}>;
```

## 4. Schema Changes & Migrations Workflow
1. Edit `prisma/schema.prisma`.
2. Always generate and apply a versioned migration in development:
   ```bash
   npx prisma migrate dev --name <descriptive_migration_name>
   ```
3. **Never** use `prisma db push` for production or shared branches. For production deployments, always use:
   ```bash
   npx prisma migrate deploy
   ```
4. Validate the schema before running migrations:
   ```bash
   npx prisma validate
   ```
