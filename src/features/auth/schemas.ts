import { z } from "zod";

export const LoginCredentialsSchema = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email("صيغة البريد الإلكتروني غير صحيحة / Format d'email invalide")
    .max(254),
  password: z
    .string()
    .min(8, "كلمة المرور يجب أن تتكون من 8 أحرف على الأقل / Mot de passe trop court")
    .max(128),
});
export type LoginCredentials = z.infer<typeof LoginCredentialsSchema>;

export const AuditSnapshotSchema = z.object({
  id: z.string(),
  action: z.string(),
  entity: z.string(),
  createdAt: z.string(),
});
export type AuditSnapshot = z.infer<typeof AuditSnapshotSchema>;

export type ActionResult<T = void> =
  | { success: true; data: T }
  | { success: false; error: string; code?: string };
