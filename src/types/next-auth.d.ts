import { DefaultSession } from "next-auth";

declare module "next-auth" {
  interface User {
    id: string;
    email: string;
    name: string;
    avatarUrl: string | null;
    role: string;
    permissions: string[];
    companyId?: string | null;
    companyName?: string | null;
  }

  interface Session {
    user: {
      id: string;
      avatarUrl: string | null;
      role: string;
      permissions: string[];
      companyId?: string | null;
      companyName?: string | null;
    } & DefaultSession["user"];
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id?: string;
    avatarUrl?: string | null;
    role?: string;
    permissions?: string[];
    companyId?: string | null;
    companyName?: string | null;
  }
}
