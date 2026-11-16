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
  callbackUrl: z.string().max(2048).optional(),
});
export type LoginCredentials = z.infer<typeof LoginCredentialsSchema>;

export const RegistrationSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().toLowerCase().email().max(254),
  password: z
    .string()
    .min(12)
    .max(72)
    .refine((value) => new TextEncoder().encode(value).length <= 72),
}).strict();
export type RegistrationInput = z.infer<typeof RegistrationSchema>;

export const ProfileUpdateSchema = z.object({
  name: z.string().trim().min(2).max(100),
  avatarUrl: z.union([
    z
      .string()
      .trim()
      .url()
      .max(2048)
      .refine((value) => ["https:", "http:"].includes(new URL(value).protocol)),
    z.literal(""),
  ]),
}).strict();
export type ProfileUpdateInput = z.infer<typeof ProfileUpdateSchema>;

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
