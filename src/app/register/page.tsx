"use client";

import { useState, useTransition, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LockKeyhole, Mail, ShieldAlert, UserRound } from "lucide-react";

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    startTransition(async () => {
      try {
        const response = await fetch("/api/auth/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name, email, password }),
        });
        if (!response.ok) {
          const result: { error?: string } = await response.json();
          setError(result.error ?? "Registration could not be completed.");
          return;
        }
        router.push("/login?registered=1");
      } catch {
        setError("Registration is temporarily unavailable. Please try again.");
      }
    });
  }

  return (
    <main
      dir="rtl"
      className="flex min-h-screen items-center justify-center bg-slate-950 px-4 py-12 text-slate-100"
    >
      <section className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900/95 p-8 shadow-2xl">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl border border-emerald-500/40 bg-emerald-500/15 text-emerald-400">
            <UserRound className="h-6 w-6" aria-hidden="true" />
          </div>
          <h1 className="text-2xl font-bold text-white">إنشاء حساب • Create account</h1>
          <p className="mt-2 text-sm text-slate-400">
            يسجل الحساب الجديد بصلاحيات مستخدم عادية.
          </p>
        </div>

        {error && (
          <div role="alert" className="mb-5 flex gap-2 rounded-xl border border-red-800 bg-red-950/70 px-4 py-3 text-sm text-red-200">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-red-400" aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <label className="block text-sm text-slate-300">
            الاسم الكامل
            <input
              name="name"
              autoComplete="name"
              required
              minLength={2}
              maxLength={100}
              value={name}
              onChange={(event) => setName(event.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-800 bg-slate-950 px-4 py-2.5 text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </label>

          <label className="block text-sm text-slate-300">
            البريد الإلكتروني • Email
            <span className="relative mt-1.5 block">
              <input
                name="email"
                type="email"
                dir="ltr"
                autoComplete="email"
                required
                maxLength={254}
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                className="w-full rounded-xl border border-slate-800 bg-slate-950 px-4 py-2.5 pe-10 text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
              <Mail className="absolute end-3.5 top-3 h-4 w-4 text-slate-500" aria-hidden="true" />
            </span>
          </label>

          <label className="block text-sm text-slate-300">
            كلمة المرور • Password
            <span className="relative mt-1.5 block">
              <input
                name="password"
                type="password"
                dir="ltr"
                autoComplete="new-password"
                required
                minLength={12}
                maxLength={72}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className="w-full rounded-xl border border-slate-800 bg-slate-950 px-4 py-2.5 pe-10 text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
              <LockKeyhole className="absolute end-3.5 top-3 h-4 w-4 text-slate-500" aria-hidden="true" />
            </span>
            <span className="mt-1 block text-xs text-slate-500">استخدم 12 حرفاً على الأقل.</span>
          </label>

          <button
            type="submit"
            disabled={isPending}
            className="w-full rounded-xl bg-emerald-600 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-emerald-950/50 transition-colors hover:bg-emerald-500 disabled:opacity-50"
          >
            {isPending ? "جاري إنشاء الحساب..." : "إنشاء حساب"}
          </button>
        </form>

        <p className="mt-6 border-t border-slate-800 pt-5 text-center text-sm text-slate-400">
          لديك حساب؟{" "}
          <Link href="/login" className="font-semibold text-emerald-400 hover:text-emerald-300">
            تسجيل الدخول
          </Link>
        </p>
      </section>
    </main>
  );
}
