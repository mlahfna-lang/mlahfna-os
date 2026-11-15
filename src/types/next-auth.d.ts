import { DefaultSession } from "next-auth";

declare module "next-auth" {
  interface User {
    id: string;
    email: string;
    name: string;
    role: string;
    permissions: string[];
    companyId?: string | null;
    companyName?: string | null;
  }

  interface Session {
    user: {
      id: string;
      role: string;
      permissions: string[];
      companyId?: string | null;
      companyName?: string | null;
    } & DefaultSession["user"];
  }
}
