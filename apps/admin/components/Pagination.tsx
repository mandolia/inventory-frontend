"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { PAGE_SIZES, type PaginationMeta } from "@shopease/shared";
import { fmt } from "@/i18n/config";
import { useI18n } from "@/i18n/client";

/** Page numbers to show: first, last, and two around the current page, with gaps as null. */
function pageList(current: number, total: number): (number | null)[] {
  const pages = new Set([1, total, current - 2, current - 1, current, current + 1, current + 2]);
  const sorted = [...pages].filter((p) => p >= 1 && p <= total).sort((a, b) => a - b);
  const result: (number | null)[] = [];
  sorted.forEach((p, i) => {
    if (i > 0 && p - sorted[i - 1] > 1) result.push(null);
    result.push(p);
  });
  return result;
}

/** "Showing 11–20 of 53", rows-per-page picker and page links. Keeps the other URL filters. `noun` is already translated. */
export default function Pagination({ meta, noun }: { meta: PaginationMeta; noun: string }) {
  const { m } = useI18n();
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();

  const href = (changes: Record<string, string | number>) => {
    const params = new URLSearchParams(searchParams.toString());
    for (const [key, value] of Object.entries(changes)) params.set(key, String(value));
    return `${pathname}?${params}`;
  };

  const from = meta.total === 0 ? 0 : (meta.page - 1) * meta.limit + 1;
  const to = Math.min(meta.page * meta.limit, meta.total);
  const linkClass = "flex h-9 min-w-9 items-center justify-center rounded-lg px-3 text-sm font-medium ring-1";
  const disabledClass = `${linkClass} cursor-not-allowed text-gray-300 ring-gray-200`;

  return (
    <div className="flex flex-wrap items-center justify-between gap-4 text-sm text-gray-600">
      <div className="flex items-center gap-3">
        <span>{fmt(m.common.showing, { from, to, total: meta.total, noun })}</span>
        <label className="flex items-center gap-2">
          <span className="text-gray-500">{m.common.rowsPerPage}</span>
          <select
            value={meta.limit}
            onChange={(e) => router.push(href({ limit: e.target.value, page: 1 }))}
            className="rounded-lg border border-gray-300 bg-white px-2 py-1.5 text-sm"
          >
            {PAGE_SIZES.map((size) => <option key={size} value={size}>{size}</option>)}
          </select>
        </label>
      </div>

      {meta.totalPages > 1 && (
        <nav aria-label={m.common.pagination} className="flex items-center gap-1">
          {meta.page > 1 ? (
            <Link href={href({ page: meta.page - 1 })} className={`${linkClass} ring-gray-300 hover:bg-gray-50`}>{m.common.prev}</Link>
          ) : (
            <span className={disabledClass}>{m.common.prev}</span>
          )}
          {pageList(meta.page, meta.totalPages).map((p, i) =>
            p === null ? (
              <span key={`gap-${i}`} className="px-1 text-gray-400">…</span>
            ) : (
              <Link
                key={p}
                href={href({ page: p })}
                aria-current={p === meta.page ? "page" : undefined}
                className={`${linkClass} tabular-nums ${p === meta.page ? "bg-indigo-600 text-white ring-indigo-600" : "ring-gray-300 hover:bg-gray-50"}`}
              >
                {p}
              </Link>
            ),
          )}
          {meta.page < meta.totalPages ? (
            <Link href={href({ page: meta.page + 1 })} className={`${linkClass} ring-gray-300 hover:bg-gray-50`}>{m.common.next}</Link>
          ) : (
            <span className={disabledClass}>{m.common.next}</span>
          )}
        </nav>
      )}
    </div>
  );
}
