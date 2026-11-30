import type { NextAuthConfig } from "next-auth";

/**
 * Edge-safe Auth.js configuration.
 *
 * Imported by `src/proxy.ts`. MUST NOT import Prisma, bcrypt, telemetry,
 * or any other Node.js-only module. Database-backed logic (Credentials
 * `authorize`, JWT revalidation, audit logging) lives in `src/auth.ts`.
 */
export const authConfig = {
  trustHost: true,
  useSecureCookies:
    process.env.NODE_ENV === "production" &&
    (process.env.AUTH_URL ?? process.env.NEXTAUTH_URL ?? "").startsWith(
      "https://"
    ),
  session: {
    strategy: "jwt",
    maxAge: 12 * 60 * 60, // 12 hours bank-grade session TTL
  },
  pages: {
    signIn: "/login",
  },
  // Credentials provider requires Prisma + bcrypt → registered in src/auth.ts.
  providers: [],
  callbacks: {
    authorized({ auth }) {
      return Boolean(auth?.user?.id);
    },
    jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = user.role;
        token.permissions = user.permissions;
        token.companyId = user.companyId;
        token.companyName = user.companyName;
        token.avatarUrl = user.avatarUrl;
      }
      return token;
    },
    session({ session, token }) {
      if (session.user) {
        session.user.id = typeof token.id === "string" ? token.id : "";
        session.user.name = typeof token.name === "string" ? token.name : "";
        session.user.email = typeof token.email === "string" ? token.email : "";
        session.user.image =
          typeof token.avatarUrl === "string" ? token.avatarUrl : null;
        session.user.avatarUrl =
          typeof token.avatarUrl === "string" ? token.avatarUrl : null;
        session.user.role = typeof token.role === "string" ? token.role : "GUEST";
        session.user.permissions = Array.isArray(token.permissions)
          ? token.permissions.filter((p): p is string => typeof p === "string")
          : [];
        session.user.companyId =
          typeof token.companyId === "string" ? token.companyId : null;
        session.user.companyName =
          typeof token.companyName === "string" ? token.companyName : null;
      }
      return session;
    },
  },
} satisfies NextAuthConfig;

export default authConfig;
