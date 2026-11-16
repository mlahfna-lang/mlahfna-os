"use client";

import { useState, useTransition, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { updateProfileAction } from "@/features/auth/actions";

interface ProfileFormProps {
  name: string;
  avatarUrl: string;
}

export function ProfileForm({ name: initialName, avatarUrl: initialAvatarUrl }: ProfileFormProps) {
  const router = useRouter();
  const [name, setName] = useState(initialName);
  const [avatarUrl, setAvatarUrl] = useState(initialAvatarUrl);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage(null);
    setError(null);
    startTransition(async () => {
      const result = await updateProfileAction({ name, avatarUrl });
      if (!result.success) {
        setError(result.error);
        return;
      }
      setName(result.data.name);
      setAvatarUrl(result.data.avatarUrl ?? "");
      setMessage("تم تحديث الملف الشخصي بنجاح.");
      router.refresh();
    });
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-5 rounded-2xl border border-white/10 bg-white/[0.04] p-6 shadow-2xl backdrop-blur-xl"
    >
      <label className="block text-sm text-slate-300">
        الاسم الكامل
        <input
          name="name"
          required
          minLength={2}
          maxLength={100}
          autoComplete="name"
          value={name}
          onChange={(event) => setName(event.target.value)}
          className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950/80 px-4 py-2.5 text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
        />
      </label>

      <label className="block text-sm text-slate-300">
        رابط الصورة الشخصية
        <input
          name="avatarUrl"
          type="url"
          inputMode="url"
          maxLength={2048}
          dir="ltr"
          value={avatarUrl}
          onChange={(event) => setAvatarUrl(event.target.value)}
          placeholder="https://example.com/avatar.jpg"
          className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950/80 px-4 py-2.5 text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
        />
        <span className="mt-1 block text-xs text-slate-500">
          اترك الحقل فارغاً لإزالة الصورة.
        </span>
      </label>

      {error && <p role="alert" className="text-sm text-red-300">{error}</p>}
      {message && <p role="status" className="text-sm text-emerald-300">{message}</p>}

      <button
        type="submit"
        disabled={isPending}
        className="rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-emerald-500 disabled:opacity-50"
      >
        {isPending ? "جاري الحفظ..." : "حفظ التغييرات"}
      </button>
    </form>
  );
}
