"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useI18n } from "@/i18n/client";

type Option = { id: string; name: string };
type Props = { categories: Option[]; subCategories: (Option & { category?: string })[] };

const control =
  "mt-1 block w-72 max-w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-normal focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200 disabled:bg-gray-100 disabled:text-gray-400";

/**
 * Limits the list and exports to a product category (?category), and optionally its sub-category
 * (?subCategory). The import window starts with the same choice.
 */
export default function ColorCategorySelect({ categories, subCategories }: Props) {
  const { m } = useI18n();
  const t = m.colors;
  const router = useRouter();
  const searchParams = useSearchParams();
  const category = searchParams.get("category") ?? "";
  const options = subCategories.filter((s) => s.category === category);

  function choose(categoryId: string, subCategoryId: string) {
    const params = new URLSearchParams(searchParams.toString());
    for (const key of ["category", "subCategory", "page"]) params.delete(key);
    if (categoryId) params.set("category", categoryId);
    if (subCategoryId) params.set("subCategory", subCategoryId);
    router.push(`/colors?${params}`);
  }

  return (
    <div className="flex flex-wrap gap-4">
      <label className="block text-sm font-medium text-gray-700">
        {t.uploadCategory}
        <select value={category} onChange={(e) => choose(e.target.value, "")} className={control}>
          <option value="">{m.common.allCategories}</option>
          {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      </label>
      <label className="block text-sm font-medium text-gray-700">
        {t.uploadSubCategory}
        <select value={searchParams.get("subCategory") ?? ""} disabled={options.length === 0} onChange={(e) => choose(category, e.target.value)} className={control}>
          <option value="">{!category ? m.products.chooseCategoryFirst : options.length ? t.wholeCategory : m.common.noSubCategories}</option>
          {options.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
        </select>
      </label>
    </div>
  );
}
