import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";

export const { handlers, auth, signIn, signOut } = NextAuth({
  session: {
    strategy: "jwt",
    maxAge: 24 * 60 * 60, // 24 hours
  },
  pages: {
    signIn: "/login",
  },
  providers: [
    Credentials({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email", placeholder: "admin@mlahfna.ma" },
        password: { label: "Mot de passe", type: "password" },
      },
      async authorize(credentials) {
        const email = credentials?.email as string | undefined;
        const password = credentials?.password as string | undefined;

        if (!email || !password) {
          return null;
        }

        const user = await prisma.user.findUnique({
          where: { email: email.toLowerCase().trim() },
          include: {
            role: {
              include: {
                permissions: true,
              },
            },
            company: true,
          },
        });

        if (!user || !user.isActive) {
          return null;
        }

        const isValidPassword = await bcrypt.compare(password, user.passwordHash);
        if (!isValidPassword) {
          await prisma.auditLog.create({
            data: {
              action: "AUTH_LOGIN_FAILED",
              entity: "User",
              entityId: user.id,
              userId: user.id,
              companyId: user.companyId,
              details: { email: user.email, reason: "INVALID_PASSWORD" },
            },
          });
          return null;
        }

        // Update lastLoginAt & record AuditLog
        await prisma.$transaction([
          prisma.user.update({
            where: { id: user.id },
            data: { lastLoginAt: new Date() },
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
              },
            },
          }),
        ]);

        return {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role.code,
          permissions: user.role.permissions.map((p) => p.code),
          companyId: user.companyId,
          companyName: user.company?.name ?? null,
        };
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
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
        session.user.role = token.role as string;
        session.user.permissions = (token.permissions as string[]) ?? [];
        session.user.companyId = (token.companyId as string | null) ?? null;
        session.user.companyName = (token.companyName as string | null) ?? null;
      }
      return session;
    },
  },
});
