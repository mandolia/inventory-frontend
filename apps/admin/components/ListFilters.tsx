"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { useI18n } from "@/i18n/client";

type Option = { id: string; name: string };

type Props = {
  searchPlaceholder?: string;
  /** Show a category picker. */
  categories?: Option[];
  /** Show a sub-category picker; options carry their parent category id. */
  subCategories?: (Option & { category?: string })[];
  /** Show an Active / Inactive picker. */
  showStatus?: boolean;
};

const control =
  "rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200";

/** Search box and filter pickers that live in the URL (?q, ?category, ?subCategory, ?status). Changing one goes back to page 1. */
export default function ListFilters({ searchPlaceholder, categories, subCategories, showStatus }: Props) {
  const { m } = useI18n();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [q, setQ] = useState(searchParams.get("q") ?? "");

  const category = searchParams.get("category") ?? "";
  const subCategory = searchParams.get("subCategory") ?? "";
  const status = searchParams.get("status") ?? "";
  const subOptions = subCategories?.filter((s) => !category || s.category === category) ?? [];
  const active = Boolean(searchParams.get("q") || category || subCategory || status);

  function apply(changes: Record<string, string>) {
    const params = new URLSearchParams(searchParams.toString());
    for (const [key, value] of Object.entries(changes)) {
      if (value) params.set(key, value);
      else params.delete(key);
    }
    params.delete("page");
    router.push(`${pathname}?${params}`);
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      <form onSubmit={(e) => { e.preventDefault(); apply({ q: q.trim() }); }} className="flex">
        <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={searchPlaceholder ?? m.common.searchPlaceholder}
          aria-label={m.common.search} className={`${control} w-64`} />
      </form>

      {categories && (
        <select aria-label={m.common.filterByCategory} value={category} className={control}
          // A sub-category from another category no longer applies.
          onChange={(e) => apply({ category: e.target.value, subCategory: "" })}>
          <option value="">{m.common.allCategories}</option>
          {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      )}

      {subCategories && (
        <select aria-label={m.common.filterBySubCategory} value={subCategory} className={control}
          disabled={subOptions.length === 0}
          onChange={(e) => {
            const parent = subCategories.find((s) => s.id === e.target.value)?.category;
            apply({ subCategory: e.target.value, ...(parent && !category && { category: parent }) });
          }}>
          <option value="">{subOptions.length ? m.common.allSubCategories : m.common.noSubCategories}</option>
          {subOptions.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
        </select>
      )}

      {showStatus && (
        <select aria-label={m.common.filterByStatus} value={status} className={control} onChange={(e) => apply({ status: e.target.value })}>
          <option value="">{m.common.allStatuses}</option>
          <option value="active">{m.common.active}</option>
          <option value="inactive">{m.common.inactive}</option>
        </select>
      )}

      {active && (
        <button type="button" className="text-sm font-medium text-gray-500 hover:text-gray-800"
          onClick={() => { setQ(""); apply({ q: "", category: "", subCategory: "", status: "" }); }}>
          {m.common.clearFilters}
        </button>
      )}
    </div>
  );
}
