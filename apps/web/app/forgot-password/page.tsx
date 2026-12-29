"use client";

import Link from "next/link";
import { useState } from "react";
import { forgotPasswordSchema } from "@shopease/shared";
import AuthCard, { buttonClass } from "@/components/AuthCard";
import AuthField from "@/components/AuthField";
import { forgotPassword } from "@/lib/services/auth";
import { useAuthForm } from "@/lib/useAuthForm";

export default function ForgotPasswordPage() {
  const [sentTo, setSentTo] = useState("");
  const { errors, loading, onSubmit } = useAuthForm(forgotPasswordSchema, async (values) => {
    await forgotPassword(values);
    setSentTo(values.email);
  });

  return (
    <AuthCard title="Forgot your password?" subtitle="Enter your email and we'll send you a link to reset it.">
      {sentTo ? (
        <div role="status" className="rounded-lg bg-emerald-50 p-4 text-sm text-emerald-700">
          If an account exists for <strong className="break-all">{sentTo}</strong>, a reset link has been sent. It works for 1 hour.
          Check your spam folder too.
        </div>
      ) : (
        <form method="post" onSubmit={onSubmit} className="space-y-5" noValidate>
          <AuthField name="email" label="Email" type="email" autoComplete="email" placeholder="you@example.com" error={errors.email} />
          {errors.form && <p role="alert" className="text-sm text-rose-600">{errors.form}</p>}
          <button type="submit" className={buttonClass} disabled={loading}>{loading ? "Sending…" : "Send Reset Link"}</button>
        </form>
      )}

      <p className="mt-6 text-center text-sm text-gray-600">
        Remembered it?{" "}
        <Link href="/login" className="font-medium text-indigo-600 hover:underline">Back to login</Link>
      </p>
    </AuthCard>
  );
}
