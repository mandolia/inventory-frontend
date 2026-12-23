"use client";

import { useOptimistic, useTransition } from "react";
import { fmt } from "@/i18n/config";
import { useI18n } from "@/i18n/client";
import type { ActionResult } from "@/lib/actions";

type Props = {
  isActive: boolean;
  /** Bound server action that sets the new status. */
  action: (isActive: boolean) => Promise<ActionResult>;
  /** Asked before turning off (e.g. what else gets hidden). */
  confirmOff?: string;
  /** Shown under the switch when the item is on but still hidden, e.g. "Hidden: category inactive". */
  hiddenReason?: string;
  label: string;
};

/** Active / inactive switch. Updates instantly and rolls back if the API refuses. */
export default function StatusToggle({ isActive, action, confirmOff, hiddenReason, label }: Props) {
  const [pending, startTransition] = useTransition();
  const { m } = useI18n();
  const [optimistic, setOptimistic] = useOptimistic(isActive);

  function toggle() {
    const next = !optimistic;
    if (!next && confirmOff && !confirm(confirmOff)) return;
    startTransition(async () => {
      setOptimistic(next);
      const result = await action(next);
      if (result?.error) alert(result.error);
    });
  }

  return (
    <div className="flex flex-col items-start gap-1">
      <button
        type="button"
        role="switch"
        aria-checked={optimistic}
        aria-label={fmt(m.common.statusLabel, { name: label, status: optimistic ? m.common.active : m.common.inactive })}
        disabled={pending}
        onClick={toggle}
        className="flex items-center gap-2 disabled:opacity-60"
      >
        <span className={`relative inline-flex h-5 w-9 shrink-0 rounded-full transition-colors ${optimistic ? "bg-emerald-500" : "bg-gray-300"}`}>
          <span className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-transform ${optimistic ? "translate-x-4" : "translate-x-0.5"}`} />
        </span>
        <span className={`text-xs font-medium ${optimistic ? "text-emerald-700" : "text-gray-500"}`}>
          {optimistic ? m.common.active : m.common.inactive}
        </span>
      </button>
      {optimistic && hiddenReason && <span className="text-xs text-amber-600">{hiddenReason}</span>}
    </div>
  );
}
