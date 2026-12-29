import Link from "next/link";
import { notFound } from "next/navigation";
import { DEFAULT_EMOJI, addressLines, formatINR } from "@shopease/shared";
import OrderStatusBadge from "@/components/OrderStatusBadge";
import OrderStatusButtons from "@/components/OrderStatusButtons";
import PrintButton from "@/components/PrintButton";
import ProductThumb from "@/components/ProductThumb";
import { fmt, formatDateTime } from "@/i18n/config";
import { getI18n } from "@/i18n/server";
import { ApiError } from "@/lib/axios";
import { imageUrl } from "@/lib/services/categories";
import { getOrder } from "@/lib/services/orders";

export default async function OrderPage({ params }: PageProps<"/orders/[id]">) {
  const { id } = await params;
  const { m, locale } = await getI18n();
  const t = m.orders;
  let order;
  try {
    order = await getOrder(id);
  } catch (err) {
    if (err instanceof ApiError && err.statusCode === 404) notFound();
    throw err;
  }
  const card = "rounded-xl bg-white p-5 shadow-sm ring-1 ring-gray-200 print:shadow-none";

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <Link href="/orders" className="text-sm font-medium text-indigo-600 hover:underline print:hidden">← {t.title}</Link>
          <h1 className="flex items-center gap-3 text-2xl font-bold">
            {fmt(t.orderTitle, { number: order.orderNumber })} <OrderStatusBadge status={order.status} label={t.statuses[order.status]} />
          </h1>
          <p className="text-sm text-gray-500">{formatDateTime(order.createdAt, locale)}</p>
        </div>
        <div className="flex flex-wrap gap-3 print:hidden">
          <OrderStatusButtons key={order.status} id={order.id} status={order.status} />
          <PrintButton label={t.print} />
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <section className={`${card} lg:col-span-2`}>
          <h2 className="font-semibold">{t.items}</h2>
          <ul className="mt-3 divide-y divide-gray-100">
            {order.items.map((item, i) => (
              <li key={i} className="flex items-center gap-4 py-3 text-sm">
                <ProductThumb src={imageUrl(item.image)} emoji={item.emoji ?? DEFAULT_EMOJI} className="h-12 w-12 rounded-lg bg-gray-50 text-2xl" />
                <div className="min-w-0 flex-1">
                  <p className="font-medium">{item.name}</p>
                  {item.barcode && <p className="font-mono text-xs text-gray-400">{item.barcode}</p>}
                </div>
                <p className="tabular-nums text-gray-600">{formatINR(item.price)} × {item.quantity}</p>
                <p className="w-24 text-right font-medium tabular-nums">{formatINR(item.lineTotal)}</p>
              </li>
            ))}
          </ul>
          <dl className="ml-auto mt-3 max-w-xs space-y-1 border-t border-gray-200 pt-3 text-sm">
            <div className="flex justify-between"><dt className="text-gray-500">{t.subtotal}</dt><dd className="tabular-nums">{formatINR(order.subtotal)}</dd></div>
            <div className="flex justify-between"><dt className="text-gray-500">{t.delivery}</dt><dd className="tabular-nums">{order.deliveryCharge ? formatINR(order.deliveryCharge) : t.free}</dd></div>
            {order.taxRate > 0 && (
              <div className="flex justify-between"><dt className="text-gray-500">{fmt(t.taxIncluded, { rate: order.taxRate })}</dt><dd className="tabular-nums">{formatINR(order.taxAmount)}</dd></div>
            )}
            <div className="flex justify-between border-t border-gray-200 pt-2 text-base font-bold"><dt>{t.total}</dt><dd className="tabular-nums">{formatINR(order.total)}</dd></div>
            <div className="flex justify-between text-gray-500"><dt>{t.payment}</dt><dd>{t.cashOnDelivery}</dd></div>
          </dl>
        </section>

        <div className="space-y-6">
          <section className={`${card} text-sm`}>
            <h2 className="mb-2 text-base font-semibold">{t.deliverTo}</h2>
            <p className="font-medium">{order.address.fullName}</p>
            {addressLines(order.address).map((line, i) => <p key={i} className="break-words text-gray-600">{line}</p>)}
            <p><a href={`tel:+91${order.address.phone}`} className="text-indigo-600 hover:underline">{order.address.phone}</a></p>
          </section>
          {order.customer && (
            <section className={`${card} text-sm print:hidden`}>
              <h2 className="mb-2 text-base font-semibold">{t.customer}</h2>
              <Link href={`/customers/${order.customer.id}`} className="font-medium text-indigo-600 hover:underline">{order.customer.name}</Link>
              <p className="break-all text-gray-600">{order.customer.email}</p>
            </section>
          )}
          <section className={`${card} text-sm print:hidden`}>
            <h2 className="mb-2 text-base font-semibold">{t.history}</h2>
            <ol className="space-y-2">
              {order.history.map((h, i) => (
                <li key={i} className="flex justify-between gap-3">
                  <span>{t.statuses[h.status]} <span className="text-xs text-gray-400">({h.by === "admin" ? t.byAdmin : t.byCustomer})</span></span>
                  <span className="text-gray-500">{formatDateTime(h.at, locale)}</span>
                </li>
              ))}
            </ol>
          </section>
        </div>
      </div>
    </div>
  );
}
