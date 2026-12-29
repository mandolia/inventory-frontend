import Link from "next/link";
import CustomerAvatar from "@/components/CustomerAvatar";
import ListFilters from "@/components/ListFilters";
import Pagination from "@/components/Pagination";
import StatusToggle from "@/components/StatusToggle";
import { fmt, formatDateTime } from "@/i18n/config";
import { getI18n } from "@/i18n/server";
import { setCustomerStatus } from "@/lib/actions";
import { pageParams, param, redirectIfPastEnd, serial } from "@/lib/listParams";
import { imageUrl } from "@/lib/services/categories";
import { getCustomersPage } from "@/lib/services/customers";

export default async function CustomersPage({ searchParams }: PageProps<"/customers">) {
  const params = await searchParams;
  const { m, locale } = await getI18n();
  const t = m.customers;
  const filters = { q: param(params, "q"), status: param(params, "status") };
  const { items: customers, meta } = await getCustomersPage({ ...pageParams(params), ...filters });
  redirectIfPastEnd(meta, "/customers", params);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">{t.title}</h1>
        <p className="mt-1 text-sm text-gray-500">{t.hint}</p>
      </div>
      <ListFilters searchPlaceholder={t.searchPlaceholder} showStatus />
      <div className="overflow-x-auto rounded-xl bg-white shadow-sm ring-1 ring-gray-200">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-gray-200 bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
            <tr>
              <th className="w-12 px-4 py-3 text-right">{m.common.serialNo}</th>
              <th className="px-4 py-3">{t.customer}</th>
              <th className="px-4 py-3 text-right">{t.orders}</th>
              <th className="px-4 py-3">{t.joined}</th>
              <th className="px-4 py-3">{t.lastLogin}</th>
              <th className="px-4 py-3">{t.login}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {customers.length === 0 && (
              <tr><td colSpan={6} className="px-4 py-10 text-center text-gray-500">{filters.q || filters.status ? t.noMatch : t.empty}</td></tr>
            )}
            {customers.map((c, i) => (
              <tr key={c.id} className="hover:bg-gray-50">
                <td className="px-4 py-3 text-right tabular-nums text-gray-400">{serial(meta, i)}</td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <CustomerAvatar name={c.name} src={imageUrl(c.image)} />
                    <div className="min-w-0">
                      <Link href={`/customers/${c.id}`} className="font-medium text-indigo-600 hover:underline">{c.name}</Link>
                      <p className="text-xs text-gray-500">{c.email}</p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3 text-right tabular-nums">{c.orderCount}</td>
                <td className="px-4 py-3 text-gray-600">{formatDateTime(c.createdAt, locale)}</td>
                <td className="px-4 py-3 text-gray-600">{c.lastLoginAt ? formatDateTime(c.lastLoginAt, locale) : "—"}</td>
                <td className="px-4 py-3">
                  <StatusToggle label={c.name} isActive={c.isActive} action={setCustomerStatus.bind(null, c.id)} confirmOff={fmt(t.confirmOff, { name: c.name })} />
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
