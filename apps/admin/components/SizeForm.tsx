"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import type { SizeItem } from "@shopease/shared";
import { useI18n } from "@/i18n/client";
import type { FormState } from "@/lib/actions";

type Props = {
  action: (prev: FormState, formData: FormData) => Promise<FormState>;
  size?: SizeItem;
  submitLabel: string;
};

export default function SizeForm({ action, size, submitLabel }: Props) {
  const { m } = useI18n();
  const t = m.sizes;
  const [state, formAction, pending] = useActionState(action, {});
  // Controlled, so nothing typed is lost when the form comes back with an error.
  const [name, setName] = useState(size?.name ?? "");
  const [isActive, setIsActive] = useState(size?.isActive ?? true);

  return (
    <form action={formAction} className="max-w-xl space-y-5 rounded-xl bg-white p-6 shadow-sm ring-1 ring-gray-200">
      <div>
        <label htmlFor="name" className="block text-sm font-medium text-gray-700">{t.colSize}</label>
        <input id="name" name="name" required value={name} onChange={(e) => setName(e.target.value)} placeholder={t.placeholder}
          className="mt-1 block w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200" />
        {state.fieldErrors?.name && <p className="mt-1 text-xs text-rose-600">{state.fieldErrors.name}</p>}
      </div>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="isActive" checked={isActive} onChange={(e) => setIsActive(e.target.checked)}
          className="h-4 w-4 rounded border-gray-300 text-indigo-600" />
        {t.activeLabel}
      </label>

      {state.error && <p className="rounded-lg bg-rose-50 p-3 text-sm text-rose-700">{state.error}</p>}

      <div className="flex gap-3">
        <button type="submit" disabled={pending}
          className="rounded-lg bg-indigo-600 px-6 py-2.5 font-semibold text-white hover:bg-indigo-700 disabled:opacity-60">
          {pending ? m.common.saving : submitLabel}
        </button>
        <Link href="/sizes" className="rounded-lg px-4 py-2.5 font-medium text-gray-600 ring-1 ring-gray-300 hover:bg-gray-50">{m.common.cancel}</Link>
      </div>
    </form>
  );
}
