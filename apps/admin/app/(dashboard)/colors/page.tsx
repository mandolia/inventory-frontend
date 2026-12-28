import Link from "next/link";
import ColorBulkDelete, { ColorSelectPage, ColorSelectRow } from "@/components/ColorBulkDelete";
import ColorCategorySelect from "@/components/ColorCategorySelect";
import ColorImportButton from "@/components/ColorImportButton";
import ColorNewTypeImport from "@/components/ColorNewTypeImport";
import DeleteButton from "@/components/DeleteButton";
import ListFilters from "@/components/ListFilters";
import Pagination from "@/components/Pagination";
import StatusToggle from "@/components/StatusToggle";
import { fmt } from "@/i18n/config";
import { getI18n } from "@/i18n/server";
import { deleteColor, setColorStatus } from "@/lib/actions";
import { pageParams, param, redirectIfPastEnd, serial } from "@/lib/listParams";
import { getCategoryOptions } from "@/lib/services/categories";
import { getColorsPage, getColorTypes } from "@/lib/services/colors";

export default async function ColorsPage({ searchParams }: PageProps<"/colors">) {
  const params = await searchParams;
  const { m } = await getI18n();
  const t = m.colors;
  // Fetched first: an unknown category, or a sub-category of another one, is ignored.
  const { categories, subCategories } = await getCategoryOptions();
  const category = categories.find((c) => c.id === param(params, "category"));
  const subCategory = subCategories.find((s) => s.id === param(params, "subCategory") && s.category === category?.id);
  const scope = { category: category?.id, subCategory: subCategory?.id };
  const targets = { categories, subCategories, ...scope };
  const scopeKey = subCategory?.id ?? category?.id ?? "all";
  const filters = { q: param(params, "q"), type: param(params, "type"), ...scope, status: param(params, "status") };
  const [types, { items: colors, meta }] = await Promise.all([
    getColorTypes(scope),
    getColorsPage({ ...pageParams(params), ...filters }),
  ]);
  redirectIfPastEnd(meta, "/colors", params);
  const filtered = Object.values(filters).some(Boolean);
  const href = (path: string, type?: string) => {
    const query = new URLSearchParams({ ...(type && { type }), ...(category && { category: category.id }), ...(subCategory && { subCategory: subCategory.id }) }).toString();
    return query ? `${path}?${query}` : path;
  };
  const chip = (on: boolean) =>
    `rounded-full px-3 py-1 text-sm font-medium ring-1 ${on ? "bg-indigo-600 text-white ring-indigo-600" : "bg-white text-gray-700 ring-gray-300 hover:bg-gray-50"}`;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-bold">{t.title}</h1>
        <Link href={href("/colors/new", filters.type)}
          className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700">
          {t.add}
        </Link>
      </div>

      <section className="rounded-xl bg-white p-5 shadow-sm ring-1 ring-gray-200">
        <h2 className="font-semibold">{t.excelTitle}</h2>
        <p className="mt-1 text-sm text-gray-500">{t.excelHint}</p>
        <div className="mt-4 rounded-lg bg-gray-50 p-4">
          <ColorCategorySelect categories={categories} subCategories={subCategories} />
          <p className="mt-2 text-sm text-gray-600">{category ? fmt(t.uploadInto, { name: subCategory ? `${category.name} › ${subCategory.name}` : category.name }) : t.uploadAnywhere}</p>
        </div>
        <ul className="mt-3 divide-y divide-gray-100">
          {types.map(({ type, count }) => (
            <li key={type} className="flex flex-wrap items-start gap-3 py-3">
              <p className="w-56 py-1.5 text-sm"><span className="font-medium">{type}</span> <span className="text-gray-500">({count})</span></p>
              <a href={href("/colors/export", type)} download
                className="rounded-lg px-3 py-1.5 text-sm font-medium text-gray-700 ring-1 ring-gray-300 hover:bg-gray-50">
                {t.exportExcel}
              </a>
              <ColorImportButton key={scopeKey} type={type} targets={targets} />
            </li>
          ))}
          <li className="pt-3">
            <p className="mb-2 text-sm font-medium text-gray-700">{t.newType}</p>
            <ColorNewTypeImport key={scopeKey} targets={targets} />
          </li>
        </ul>
      </section>

      {types.length > 0 && (
        <nav aria-label={t.filterByType} className="flex flex-wrap gap-2">
          <Link href={href("/colors")} className={chip(!filters.type)}>{t.allTypes}</Link>
          {types.map(({ type }) => (
            <Link key={type} href={href("/colors", type)} className={chip(type.toLowerCase() === filters.type.toLowerCase())}>{type}</Link>
          ))}
        </nav>
      )}

      <ListFilters searchPlaceholder={t.searchPlaceholder} showStatus />

      <ColorBulkDelete key={JSON.stringify([filters, meta.page, meta.limit])} pageIds={colors.map((c) => c.id)} total={meta.total} filter={filters}>
        <div className="overflow-x-auto rounded-xl bg-white shadow-sm ring-1 ring-gray-200">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-gray-200 bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
              <tr>
                <th className="w-10 py-3 pl-4"><ColorSelectPage /></th>
                <th className="w-12 px-4 py-3 text-right">{m.common.serialNo}</th>
                <th className="px-4 py-3">{t.colTitle}</th>
                <th className="px-4 py-3">{t.colCode}</th>
                <th className="px-4 py-3">{t.colType}</th>
                <th className="px-4 py-3">{t.colCategories}</th>
                <th className="px-4 py-3 text-right">{t.colProducts}</th>
                <th className="px-4 py-3">{m.common.status}</th>
                <th className="px-4 py-3 text-right">{m.common.actions}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {colors.length === 0 && (
                <tr>
                  <td colSpan={9} className="px-4 py-10 text-center text-gray-500">{filtered ? t.noMatch : t.empty}</td>
                </tr>
              )}
              {colors.map((c, i) => (
                <tr key={c.id} className="hover:bg-gray-50">
                  <td className="py-3 pl-4"><ColorSelectRow id={c.id} title={c.title} /></td>
                  <td className="px-4 py-3 text-right tabular-nums text-gray-400">{serial(meta, i)}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <span className="h-8 w-8 shrink-0 rounded-lg ring-1 ring-gray-300" style={{ backgroundColor: c.code }} aria-hidden />
                      <span className="font-medium">{c.title}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 font-mono text-xs">{c.code}</td>
                  <td className="px-4 py-3 text-gray-600">
                    {c.type}
                    {c.group && <div className="text-xs text-gray-400">{c.group}</div>}
                  </td>
                  <td className="px-4 py-3 text-gray-600">
                    {[...c.categories.map((x) => x.name), ...c.subCategories.map((s) => `${s.category?.name ?? "—"} › ${s.name}`)].join(", ") ||
                      m.common.allCategories}
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums">{c.productCount ?? 0}</td>
                  <td className="px-4 py-3">
                    <StatusToggle label={c.title} isActive={c.isActive} action={setColorStatus.bind(null, c.id)} />
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-right">
                    <Link href={`/colors/${c.id}/edit`} className="rounded-md px-2 py-1 font-medium text-indigo-600 hover:bg-indigo-50">{m.common.edit}</Link>
                    <DeleteButton name={fmt(t.deleteName, { name: c.title, products: c.productCount ?? 0 })} action={deleteColor.bind(null, c.id)} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </ColorBulkDelete>

      <Pagination meta={meta} noun={t.noun} />
    </div>
  );
}
