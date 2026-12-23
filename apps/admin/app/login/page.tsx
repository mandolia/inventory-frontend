"use client";

import { useActionState } from "react";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import { useI18n } from "@/i18n/client";
import { login, type FormState } from "@/lib/actions";

export default function LoginPage() {
  const [state, formAction, pending] = useActionState<FormState, FormData>(login, {});
  const { m } = useI18n();

  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <div className="w-full max-w-sm rounded-2xl bg-white p-8 shadow-sm ring-1 ring-gray-200">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-600 font-bold text-white">S</span>
            <span className="text-lg font-bold">{m.common.appTitle}</span>
          </div>
          <LanguageSwitcher />
        </div>
        <h1 className="mt-6 text-xl font-semibold">{m.auth.signIn}</h1>
        <p className="mt-1 text-sm text-gray-500">{m.auth.subtitle}</p>

        <form action={formAction} className="mt-6 space-y-4">
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-700">{m.auth.email}</label>
            <input id="email" name="email" type="email" autoComplete="username" required
              className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200" />
          </div>
          <div>
            <label htmlFor="password" className="block text-sm font-medium text-gray-700">{m.auth.password}</label>
            <input id="password" name="password" type="password" autoComplete="current-password" required
              className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200" />
          </div>
          {state.error && <p className="text-sm text-rose-600">{state.error}</p>}
          <button type="submit" disabled={pending}
            className="w-full rounded-lg bg-indigo-600 px-4 py-2.5 font-semibold text-white hover:bg-indigo-700 disabled:opacity-60">
            {pending ? m.auth.signingIn : m.auth.signIn}
          </button>
        </form>
      </div>
    </div>
  );
}
