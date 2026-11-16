import { z } from "zod";
import { auth } from "@/lib/auth";
import { checkRateLimit } from "@/lib/rate-limiter";
import { logTelemetry } from "@/lib/telemetry";

export const PermissionCodeSchema = z.enum([
  "system:admin",
  "companies:read",
  "companies:write",
  "companies:delete",
  "users:read",
  "users:write",
  "users:delete",
  "roles:read",
  "roles:write",
  "accounting:read",
  "accounting:write",
  "audit:read",
]);
export type PermissionCode = z.infer<typeof PermissionCodeSchema>;

export const AuthenticatedUserSchema = z.object({
  id: z.string().min(1),
  email: z.string().email(),
  name: z.string(),
  role: z.string().min(1),
  permissions: z.array(z.string()),
  companyId: z.string().nullable(),
  companyName: z.string().nullable(),
});
export type AuthenticatedUser = z.infer<typeof AuthenticatedUserSchema>;

export type GuardResult<T> =
  | { ok: true; user: T }
  | { ok: false; error: string; code: "UNAUTHORIZED" | "FORBIDDEN" | "RATE_LIMITED" };

export function hasPermission(
  userPermissions: readonly string[],
  required: PermissionCode
): boolean {
  return (
    userPermissions.includes("system:admin") || userPermissions.includes(required)
  );
}

export function hasRole(userRole: string, allowedRoles: readonly string[]): boolean {
  return allowedRoles.includes(userRole);
}

export async function requireAuth(
  actionName: string,
  rateLimitMax = 60
): Promise<GuardResult<AuthenticatedUser>> {
  const session = await auth();
  if (!session?.user) {
    logTelemetry("SECURITY", actionName, "Unauthenticated access attempt");
    return {
      ok: false,
      error: "غير مصرح بالوصول. يرجى تسجيل الدخول أولاً. / Session expirée.",
      code: "UNAUTHORIZED",
    };
  }

  const parsedUser = AuthenticatedUserSchema.safeParse({
    id: session.user.id,
    email: session.user.email,
    name: session.user.name ?? "",
    role: session.user.role,
    permissions: session.user.permissions,
    companyId: session.user.companyId,
    companyName: session.user.companyName,
  });

  if (!parsedUser.success) {
    logTelemetry("SECURITY", actionName, "Malformed session token payload");
    return {
      ok: false,
      error: "جلسة غير صالحة. يرجى إعادة تسجيل الدخول. / Session invalide.",
      code: "UNAUTHORIZED",
    };
  }

  const rate = checkRateLimit({
    key: `action:${actionName}:user:${parsedUser.data.id}`,
    limit: rateLimitMax,
    windowMs: 60_000,
  });

  if (!rate.allowed) {
    return {
      ok: false,
      error: `تم تجاوز الحد المسموح للطلبات. حاول بعد ${rate.retryAfterSeconds} ثانية.`,
      code: "RATE_LIMITED",
    };
  }

  return { ok: true, user: parsedUser.data };
}

export async function requireRole(
  actionName: string,
  allowedRoles: readonly string[],
  rateLimitMax = 60
): Promise<GuardResult<AuthenticatedUser>> {
  const authResult = await requireAuth(actionName, rateLimitMax);
  if (!authResult.ok) {
    return authResult;
  }

  if (!hasRole(authResult.user.role, allowedRoles)) {
    logTelemetry("SECURITY", actionName, "RBAC role denied", {
      userId: authResult.user.id,
      role: authResult.user.role,
      allowedRoles: allowedRoles.join(","),
    });
    return {
      ok: false,
      error: "ليس لديك الصلاحية الكافية لتنفيذ هذا الإجراء. / Accès refusé (RBAC).",
      code: "FORBIDDEN",
    };
  }

  return authResult;
}

export async function requirePermission(
  actionName: string,
  permission: PermissionCode,
  rateLimitMax = 60
): Promise<GuardResult<AuthenticatedUser>> {
  const authResult = await requireAuth(actionName, rateLimitMax);
  if (!authResult.ok) {
    return authResult;
  }

  if (!hasPermission(authResult.user.permissions, permission)) {
    logTelemetry("SECURITY", actionName, "RBAC permission denied", {
      userId: authResult.user.id,
      role: authResult.user.role,
      requiredPermission: permission,
    });
    return {
      ok: false,
      error: "ليس لديك الصلاحية الكافية لتنفيذ هذا الإجراء. / Accès refusé (RBAC).",
      code: "FORBIDDEN",
    };
  }

  return authResult;
}
