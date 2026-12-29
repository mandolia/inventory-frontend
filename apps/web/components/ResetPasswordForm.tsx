"use client";

import Link from "next/link";
import { useState } from "react";
import { PASSWORD_MIN, resetPasswordSchema } from "@shopease/shared";
import { buttonClass } from "@/components/AuthCard";
import AuthField from "@/components/AuthField";
import { resetPassword } from "@/lib/services/auth";
import { endSession } from "@/lib/session";
import { useAuthForm } from "@/lib/useAuthForm";

/** Sets a new password with the token from the emailed link. */
export default function ResetPasswordForm({ token }: { token: string }) {
  const [done, setDone] = useState(false);
  const { errors, loading, onSubmit } = useAuthForm(
    resetPasswordSchema,
    async (values) => {
      await resetPassword(values);
      endSession(); // the old login no longer works
      setDone(true);
    },
    { token },
  );

  if (done) {
    return (
      <div role="status" className="space-y-5">
        <p className="rounded-lg bg-emerald-50 p-4 text-sm text-emerald-700">Your password has been changed.</p>
        <Link href="/login" className={`block text-center ${buttonClass}`}>Log in</Link>
      </div>
    );
  }
  const problem = errors.token ?? errors.form;
  return (
    <>
      <form method="post" onSubmit={onSubmit} className="space-y-5" noValidate>
        <AuthField name="password" label="New password" type="password" autoComplete="new-password"
          placeholder={`At least ${PASSWORD_MIN} characters`} error={errors.password} />
        <AuthField name="confirm" label="Confirm new password" type="password" autoComplete="new-password" placeholder="Repeat password" error={errors.confirm} />
        {problem && <p role="alert" className="text-sm text-rose-600">{problem}</p>}
        <button type="submit" className={buttonClass} disabled={loading}>{loading ? "Saving…" : "Change password"}</button>
      </form>
      <p className="mt-6 text-center text-sm text-gray-600">
        Link not working?{" "}
        <Link href="/forgot-password" className="font-medium text-indigo-600 hover:underline">Request a new one</Link>
      </p>
    </>
  );
}
