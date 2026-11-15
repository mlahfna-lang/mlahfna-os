---
name: nextjs-architect
description: >-
  Use this skill when creating Next.js App Router pages, layouts, Server Components, Client Components, or Server Actions with Zod validation and structured error handling.
---

# Next.js Architect Skill

Follow these architecture patterns when building features in Next.js (App Router).

## 1. Server vs. Client Component Boundaries
- **Server Components by Default**: All pages, layouts, and UI components must be Server Components unless client interactivity is required.
- **Minimal `'use client'` Scope**: Push `'use client'` down to the smallest interactive leaf component (e.g., `<SearchInput />`, `<DeleteButton />`, `<ModalToggle />`) rather than marking entire page views as client components.
- **No `any` Types**: Strictly type all component props, Server Action inputs, and return values.

## 2. Server Actions Pattern (Mutations)
All data mutations (`POST`, `PUT`, `DELETE`) must be implemented as Server Actions—do not create API Route Handlers (`app/api/...`) unless building an external webhook.

Every Server Action must:
1. Validate inputs with **Zod** (`safeParse`).
2. Wrap execution in a `try/catch` block.
3. Return `{ success: true, data }` or `{ success: false, error: "message" }` without throwing raw errors to the client.

```ts
"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";

const CreateProductSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  price: z.number().positive("Price must be greater than 0"),
});

export type ActionResult<T = void> =
  | { success: true; data: T }
  | { success: false; error: string };

export async function createProduct(
  rawInput: unknown
): Promise<ActionResult<{ id: string }>> {
  const parsed = CreateProductSchema.safeParse(rawInput);

  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0]?.message ?? "Invalid input";
    return { success: false, error: firstIssue };
  }

  try {
    const product = await prisma.product.create({
      data: parsed.data,
      select: { id: true },
    });

    revalidatePath("/products");
    return { success: true, data: { id: product.id } };
  } catch (err) {
    console.error("[createProduct] Error:", err);
    return {
      success: false,
      error: "Failed to create product. Please try again.",
    };
  }
}
```

## 3. Consuming Server Actions in Client Components
Handle the `{ success, error }` return object cleanly in client components without relying on uncaught exception boundaries for expected errors:

```tsx
"use client";

import { useTransition, useState } from "react";
import { createProduct } from "./actions";

export function CreateProductForm() {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function handleSubmit(formData: FormData) {
    setError(null);
    startTransition(async () => {
      const result = await createProduct({
        name: String(formData.get("name") ?? ""),
        price: Number(formData.get("price") ?? 0),
      });

      if (!result.success) {
        setError(result.error);
      }
    });
  }

  return (
    <form action={handleSubmit} className="space-y-4">
      {error && <p className="text-sm text-red-600">{error}</p>}
      {/* Form fields */}
      <button type="submit" disabled={isPending}>
        {isPending ? "Saving..." : "Save Product"}
      </button>
    </form>
  );
}
```
