"use client";

import { useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { clearReturnPath, setReturnPath, useSession } from "@/lib/session";

/** Shows its content to logged-in customers only. Others go to the login page, and come back afterwards. */
export default function AccountGuard({ children }: { children: ReactNode }) {
  const router = useRouter();
  const session = useSession();
  const state = session === undefined ? "unknown" : session ? "in" : "out";
  useEffect(() => {
    if (state === "in") clearReturnPath();
    if (state === "out") {
      setReturnPath(window.location.pathname);
      router.replace("/login");
    }
  }, [state, router]);

  if (state !== "in") return <div className="h-64 animate-pulse rounded-2xl bg-gray-100" />;
  return children;
}
