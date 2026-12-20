"use client";

import { useKeepForm } from "@/lib/useKeepForm";
import { login, type FormState } from "../actions";

export function LoginForm({ next }: { next?: string }) {
  const { state, pending, onSubmit } = useKeepForm<FormState>(login, null);
  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-5">
      <input type="hidden" name="next" value={next ?? ""} />
      <label className="label">Email<input name="email" type="email" autoComplete="username" required className="field" /></label>
      <label className="label">Password<input name="password" type="password" autoComplete="current-password" required className="field" /></label>
      {state && !state.ok && <p role="alert" className="text-sm text-red-300">{state.message}</p>}
      <button disabled={pending} className="btn-gold h-12 disabled:opacity-60">{pending ? "Signing in…" : "Sign in"}</button>
    </form>
  );
}
