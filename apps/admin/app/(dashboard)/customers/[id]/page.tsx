import Link from "next/link";
import { notFound } from "next/navigation";
import { addressLines } from "@shopease/shared";
import CustomerAvatar from "@/components/CustomerAvatar";
import OrdersTable from "@/components/OrdersTable";
import Pagination from "@/components/Pagination";
import StatusToggle from "@/components/StatusToggle";
import { fmt, formatDateTime } from "@/i18n/config";
import { getI18n } from "@/i18n/server";
import { setCustomerStatus } from "@/lib/actions";
import { ApiError } from "@/lib/axios";
import { pageParams, redirectIfPastEnd } from "@/lib/listParams";
import { imageUrl } from "@/lib/services/categories";
import { getCustomer } from "@/lib/services/customers";
import { getOrdersPage } from "@/lib/services/orders";

export default async function CustomerPage({ params, searchParams }: PageProps<"/customers/[id]">) {
  const [{ id }, query, { m, locale }] = await Promise.all([params, searchParams, getI18n()]);
  const t = m.customers;
  let customer;
  try {
    customer = await getCustomer(id);
  } catch (err) {
    if (err instanceof ApiError && err.statusCode === 404) notFound();
    throw err;
  }
  const { items: orders, meta } = await getOrdersPage({ ...pageParams(query), customer: id });
  redirectIfPastEnd(meta, `/customers/${id}`, query);

  return (
    <div className="space-y-6">
      <Link href="/customers" className="text-sm font-medium text-indigo-600 hover:underline">← {t.title}</Link>
      <section className="flex flex-wrap items-center gap-5 rounded-xl bg-white p-5 shadow-sm ring-1 ring-gray-200">
        <CustomerAvatar name={customer.name} src={imageUrl(customer.image)} className="h-20 w-20 text-3xl" />
        <div className="min-w-0 flex-1">
          <h1 className="text-2xl font-bold">{customer.name}</h1>
          <p className="break-all text-gray-600">{customer.email}</p>
          <p className="text-sm text-gray-500">{t.joined}: {formatDateTime(customer.createdAt, locale)}</p>
        </div>
        <div>
          <p className="mb-1 text-xs font-medium uppercase tracking-wide text-gray-500">{t.login}</p>
          <StatusToggle label={customer.name} isActive={customer.isActive} action={setCustomerStatus.bind(null, id)} confirmOff={fmt(t.confirmOff, { name: customer.name })} />
        </div>
      </section>

      <section>
        <h2 className="mb-3 font-semibold">{t.addresses}</h2>
        {customer.addresses.length === 0 && <p className="text-sm text-gray-500">{t.noAddresses}</p>}
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {customer.addresses.map((a) => (
            <li key={a.id} className="rounded-xl bg-white p-4 text-sm shadow-sm ring-1 ring-gray-200">
              <p className="font-medium">{a.fullName} {a.isDefault && <span className="ml-1 rounded-full bg-emerald-50 px-2 py-0.5 text-xs text-emerald-700">{t.defaultAddress}</span>}</p>
              {addressLines(a).map((line, i) => <p key={i} className="break-words text-gray-600">{line}</p>)}
              <p className="text-gray-600">{a.phone}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="space-y-3">
        <h2 className="font-semibold">{t.orders}</h2>
        <OrdersTable orders={orders} meta={meta} empty={m.orders.empty} />
        {meta.total > 0 && <Pagination meta={meta} noun={m.orders.noun} />}
      </section>
    </div>
  );
}
