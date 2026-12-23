"use client";

import { useI18n } from "@/i18n/client";

export default function DashboardError({ error, reset }: { error: Error; reset: () => void }) {
  const { m } = useI18n();
  return (
    <div className="rounded-xl bg-white p-8 text-center shadow-sm ring-1 ring-gray-200">
      <h2 className="text-lg font-semibold">{m.common.somethingWentWrong}</h2>
      <p className="mt-2 text-sm text-gray-500">
        {error.message.includes("fetch") ? m.common.apiUnreachable : error.message}
      </p>
      <button onClick={reset} className="mt-4 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700">
        {m.common.tryAgain}
      </button>
    </div>
  );
}
