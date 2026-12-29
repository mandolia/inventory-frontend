import Link from "next/link";
import DeleteButton from "@/components/DeleteButton";
import ListFilters from "@/components/ListFilters";
import Pagination from "@/components/Pagination";
import StatusToggle from "@/components/StatusToggle";
import { fmt } from "@/i18n/config";
import { getI18n } from "@/i18n/server";
import { deleteSize, setSizeStatus } from "@/lib/actions";
import { pageParams, param, redirectIfPastEnd, serial } from "@/lib/listParams";
import { getSizesPage } from "@/lib/services/sizes";

export default async function SizesPage({ searchParams }: PageProps<"/sizes">) {
  const params = await searchParams;
  const { m } = await getI18n();
  const t = m.sizes;
  const filters = { q: param(params, "q"), status: param(params, "status") };
  const { items: sizes, meta } = await getSizesPage({ ...pageParams(params), ...filters });
  redirectIfPastEnd(meta, "/sizes", params);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-bold">{t.title}</h1>
        <Link href="/sizes/new" className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700">{t.add}</Link>
      </div>

      <ListFilters searchPlaceholder={t.searchPlaceholder} showStatus />

      <div className="overflow-x-auto rounded-xl bg-white shadow-sm ring-1 ring-gray-200">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-gray-200 bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
            <tr>
              <th className="w-12 px-4 py-3 text-right">{m.common.serialNo}</th>
              <th className="px-4 py-3">{t.colSize}</th>
              <th className="px-4 py-3 text-right">{t.colProducts}</th>
              <th className="px-4 py-3">{m.common.status}</th>
              <th className="px-4 py-3 text-right">{m.common.actions}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {sizes.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-10 text-center text-gray-500">{filters.q || filters.status ? t.noMatch : t.empty}</td>
              </tr>
            )}
            {sizes.map((s, i) => (
              <tr key={s.id} className="hover:bg-gray-50">
                <td className="px-4 py-3 text-right tabular-nums text-gray-400">{serial(meta, i)}</td>
                <td className="px-4 py-3 font-medium">{s.name}</td>
                <td className="px-4 py-3 text-right tabular-nums">{s.productCount ?? 0}</td>
                <td className="px-4 py-3">
                  <StatusToggle label={s.name} isActive={s.isActive} action={setSizeStatus.bind(null, s.id)} />
                </td>
                <td className="whitespace-nowrap px-4 py-3 text-right">
                  <Link href={`/sizes/${s.id}/edit`} className="rounded-md px-2 py-1 font-medium text-indigo-600 hover:bg-indigo-50">{m.common.edit}</Link>
                  <DeleteButton name={fmt(t.deleteName, { name: s.name, products: s.productCount ?? 0 })} action={deleteSize.bind(null, s.id)} />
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
