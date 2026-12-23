"use client";

import { useTransition } from "react";
import { fmt } from "@/i18n/config";
import { useI18n } from "@/i18n/client";
import type { ActionResult } from "@/lib/actions";

/** Asks for confirmation, then runs a (bound) server delete action. Shows its error, if any. */
export default function DeleteButton({ name, action }: { name: string; action: () => Promise<ActionResult> }) {
  const [pending, startTransition] = useTransition();
  const { m } = useI18n();
  return (
    <button
      type="button"
      disabled={pending}
      onClick={() => {
        if (confirm(fmt(m.common.confirmDelete, { name }))) {
          startTransition(async () => {
            const result = await action();
            if (result?.error) alert(result.error);
          });
        }
      }}
      className="rounded-md px-2 py-1 text-sm font-medium text-rose-600 hover:bg-rose-50 disabled:opacity-50"
    >
      {pending ? m.common.deleting : m.common.delete}
    </button>
  );
}
