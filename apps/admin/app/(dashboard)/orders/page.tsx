import Link from "next/link";
import { ORDER_STATUSES } from "@shopease/shared";
import OrdersTable from "@/components/OrdersTable";
import Pagination from "@/components/Pagination";
import { getI18n } from "@/i18n/server";
import { pageParams, param, redirectIfPastEnd } from "@/lib/listParams";
import { getOrdersPage } from "@/lib/services/orders";

export default async function OrdersPage({ searchParams }: PageProps<"/orders">) {
  const params = await searchParams;
  const { m } = await getI18n();
  const t = m.orders;
  const q = param(params, "q");
  const status = ORDER_STATUSES.find((s) => s === param(params, "status"));
  const { items: orders, meta } = await getOrdersPage({ ...pageParams(params), q, status });
  redirectIfPastEnd(meta, "/orders", params);

  const href = (next?: string) => `/orders?${new URLSearchParams({ ...(next && { status: next }), ...(q && { q }) })}`;
  const chip = (active: boolean) =>
    `rounded-full px-3 py-1 text-sm font-medium ring-1 ${active ? "bg-indigo-600 text-white ring-indigo-600" : "bg-white text-gray-600 ring-gray-300 hover:bg-gray-50"}`;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-bold">{t.title}</h1>
        <form className="flex">
          {status && <input type="hidden" name="status" value={status} />}
          <input type="search" name="q" defaultValue={q} placeholder={t.searchPlaceholder} aria-label={m.common.search}
            className="w-72 rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200" />
        </form>
      </div>
      <div className="flex flex-wrap gap-2">
        <Link href={href()} className={chip(!status)}>{t.all}</Link>
        {ORDER_STATUSES.map((s) => <Link key={s} href={href(s)} className={chip(status === s)}>{t.statuses[s]}</Link>)}
      </div>
      <OrdersTable orders={orders} meta={meta} empty={q || status ? t.noMatch : t.empty} />
      <Pagination meta={meta} noun={t.noun} />
    </div>
  );
}
