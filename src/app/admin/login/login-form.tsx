"use client";

import { useActionState } from "react";
import { login } from "@/server/admin-actions";

export function LoginForm() {
  const [error, action, pending] = useActionState(login, null);
  const input = "mt-1 block w-full border bg-white px-3 py-2";
  return (
    <form action={action} className="grid gap-4 border bg-white p-6 shadow-sm">
      <label className="text-sm font-medium">Email address<input name="email" type="email" autoComplete="username" required className={input} /></label>
      <label className="text-sm font-medium">Password<input name="password" type="password" autoComplete="current-password" required className={input} /></label>
      {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
      <button type="submit" disabled={pending} className="bg-primary px-4 py-2.5 font-semibold text-primary-foreground disabled:opacity-50">{pending ? "Signing in…" : "Sign in"}</button>
    </form>
  );
}
