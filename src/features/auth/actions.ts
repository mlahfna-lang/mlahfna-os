"use server";

import { AuthError } from "next-auth";
import { headers } from "next/headers";
import { signIn, signOut } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { checkRateLimit } from "@/lib/rate-limiter";
import { requireAuth, requirePermission, type AuthenticatedUser } from "@/lib/rbac";
import { withResilience } from "@/lib/resilience";
import { withSpan } from "@/lib/telemetry";
import {
  LoginCredentialsSchema,
  ProfileUpdateSchema,
  type ActionResult,
  type AuditSnapshot,
} from "@/features/auth/schemas";
import { revalidatePath } from "next/cache";

async function resolveClientIp(): Promise<string> {
  try {
    const hdrs = await headers();
    const forwarded = hdrs.get("x-forwarded-for");
    if (forwarded) {
      return forwarded.split(",")[0]?.trim() || "unknown-ip";
    }
    return hdrs.get("x-real-ip") ?? "local-ip";
  } catch {
    return "local-ip";
  }
}

export async function authenticateAction(
  rawInput: unknown
): Promise<ActionResult<{ redirectTo: string }>> {
  return withSpan("action.authenticate", async (span) => {
    const clientIp = await resolveClientIp();
    span.setAttribute("client.ip", clientIp);

    const ipRate = checkRateLimit({
      key: `action:authenticate:ip:${clientIp}`,
      limit: 10,
      windowMs: 60_000,
    });

    if (!ipRate.allowed) {
      return {
        success: false,
        error: `تم حظر المحاولات المتكررة مؤقتاً. يرجى الانتظار ${ipRate.retryAfterSeconds} ثانية. / Trop de tentatives (${ipRate.retryAfterSeconds}s).`,
        code: "RATE_LIMITED",
      };
    }

    const parsed = LoginCredentialsSchema.safeParse(rawInput);
    if (!parsed.success) {
      const firstIssue =
        parsed.error.issues[0]?.message ??
        "بيانات الدخول غير صالحة / Données invalides";
      return {
        success: false,
        error: firstIssue,
        code: "VALIDATION_ERROR",
      };
    }

    try {
      await signIn("credentials", {
        email: parsed.data.email,
        password: parsed.data.password,
        redirect: false,
      });

      span.setAttribute("auth.status", "AUTHENTICATED");
      const callbackUrl = parsed.data.callbackUrl;
      const redirectTo =
        callbackUrl?.startsWith("/") &&
        !callbackUrl.startsWith("//") &&
        !callbackUrl.includes("\\") &&
        !callbackUrl.startsWith("/login")
          ? callbackUrl
          : "/dashboard";
      return {
        success: true,
        data: { redirectTo },
      };
    } catch (error) {
      if (error instanceof AuthError) {
        return {
          success: false,
          error:
            "البريد الإلكتروني أو كلمة المرور غير صحيحة / Identifiants invalides.",
          code: "INVALID_CREDENTIALS",
        };
      }

      return {
        success: false,
        error:
          "تعذر الاتصال بخادم المصادقة حالياً. يرجى المحاولة لاحقاً. / Service d'authentification indisponible.",
        code: "INTERNAL_ERROR",
      };
    }
  });
}

export async function signOutAction(): Promise<ActionResult<{ signedOut: boolean }>> {
  return withSpan("action.signOut", async (span) => {
    const guard = await requireAuth("signOutAction", 20);
    if (!guard.ok) {
      return { success: false, error: guard.error, code: guard.code };
    }

    span.setAttribute("user.id", guard.user.id);

    try {
      await withResilience(
        { operationName: "db.auditLog.logout", maxRetries: 1, timeoutMs: 2500 },
        () =>
          prisma.auditLog.create({
            data: {
              action: "AUTH_LOGOUT",
              entity: "User",
              entityId: guard.user.id,
              userId: guard.user.id,
              companyId: guard.user.companyId,
              details: { email: guard.user.email, traceId: span.traceId },
            },
            select: { id: true },
          })
      );
    } catch {
      // Non-blocking audit log on sign-out
    }

    try {
      await signOut({ redirect: false });
      return { success: true, data: { signedOut: true } };
    } catch {
      return {
        success: false,
        error: "حدث خطأ أثناء تسجيل الخروج / Erreur lors de la déconnexion.",
      };
    }
  });
}

export async function updateProfileAction(
  rawInput: unknown
): Promise<ActionResult<{ name: string; avatarUrl: string | null }>> {
  const parsed = ProfileUpdateSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      success: false,
      error: "بيانات الملف الشخصي غير صالحة / Informations de profil invalides.",
      code: "VALIDATION_ERROR",
    };
  }

  const guard = await requireAuth("updateProfileAction", 20);
  if (!guard.ok) {
    return { success: false, error: guard.error, code: guard.code };
  }

  const avatarUrl = parsed.data.avatarUrl || null;
  try {
    const updatedUser = await prisma.$transaction(async (transaction) => {
      const currentUser = await transaction.user.findUnique({
        where: { id: guard.user.id },
        select: { name: true, avatarUrl: true },
      });
      if (!currentUser) {
        throw new Error("Authenticated user no longer exists.");
      }

      const user = await transaction.user.update({
        where: { id: guard.user.id },
        data: { name: parsed.data.name, avatarUrl },
        select: { id: true, name: true, avatarUrl: true },
      });

      await transaction.auditLog.create({
        data: {
          action: "USER_PROFILE_UPDATED",
          entity: "User",
          entityId: user.id,
          userId: user.id,
          companyId: guard.user.companyId,
          details: {
            before: {
              name: currentUser.name,
              avatarUrl: currentUser.avatarUrl,
            },
            after: { name: user.name, avatarUrl: user.avatarUrl },
          },
        },
        select: { id: true },
      });

      return user;
    });

    revalidatePath("/settings");
    revalidatePath("/", "layout");
    return {
      success: true,
      data: { name: updatedUser.name, avatarUrl: updatedUser.avatarUrl },
    };
  } catch {
    return {
      success: false,
      error: "تعذر تحديث الملف الشخصي حالياً / Impossible de mettre à jour le profil.",
      code: "UPDATE_FAILED",
    };
  }
}

export async function getSystemSecuritySnapshotAction(): Promise<
  ActionResult<{
    user: AuthenticatedUser;
    cgncAccountsCount: number;
    recentAuditLogs: AuditSnapshot[];
  }>
> {
  return withSpan("action.getSystemSecuritySnapshot", async () => {
    const guard = await requirePermission(
      "getSystemSecuritySnapshotAction",
      "accounting:read",
      60
    );
    if (!guard.ok) {
      return { success: false, error: guard.error, code: guard.code };
    }

    try {
      const [cgncAccountsCount, logs] = await withResilience(
        {
          operationName: "db.securitySnapshot.query",
          maxRetries: 2,
          timeoutMs: 4000,
        },
        () =>
          Promise.all([
            prisma.account.count({
              where: guard.user.companyId
                ? { companyId: guard.user.companyId, isActive: true }
                : { isActive: true },
            }),
            prisma.auditLog.findMany({
              where: guard.user.companyId
                ? { companyId: guard.user.companyId }
                : {},
              orderBy: { createdAt: "desc" },
              take: 5,
              select: {
                id: true,
                action: true,
                entity: true,
                createdAt: true,
              },
            }),
          ])
      );

      return {
        success: true,
        data: {
          user: guard.user,
          cgncAccountsCount,
          recentAuditLogs: logs.map((l) => ({
            id: l.id,
            action: l.action,
            entity: l.entity,
            createdAt: l.createdAt.toISOString(),
          })),
        },
      };
    } catch {
      return {
        success: false,
        error:
          "تعذر تحميل بيانات النظام المحاسبي حالياً / Impossible de charger les données système.",
        code: "DB_UNAVAILABLE",
      };
    }
  });
}
