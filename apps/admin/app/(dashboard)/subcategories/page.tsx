import Link from "next/link";
import DeleteButton from "@/components/DeleteButton";
import ListFilters from "@/components/ListFilters";
import Pagination from "@/components/Pagination";
import StatusToggle from "@/components/StatusToggle";
import Thumb from "@/components/Thumb";
import { fmt } from "@/i18n/config";
import { getI18n } from "@/i18n/server";
import { deleteSubCategory, setSubCategoryStatus } from "@/lib/actions";
import { pageParams, param, redirectIfPastEnd, serial } from "@/lib/listParams";
import { getAllCategories, imageUrl } from "@/lib/services/categories";
import { getSubCategoriesPage } from "@/lib/services/subcategories";

export default async function SubCategoriesPage({ searchParams }: PageProps<"/subcategories">) {
  const params = await searchParams;
  const { m } = await getI18n();
  const t = m.categories.sub;
  const query = param(params, "q");
  const categoryId = param(params, "category") || undefined;

  const [categories, { items: subCategories, meta }] = await Promise.all([
    getAllCategories(),
    getSubCategoriesPage({ ...pageParams(params), q: query, category: categoryId }),
  ]);
  redirectIfPastEnd(meta, "/subcategories", params);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-bold">{t.title}</h1>
        <div className="flex gap-3">
          <Link href={categoryId ? `/subcategories/new?category=${categoryId}` : "/subcategories/new"}
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700">
            {t.add}
          </Link>
        </div>
      </div>

      <ListFilters
        searchPlaceholder={t.searchPlaceholder}
        categories={categories.map((c) => ({ id: c.id, name: `${c.name} (${c.subCategoryCount ?? 0})` }))}
      />

      <div className="overflow-x-auto rounded-xl bg-white shadow-sm ring-1 ring-gray-200">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-gray-200 bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
            <tr>
              <th className="w-12 px-4 py-3 text-right">{m.common.serialNo}</th>
              <th className="px-4 py-3">{t.colSubCategory}</th>
              <th className="px-4 py-3">{t.colParent}</th>
              <th className="px-4 py-3">{m.common.slug}</th>
              <th className="px-4 py-3 text-right">{m.categories.colProducts}</th>
              <th className="px-4 py-3">{m.common.status}</th>
              <th className="px-4 py-3 text-right">{m.common.actions}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {subCategories.length === 0 && (
              <tr>
                <td colSpan={7} className="px-4 py-10 text-center text-gray-500">
                  {categories.length === 0
                    ? t.noCategories
                    : query || categoryId
                      ? t.noMatch
                      : t.empty}
                </td>
              </tr>
            )}
            {subCategories.map((s, i) => (
              <tr key={s.id} className="hover:bg-gray-50">
                <td className="px-4 py-3 text-right tabular-nums text-gray-400">{serial(meta, i)}</td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <Thumb src={imageUrl(s.image)} />
                    <div>
                      <p className="font-medium">{s.name}</p>
                      {s.description && <p className="line-clamp-1 max-w-xs text-xs text-gray-500">{s.description}</p>}
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3 text-gray-600">{s.category?.name ?? "—"}</td>
                <td className="px-4 py-3 font-mono text-xs text-gray-500">{s.slug}</td>
                <td className="px-4 py-3 text-right tabular-nums">{s.productCount ?? 0}</td>
                <td className="px-4 py-3">
                  <StatusToggle
                    label={s.name}
                    isActive={s.isActive}
                    action={setSubCategoryStatus.bind(null, s.id)}
                    confirmOff={fmt(t.confirmOff, { name: s.name, products: s.productCount ?? 0 })}
                    hiddenReason={s.category?.isActive === false ? m.common.hiddenCategoryInactive : undefined}
                  />
                </td>
                <td className="whitespace-nowrap px-4 py-3 text-right">
                  <Link href={`/subcategories/${s.id}/edit`} className="rounded-md px-2 py-1 font-medium text-indigo-600 hover:bg-indigo-50">
                    {m.common.edit}
                  </Link>
                  <DeleteButton name={s.name} action={deleteSubCategory.bind(null, s.id)} />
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
