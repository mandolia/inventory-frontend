"use client";

import { createContext, use, useState, useTransition } from "react";
import type { ColorFilter } from "@shopease/shared";
import { fmt } from "@/i18n/config";
import { useI18n } from "@/i18n/client";
import { deleteColors } from "@/lib/actions";

type Selection = { pageIds: string[]; selected: string[]; everything: boolean; pending: boolean; select: (ids: string[]) => void };
const SelectionContext = createContext<Selection | null>(null);

function useSelection() {
  const selection = use(SelectionContext);
  if (!selection) throw new Error("Must be used inside ColorBulkDelete");
  return selection;
}

const checkbox = "h-4 w-4 rounded border-gray-300 text-indigo-600 disabled:opacity-50";

type Props = {
  /** Colours on the current page. */
  pageIds: string[];
  /** Colours matching the filters, on all pages. */
  total: number;
  /** The filters of the list, for deleting every matching colour. */
  filter: ColorFilter;
  children: React.ReactNode;
};

/** Holds the ticked colours of the table inside it, and shows the bulk actions above it. Give it a `key` per page / filter. */
export default function ColorBulkDelete({ pageIds, total, filter, children }: Props) {
  const { m } = useI18n();
  const t = m.colors;
  const [ticked, setTicked] = useState<string[]>([]);
  const [everything, setEverything] = useState(false);
  const [pending, startTransition] = useTransition();
  // Leaves out colours deleted since they were ticked.
  const selected = everything ? pageIds : pageIds.filter((id) => ticked.includes(id));
  const count = everything ? total : selected.length;

  function select(ids: string[]) {
    setEverything(false);
    setTicked(ids);
  }

  function remove() {
    if (!confirm(fmt(t.confirmBulkDelete, { count }))) return;
    startTransition(async () => {
      const result = await deleteColors(everything ? { all: true, filter } : { ids: selected });
      if (result?.error) alert(result.error);
      else select([]);
    });
  }

  return (
    <SelectionContext value={{ pageIds, selected, everything, pending, select }}>
      {count > 0 && (
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-xl bg-indigo-50 px-4 py-3 text-sm ring-1 ring-indigo-200">
          <span role="status" className="font-medium">{fmt(t.selectedCount, { count })}</span>
          {!everything && selected.length === pageIds.length && total > pageIds.length && (
            <button type="button" disabled={pending} onClick={() => setEverything(true)} className="font-medium text-indigo-700 hover:underline">
              {fmt(t.selectAllMatching, { count: total })}
            </button>
          )}
          <button type="button" disabled={pending} onClick={() => select([])} className="font-medium text-gray-600 hover:underline">{t.clearSelection}</button>
          <button type="button" disabled={pending} onClick={remove}
            className="ml-auto rounded-lg bg-rose-600 px-4 py-2 font-semibold text-white hover:bg-rose-700 disabled:opacity-60">
            {pending ? m.common.deleting : fmt(t.deleteSelected, { count })}
          </button>
        </div>
      )}
      {children}
    </SelectionContext>
  );
}

/** Ticks every colour on the page. */
export function ColorSelectPage() {
  const { m } = useI18n();
  const { pageIds, selected, pending, select } = useSelection();
  const all = pageIds.length > 0 && selected.length === pageIds.length;
  return (
    <input type="checkbox" aria-label={m.colors.selectPage} checked={all} disabled={pending || pageIds.length === 0}
      ref={(el) => { if (el) el.indeterminate = selected.length > 0 && !all; }}
      onChange={() => select(all ? [] : pageIds)} className={checkbox} />
  );
}

export function ColorSelectRow({ id, title }: { id: string; title: string }) {
  const { m } = useI18n();
  const { selected, pending, select } = useSelection();
  const on = selected.includes(id);
  return (
    <input type="checkbox" aria-label={fmt(m.colors.selectColor, { name: title })} checked={on} disabled={pending}
      onChange={() => select(on ? selected.filter((x) => x !== id) : [...selected, id])} className={checkbox} />
  );
}
