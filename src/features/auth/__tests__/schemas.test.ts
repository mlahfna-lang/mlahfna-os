import { describe, expect, it } from "vitest";
import {
  ProfileUpdateSchema,
  RegistrationSchema,
} from "@/features/auth/schemas";

describe("authentication input schemas", () => {
  it("rejects attempts to provide a registration role", () => {
    const result = RegistrationSchema.safeParse({
      name: "Test User",
      email: "  TEST@EXAMPLE.COM ",
      password: "A-long-password-123",
      role: "SUPER_ADMIN",
    });

    expect(result.success).toBe(false);
  });

  it("accepts normalized email with a bcrypt-compatible password", () => {
    const result = RegistrationSchema.safeParse({
      name: "Test User",
      email: "  TEST@EXAMPLE.COM ",
      password: "A-long-password-123",
    });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.email).toBe("test@example.com");
    }
  });

  it("rejects passwords that exceed bcrypt's UTF-8 byte limit", () => {
    expect(
      RegistrationSchema.safeParse({
        name: "Test User",
        email: "test@example.com",
        password: "é".repeat(37),
      }).success
    ).toBe(false);
  });

  it("rejects avatar URLs with non-web protocols", () => {
    expect(
      ProfileUpdateSchema.safeParse({
        name: "Test User",
        avatarUrl: "javascript:alert(1)",
      }).success
    ).toBe(false);
  });
});
