import { redirect } from "next/navigation";
import { DEFAULT_PAGE_SIZE, PAGE_SIZES, type PaginationMeta } from "@shopease/shared";

type SearchParams = Record<string, string | string[] | undefined>;

/** First value of a search param, trimmed ("" when missing). */
export function param(params: SearchParams, key: string) {
  const value = params[key];
  return (Array.isArray(value) ? value[0] : value)?.trim() ?? "";
}

/** ?page and ?limit from the URL; limit is one of PAGE_SIZES. */
export function pageParams(params: SearchParams) {
  const page = Math.max(1, Math.floor(Number(param(params, "page"))) || 1);
  const limitParam = Number(param(params, "limit"));
  const limit = (PAGE_SIZES as readonly number[]).includes(limitParam) ? limitParam : DEFAULT_PAGE_SIZE;
  return { page, limit };
}

/** Serial number of row `index` on the current page (continues across pages). */
export function serial(meta: PaginationMeta, index: number) {
  return (meta.page - 1) * meta.limit + index + 1;
}

/** When the page is past the end (e.g. after deleting the last row on it), go to the last page. */
export function redirectIfPastEnd(meta: PaginationMeta, pathname: string, params: SearchParams) {
  if (meta.total > 0 && meta.page > meta.totalPages) {
    const query = new URLSearchParams();
    for (const [key, value] of Object.entries(params)) {
      const v = Array.isArray(value) ? value[0] : value;
      if (v && key !== "page") query.set(key, v);
    }
    query.set("page", String(meta.totalPages));
    redirect(`${pathname}?${query}`);
  }
}
