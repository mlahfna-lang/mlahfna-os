// Backward-compatible re-export. Server-only (pulls in Prisma) — never import from src/proxy.ts.
export { handlers, auth, signIn, signOut } from "@/auth";
