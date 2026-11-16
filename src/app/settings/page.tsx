import { redirect } from "next/navigation";
import { requireAuth } from "@/lib/rbac";
import { prisma } from "@/lib/prisma";
import { ProfileForm } from "@/features/auth/components/ProfileForm";

export default async function SettingsPage() {
  const guard = await requireAuth("settingsPage", 60);
  if (!guard.ok) {
    redirect("/login?callbackUrl=%2Fsettings");
  }

  const user = await prisma.user.findUnique({
    where: { id: guard.user.id },
    select: { name: true, email: true, avatarUrl: true },
  });

  if (!user) {
    redirect("/login");
  }

  return (
    <section className="mx-auto max-w-3xl space-y-6">
      <header>
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-emerald-400">
          Account
        </p>
        <h1 className="mt-2 text-2xl font-bold text-white">
          الملف الشخصي والإعدادات
        </h1>
        <p className="mt-2 text-sm text-slate-400">{user.email}</p>
      </header>
      <ProfileForm name={user.name} avatarUrl={user.avatarUrl ?? ""} />
    </section>
  );
}
