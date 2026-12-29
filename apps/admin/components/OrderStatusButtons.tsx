"use client";

import { useState, useTransition } from "react";
import { NEXT_ORDER_STATUSES, type OrderStatus } from "@shopease/shared";
import { useI18n } from "@/i18n/client";
import { setOrderStatus } from "@/lib/actions";

/** The next steps of an order, e.g. "Mark as shipped" and "Cancel order". */
export default function OrderStatusButtons({ id, status }: { id: string; status: OrderStatus }) {
  const { m } = useI18n();
  const t = m.orders;
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState("");

  function change(next: OrderStatus) {
    if (next === "Cancelled" && !confirm(t.confirmCancel)) return;
    startTransition(async () => {
      const result = await setOrderStatus(id, next);
      setError(result?.error ?? "");
    });
  }

  return (
    <div className="space-y-2 print:hidden">
      <div className="flex flex-wrap gap-3">
        {NEXT_ORDER_STATUSES[status].map((next) => (
          <button key={next} type="button" disabled={pending} onClick={() => change(next)}
            className={`rounded-lg px-4 py-2 text-sm font-semibold disabled:opacity-60 ${
              next === "Cancelled" ? "text-rose-600 ring-1 ring-rose-200 hover:bg-rose-50" : "bg-indigo-600 text-white hover:bg-indigo-700"
            }`}>
            {t.change[next]}
          </button>
        ))}
      </div>
      {error && <p role="alert" className="text-sm text-rose-600">{error}</p>}
    </div>
  );
}
