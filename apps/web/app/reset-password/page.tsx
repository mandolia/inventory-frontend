import type { Metadata } from "next";
import { Suspense } from "react";
import AuthCard from "@/components/AuthCard";
import ResetPasswordForm from "@/components/ResetPasswordForm";

export const metadata: Metadata = {
  title: "Choose a new password",
  // The address holds the secret token: don't pass it on to other sites or search engines.
  referrer: "no-referrer",
  robots: { index: false },
};

export default function ResetPasswordPage({ searchParams }: PageProps<"/reset-password">) {
  return (
    <AuthCard title="Choose a new password" subtitle="You will be logged out on all your devices.">
      <Suspense fallback={<div className="h-56 animate-pulse rounded-lg bg-gray-100" />}>
        {searchParams.then(({ token }) => <ResetPasswordForm token={typeof token === "string" ? token : ""} />)}
      </Suspense>
    </AuthCard>
  );
}
