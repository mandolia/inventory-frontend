"use client";

import { useI18n } from "@/i18n/client";

export default function PrintButton({ label }: { label?: string }) {
  const { m } = useI18n();
  return (
    <button type="button" onClick={() => window.print()}
      className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700">
      {label ?? m.sales.printBill}
    </button>
  );
}
