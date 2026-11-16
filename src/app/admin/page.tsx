import { notFound } from "next/navigation";
import { requirePermission } from "@/lib/rbac";

export default async function AdminPage() {
  const guard = await requirePermission("adminPage", "system:admin");
  if (!guard.ok) {
    notFound();
  }

  return (
    <section className="space-y-3 rounded-2xl border border-white/10 bg-white/[0.04] p-6 backdrop-blur-xl">
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-emerald-400">
        Administration
      </p>
      <h1 className="text-2xl font-bold text-white">لوحة الإدارة</h1>
      <p className="text-sm text-slate-400">
        تم التحقق من صلاحيات إدارة النظام على الخادم.
      </p>
    </section>
  );
}
