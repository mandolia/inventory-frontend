"use client";

import Link from "next/link";
import { PASSWORD_MIN, signupSchema } from "@shopease/shared";
import AuthCard, { buttonClass } from "@/components/AuthCard";
import AuthField from "@/components/AuthField";
import LoggedInRedirect from "@/components/LoggedInRedirect";
import { signup } from "@/lib/services/auth";
import { startSession } from "@/lib/session";
import { useAuthForm } from "@/lib/useAuthForm";

export default function SignupPage() {
  const { errors, loading, onSubmit } = useAuthForm(signupSchema, async (values) => startSession((await signup(values)).data));

  return (
    <AuthCard title="Create an account" subtitle="Join us and start shopping.">
      <LoggedInRedirect />
      <form method="post" onSubmit={onSubmit} className="space-y-5" noValidate>
        <AuthField name="name" label="Full name" autoComplete="name" placeholder="Your name" error={errors.name} />
        <AuthField name="email" label="Email" type="email" autoComplete="email" placeholder="you@example.com" error={errors.email} />
        <AuthField name="password" label="Password" type="password" autoComplete="new-password"
          placeholder={`At least ${PASSWORD_MIN} characters`} error={errors.password} />
        <AuthField name="confirm" label="Confirm password" type="password" autoComplete="new-password" placeholder="Repeat password" error={errors.confirm} />
        {errors.form && <p role="alert" className="text-sm text-rose-600">{errors.form}</p>}
        <button type="submit" className={buttonClass} disabled={loading}>{loading ? "Creating account…" : "Sign Up"}</button>
      </form>

      <p className="mt-6 text-center text-sm text-gray-600">
        Already have an account?{" "}
        <Link href="/login" className="font-medium text-indigo-600 hover:underline">Log in</Link>
      </p>
    </AuthCard>
  );
}
