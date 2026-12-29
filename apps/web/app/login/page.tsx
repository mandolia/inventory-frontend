"use client";

import Link from "next/link";
import { customerLoginSchema } from "@shopease/shared";
import AuthCard, { buttonClass } from "@/components/AuthCard";
import AuthField from "@/components/AuthField";
import LoggedInRedirect from "@/components/LoggedInRedirect";
import { login } from "@/lib/services/auth";
import { startSession } from "@/lib/session";
import { useAuthForm } from "@/lib/useAuthForm";

export default function LoginPage() {
  const { errors, loading, onSubmit } = useAuthForm(customerLoginSchema, async (values) => startSession((await login(values)).data));

  return (
    <AuthCard title="Welcome back" subtitle="Log in to your account.">
      <LoggedInRedirect />
      <form method="post" onSubmit={onSubmit} className="space-y-5" noValidate>
        <AuthField name="email" label="Email" type="email" autoComplete="email" placeholder="you@example.com" error={errors.email} />
        <AuthField name="password" label="Password" type="password" autoComplete="current-password" placeholder="••••••••" error={errors.password}
          aside={<Link href="/forgot-password" className="text-sm text-indigo-600 hover:underline">Forgot password?</Link>} />
        {errors.form && <p role="alert" className="text-sm text-rose-600">{errors.form}</p>}
        <button type="submit" className={buttonClass} disabled={loading}>{loading ? "Logging in…" : "Log In"}</button>
      </form>

      <p className="mt-6 text-center text-sm text-gray-600">
        Don&apos;t have an account?{" "}
        <Link href="/signup" className="font-medium text-indigo-600 hover:underline">Sign up</Link>
      </p>
    </AuthCard>
  );
}
