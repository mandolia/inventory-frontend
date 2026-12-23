import Link from "next/link";
import DeleteButton from "@/components/DeleteButton";
import ListFilters from "@/components/ListFilters";
import Pagination from "@/components/Pagination";
import StatusToggle from "@/components/StatusToggle";
import Thumb from "@/components/Thumb";
import { fmt } from "@/i18n/config";
import { getI18n } from "@/i18n/server";
import { deleteCategory, setCategoryStatus } from "@/lib/actions";
import { pageParams, param, redirectIfPastEnd, serial } from "@/lib/listParams";
import { getCategoriesPage, imageUrl } from "@/lib/services/categories";

export default async function CategoriesPage({ searchParams }: PageProps<"/categories">) {
  const params = await searchParams;
  const { m } = await getI18n();
  const t = m.categories;
  const query = param(params, "q");
  const { items: categories, meta } = await getCategoriesPage({ ...pageParams(params), q: query });
  redirectIfPastEnd(meta, "/categories", params);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-bold">{t.title}</h1>
        <div className="flex gap-3">
          <Link href="/categories/new" className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700">
            {t.add}
          </Link>
        </div>
      </div>

      <ListFilters searchPlaceholder={t.searchPlaceholder} />

      <div className="overflow-x-auto rounded-xl bg-white shadow-sm ring-1 ring-gray-200">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-gray-200 bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
            <tr>
              <th className="w-12 px-4 py-3 text-right">{m.common.serialNo}</th>
              <th className="px-4 py-3">{t.colCategory}</th>
              <th className="px-4 py-3">{m.common.slug}</th>
              <th className="px-4 py-3 text-right">{t.colSubCategories}</th>
              <th className="px-4 py-3 text-right">{t.colProducts}</th>
              <th className="px-4 py-3">{m.common.status}</th>
              <th className="px-4 py-3 text-right">{m.common.actions}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {categories.length === 0 && (
              <tr>
                <td colSpan={7} className="px-4 py-10 text-center text-gray-500">
                  {query ? t.noMatch : t.empty}
                </td>
              </tr>
            )}
            {categories.map((c, i) => (
              <tr key={c.id} className="hover:bg-gray-50">
                <td className="px-4 py-3 text-right tabular-nums text-gray-400">{serial(meta, i)}</td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <Thumb src={imageUrl(c.image)} />
                    <div>
                      <p className="font-medium">{c.name}</p>
                      {c.description && <p className="line-clamp-1 max-w-xs text-xs text-gray-500">{c.description}</p>}
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3 font-mono text-xs text-gray-500">{c.slug}</td>
                <td className="px-4 py-3 text-right tabular-nums">
                  <Link href={`/subcategories?category=${c.id}`} className="text-indigo-600 hover:underline">
                    {c.subCategoryCount ?? 0}
                  </Link>
                </td>
                <td className="px-4 py-3 text-right tabular-nums">{c.productCount ?? 0}</td>
                <td className="px-4 py-3">
                  <StatusToggle
                    label={c.name}
                    isActive={c.isActive}
                    action={setCategoryStatus.bind(null, c.id)}
                    confirmOff={fmt(t.confirmOff, { name: c.name, subs: c.subCategoryCount ?? 0, products: c.productCount ?? 0 })}
                  />
                </td>
                <td className="whitespace-nowrap px-4 py-3 text-right">
                  <Link href={`/subcategories/new?category=${c.id}`} className="rounded-md px-2 py-1 font-medium text-gray-600 hover:bg-gray-100">
                    {t.addSub}
                  </Link>
                  <Link href={`/categories/${c.id}/edit`} className="rounded-md px-2 py-1 font-medium text-indigo-600 hover:bg-indigo-50">
                    {m.common.edit}
                  </Link>
                  <DeleteButton name={c.name} action={deleteCategory.bind(null, c.id)} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Pagination meta={meta} noun={t.noun} />
    </div>
  );
}
