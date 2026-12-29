import { Suspense } from "react";
import AccountGuard from "@/components/AccountGuard";
import AccountNav from "@/components/AccountNav";

export default function AccountLayout({ children }: LayoutProps<"/account">) {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold text-gray-900">My account</h1>
      <div className="mt-6 grid gap-8 md:grid-cols-[12rem_1fr]">
        <Suspense fallback={null}><AccountNav /></Suspense>
        <div className="min-w-0">
          <AccountGuard>{children}</AccountGuard>
        </div>
      </div>
    </div>
  );
}
