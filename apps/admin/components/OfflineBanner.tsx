"use client";

import { useOffline } from "next/offline";
import { useI18n } from "@/i18n/client";

/** Shown at the top of every page while the connection is down (needs experimental.useOffline). */
export default function OfflineBanner() {
  const offline = useOffline();
  const { m } = useI18n();
  if (!offline) return null;
  return (
    <div role="status" className="sticky top-0 z-50 bg-amber-500 px-4 py-2 text-center text-sm font-medium text-white print:hidden">
      📡 {m.common.offlineBanner}
    </div>
  );
}
