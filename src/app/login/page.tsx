"use client";

import { useState, useTransition, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ShieldAlert, LockKeyhole, Mail, CheckCircle2 } from "lucide-react";
import { authenticateAction } from "@/features/auth/actions";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    startTransition(async () => {
      const callbackUrl = new URLSearchParams(window.location.search).get("callbackUrl");
      const result = await authenticateAction({ email, password, callbackUrl });
      if (!result.success) {
        setError(result.error);
        return;
      }
      router.push(result.data.redirectTo);
      router.refresh();
    });
  }

  return (
    <main
      dir="rtl"
      className="min-h-screen flex items-center justify-center bg-slate-950 text-slate-100 px-4 py-12"
    >
      <div className="w-full max-w-md bg-slate-900/95 border border-slate-800 rounded-2xl shadow-2xl p-8">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 h-12 w-12 rounded-2xl bg-emerald-500/15 border border-emerald-500/40 flex items-center justify-center text-emerald-400">
            <LockKeyhole className="h-6 w-6" aria-hidden="true" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-white">
            نظام ملحفنة القابضة • Mlahfna OS
          </h1>
          <p className="text-xs text-slate-400 mt-2">
            بوابة المحاسبة القانونية المغربية (CGNC / DGI) وإدارة الموارد المؤسسية
          </p>
        </div>

        {error && (
          <div
            role="alert"
            aria-live="assertive"
            className="mb-6 flex items-start gap-3 rounded-xl bg-red-950/70 border border-red-800 px-4 py-3 text-xs text-red-200"
          >
            <ShieldAlert className="h-4 w-4 text-red-400 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5" noValidate>
          <div>
            <label
              htmlFor="email"
              className="block text-xs font-medium text-slate-300 mb-1.5"
            >
              البريد الإلكتروني المهني • Adresse e-mail
            </label>
            <div className="relative">
              <input
                id="email"
                name="email"
                type="email"
                dir="ltr"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="w-full rounded-xl bg-slate-950 border border-slate-800 ps-4 pe-10 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
              <Mail
                className="h-4 w-4 text-slate-500 absolute end-3.5 top-3"
                aria-hidden="true"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="password"
              className="block text-xs font-medium text-slate-300 mb-1.5"
            >
              كلمة المرور • Mot de passe
            </label>
            <input
              id="password"
              name="password"
              type="password"
              dir="ltr"
              autoComplete="current-password"
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••••••"
              className="w-full rounded-xl bg-slate-950 border border-slate-800 px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <button
            type="submit"
            disabled={isPending}
            className="w-full rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 px-4 py-3 text-sm font-semibold text-white transition-colors shadow-lg shadow-emerald-950/50"
          >
            {isPending
              ? "جاري التحقق من الهوية والصلاحيات..."
              : "تسجيل الدخول الآمن • Connexion Zero-Trust"}
          </button>
        </form>

        <p className="mt-5 text-center text-xs text-slate-400">
          ليس لديك حساب؟{" "}
          <Link href="/register" className="font-semibold text-emerald-400 hover:text-emerald-300">
            إنشاء حساب
          </Link>
        </p>

        <div className="mt-6 pt-5 border-t border-slate-800/80 flex items-center justify-between text-[11px] text-slate-400">
          <span className="flex items-center gap-1.5">
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
            حماية ضد هجمات التوقيت و Rate-Limit
          </span>
          <span dir="ltr" className="font-mono text-slate-500">
            CGNC v2026
          </span>
        </div>
      </div>
    </main>
  );
}
