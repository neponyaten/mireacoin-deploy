"use client";

import { useRouter } from "next/navigation";
import type { FormEvent } from "react";
import { NeonButton } from "@/components/ui/NeonButton";
import { useAppStore } from "@/store/useAppStore";

export function LocalLoginForm({ next }: { next: string }) {
  const router = useRouter();
  const login = useAppStore((state) => state.login);
  const isBusy = useAppStore((state) => state.isBusy);
  const error = useAppStore((state) => state.error);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    try {
      await login({ login: String(form.get("email")), password: String(form.get("password")) });
      router.replace(next);
    } catch {
      // The store exposes the request error in the form.
    }
  }

  return (
    <form onSubmit={submit} className="mt-4 space-y-3">
      <label className="block text-sm text-slate-300">
        Почта MireaCoin
        <input type="email" name="email" autoComplete="username" required className="mt-1 block w-full rounded-xl border border-cyan-200/20 bg-slate-900/60 px-4 py-2" />
      </label>
      <label className="block text-sm text-slate-300">
        Пароль MireaCoin
        <input type="password" name="password" autoComplete="current-password" required className="mt-1 block w-full rounded-xl border border-cyan-200/20 bg-slate-900/60 px-4 py-2" />
      </label>
      {error && <p role="alert" className="text-sm text-red-300">{error}</p>}
      <NeonButton type="submit" disabled={isBusy} className="w-full">{isBusy ? "Входим…" : "Войти"}</NeonButton>
    </form>
  );
}
