import Link from "next/link";
import { formatINR, type Order, type PaginationMeta } from "@shopease/shared";
import OrderStatusBadge from "@/components/OrderStatusBadge";
import { formatDateTime } from "@/i18n/config";
import { getI18n } from "@/i18n/server";
import { serial } from "@/lib/listParams";

export default async function OrdersTable({ orders, meta, empty }: { orders: Order[]; meta: PaginationMeta; empty: string }) {
  const { m, locale } = await getI18n();
  const t = m.orders;
  return (
    <div className="overflow-x-auto rounded-xl bg-white shadow-sm ring-1 ring-gray-200">
      <table className="w-full text-left text-sm">
        <thead className="border-b border-gray-200 bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
          <tr>
            <th className="w-12 px-4 py-3 text-right">{m.common.serialNo}</th>
            <th className="px-4 py-3">{t.order}</th>
            <th className="px-4 py-3">{t.date}</th>
            <th className="px-4 py-3">{t.customer}</th>
            <th className="px-4 py-3 text-right">{t.items}</th>
            <th className="px-4 py-3 text-right">{t.total}</th>
            <th className="px-4 py-3">{m.common.status}</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {orders.length === 0 && <tr><td colSpan={7} className="px-4 py-10 text-center text-gray-500">{empty}</td></tr>}
          {orders.map((o, i) => (
            <tr key={o.id} className="hover:bg-gray-50">
              <td className="px-4 py-3 text-right tabular-nums text-gray-400">{serial(meta, i)}</td>
              <td className="px-4 py-3"><Link href={`/orders/${o.id}`} className="font-mono font-medium text-indigo-600 hover:underline">{o.orderNumber}</Link></td>
              <td className="px-4 py-3 text-gray-600">{formatDateTime(o.createdAt, locale)}</td>
              <td className="px-4 py-3">
                <p className="font-medium">{o.address.fullName}</p>
                <p className="text-xs text-gray-500">{o.address.phone} · {o.address.city}</p>
              </td>
              <td className="px-4 py-3 text-right tabular-nums">{o.items.reduce((n, item) => n + item.quantity, 0)}</td>
              <td className="px-4 py-3 text-right font-medium tabular-nums">{formatINR(o.total)}</td>
              <td className="px-4 py-3"><OrderStatusBadge status={o.status} label={t.statuses[o.status]} /></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
