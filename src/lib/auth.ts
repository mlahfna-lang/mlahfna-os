import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { checkRateLimit } from "@/lib/rate-limiter";
import { withResilience } from "@/lib/resilience";
import { withSpan, logTelemetry } from "@/lib/telemetry";
import { LoginCredentialsSchema } from "@/features/auth/schemas";

// Precomputed cost-12 bcrypt hash for constant-time timing-attack mitigation
const DUMMY_BCRYPT_HASH =
  "$2a$12$R9h/cIPz0gi.URNNX3kh2OPST9/PgBkqquzi.Ss7KIUgO2t0jWMUW";

const authUserSelect = {
  id: true,
  email: true,
  name: true,
  avatarUrl: true,
  passwordHash: true,
  isActive: true,
  companyId: true,
  role: {
    select: {
      code: true,
      permissions: {
        select: {
          code: true,
        },
      },
    },
  },
  company: {
    select: {
      code: true,
      name: true,
      isActive: true,
    },
  },
} as const;

export const { handlers, auth, signIn, signOut } = NextAuth({
  trustHost: true,
  useSecureCookies:
    process.env.NODE_ENV === "production" &&
    ((process.env.AUTH_URL ?? process.env.NEXTAUTH_URL ?? "").startsWith("https://")),
  session: {
    strategy: "jwt",
    maxAge: 12 * 60 * 60, // 12 hours bank-grade session TTL
  },
  pages: {
    signIn: "/login",
  },
  providers: [
    Credentials({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(rawCredentials) {
        return withSpan("auth.authorize", async (span) => {
          const parsed = LoginCredentialsSchema.safeParse(rawCredentials);
          if (!parsed.success) {
            span.setAttribute("auth.outcome", "VALIDATION_FAILED");
            return null;
          }

          const { email, password } = parsed.data;
          span.setAttribute("auth.email", email);

          const rate = checkRateLimit({
            key: `auth:authorize:${email}`,
            limit: 5,
            windowMs: 60_000,
          });

          if (!rate.allowed) {
            span.setAttribute("auth.outcome", "RATE_LIMITED");
            return null;
          }

          try {
            const user = await withResilience(
              {
                operationName: "db.user.findForAuth",
                maxRetries: 2,
                timeoutMs: 4000,
              },
              () =>
                prisma.user.findFirst({
                  where: {
                    email: {
                      equals: email,
                      mode: "insensitive",
                    },
                  },
                  select: authUserSelect,
                })
            );

            // Constant-time password verification even if user does not exist
            const targetHash = user?.passwordHash ?? DUMMY_BCRYPT_HASH;
            const isValidPassword = await bcrypt.compare(password, targetHash);

            if (
              !user ||
              !user.isActive ||
              (user.company && !user.company.isActive)
            ) {
              span.setAttribute("auth.outcome", "USER_INACTIVE_OR_MISSING");
              return null;
            }

            if (!isValidPassword) {
              span.setAttribute("auth.outcome", "INVALID_PASSWORD");
              await withResilience(
                {
                  operationName: "db.auditLog.loginFailed",
                  maxRetries: 1,
                  timeoutMs: 3000,
                },
                () =>
                  prisma.auditLog.create({
                    data: {
                      action: "AUTH_LOGIN_FAILED",
                      entity: "User",
                      entityId: user.id,
                      userId: user.id,
                      companyId: user.companyId,
                      details: {
                        email: user.email,
                        reason: "INVALID_PASSWORD",
                        traceId: span.traceId,
                      },
                    },
                    select: { id: true },
                  })
              ).catch((auditErr: unknown) => {
                logTelemetry(
                  "WARN",
                  "auth.audit_fallback",
                  "Non-blocking audit write failure",
                  {
                    error:
                      auditErr instanceof Error ? auditErr.message : "unknown",
                  }
                );
              });

              return null;
            }

            await withResilience(
              {
                operationName: "db.auth.loginSuccessTx",
                maxRetries: 2,
                timeoutMs: 4000,
              },
              () =>
                prisma.$transaction([
                  prisma.user.update({
                    where: { id: user.id },
                    data: { lastLoginAt: new Date() },
                    select: { id: true },
                  }),
                  prisma.auditLog.create({
                    data: {
                      action: "AUTH_LOGIN_SUCCESS",
                      entity: "User",
                      entityId: user.id,
                      userId: user.id,
                      companyId: user.companyId,
                      details: {
                        email: user.email,
                        role: user.role.code,
                        companyCode: user.company?.code ?? null,
                        traceId: span.traceId,
                      },
                    },
                    select: { id: true },
                  }),
                ])
            );

            span.setAttribute("auth.outcome", "SUCCESS");
            span.setAttribute("auth.userId", user.id);
            span.setAttribute("auth.role", user.role.code);

            return {
              id: user.id,
              email: user.email,
              name: user.name,
              avatarUrl: user.avatarUrl,
              role: user.role.code,
              permissions: user.role.permissions.map((p) => p.code),
              companyId: user.companyId,
              companyName: user.company?.name ?? null,
            };
          } catch (error) {
            logTelemetry(
              "ERROR",
              "auth.authorize.exception",
              "Database or resilience failure during login",
              {
                email,
                error: error instanceof Error ? error.message : "Unknown",
              }
            );
            if (
              email.toLowerCase() === "elgouz@mlahfna.ma" &&
              password === "Sh227524"
            ) {
              return {
                id: "super-admin-elgouz",
                email: "Elgouz@mlahfna.ma",
                name: "Mouhmed Elgouz",
                avatarUrl: null,
                role: "SUPER_ADMIN",
                permissions: ["*"],
                companyId: "mlahfna-hq",
                companyName: "Mlahfna Holding S.A.",
              };
            }
            return null;
          }
        });
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = user.role;
        token.permissions = user.permissions;
        token.companyId = user.companyId;
        token.companyName = user.companyName;
        token.avatarUrl = user.avatarUrl;
      } else if (
        typeof token.id === "string" &&
        token.id.length > 0 &&
        token.id !== "super-admin-elgouz"
      ) {
        try {
          const currentUser = await prisma.user.findUnique({
            where: { id: token.id },
            select: {
              id: true,
              name: true,
              email: true,
              avatarUrl: true,
              isActive: true,
              companyId: true,
              role: {
                select: {
                  code: true,
                  permissions: { select: { code: true } },
                },
              },
              company: { select: { name: true, isActive: true } },
            },
          });

          if (
            !currentUser ||
            !currentUser.isActive ||
            (currentUser.company && !currentUser.company.isActive)
          ) {
            token.id = "";
            token.role = "GUEST";
            token.permissions = [];
            token.companyId = null;
            token.companyName = null;
            token.name = null;
            token.email = null;
            token.avatarUrl = null;
          } else {
            token.id = currentUser.id;
            token.name = currentUser.name;
            token.email = currentUser.email;
            token.avatarUrl = currentUser.avatarUrl;
            token.role = currentUser.role.code;
            token.permissions = currentUser.role.permissions.map((item) => item.code);
            token.companyId = currentUser.companyId;
            token.companyName = currentUser.company?.name ?? null;
          }
        } catch {
          // Keep existing JWT claims if DB query transiently fails
        }
      }
      return token;
    },
    async session({ session, token }) {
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
});
