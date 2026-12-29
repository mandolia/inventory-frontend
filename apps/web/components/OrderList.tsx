"use client";

import Link from "next/link";
import { useState } from "react";
import { DEFAULT_EMOJI, formatINR } from "@shopease/shared";
import OrderStatusBadge from "@/components/OrderStatusBadge";
import ProductImage from "@/components/ProductImage";
import { BASE_URL } from "@/lib/axios";
import { formatDate } from "@/lib/formatDate";
import { getOrders } from "@/lib/services/orders";
import { useLoad } from "@/lib/useLoad";

/** The customer's orders, newest first. */
export default function OrderList() {
  const [page, setPage] = useState(1);
  const { body, error } = useLoad(getOrders, page);

  if (error) return <p role="alert" className="rounded-lg bg-rose-50 p-4 text-rose-700">{error}</p>;
  if (!body) return <div className="h-64 animate-pulse rounded-2xl bg-gray-100" />;
  const pages = body.meta?.totalPages ?? 1;
  const pageButton = "rounded-lg px-4 py-2 text-sm font-medium ring-1 ring-gray-300 hover:bg-gray-50 disabled:opacity-40";

  if (body.data.length === 0) {
    return (
      <div className="rounded-2xl px-6 py-16 text-center ring-1 ring-gray-200">
        <h2 className="text-lg font-semibold">No orders yet</h2>
        <p className="mt-1 text-gray-500">Your orders will appear here.</p>
        <Link href="/#products" className="mt-5 inline-block rounded-lg bg-indigo-600 px-6 py-3 font-semibold text-white hover:bg-indigo-700">Start shopping</Link>
      </div>
    );
  }
  return (
    <div className="space-y-4">
      <h2 className="text-xl font-semibold">My orders</h2>
      <ul className="space-y-4">
        {body.data.map((order) => {
          const count = order.items.reduce((n, i) => n + i.quantity, 0);
          return (
            <li key={order.id}>
              <Link href={`/account/orders/${order.id}`} className="block rounded-2xl p-5 ring-1 ring-gray-200 hover:ring-indigo-300">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p><span className="font-mono font-semibold">{order.orderNumber}</span> <span className="ml-2 text-sm text-gray-500">{formatDate(order.createdAt)}</span></p>
                  <OrderStatusBadge status={order.status} />
                </div>
                <div className="mt-3 flex items-center gap-3">
                  {order.items.slice(0, 4).map((item, i) => (
                    <span key={i} className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-gray-50">
                      <ProductImage product={{ emoji: item.emoji ?? DEFAULT_EMOJI }} src={item.image && `${BASE_URL}${item.image}`} emojiClassName="text-3xl" />
                    </span>
                  ))}
                  {order.items.length > 4 && <span className="text-sm text-gray-500">+{order.items.length - 4}</span>}
                  <p className="ml-auto text-right"><span className="block font-semibold tabular-nums">{formatINR(order.total)}</span>
                    <span className="text-sm text-gray-500">{count} item{count === 1 ? "" : "s"}</span></p>
                </div>
              </Link>
            </li>
          );
        })}
      </ul>
      {pages > 1 && (
        <div className="flex items-center justify-center gap-4 text-sm text-gray-600">
          <button type="button" disabled={page === 1} onClick={() => setPage(page - 1)} className={pageButton}>Newer</button>
          Page {page} of {pages}
          <button type="button" disabled={page >= pages} onClick={() => setPage(page + 1)} className={pageButton}>Older</button>
        </div>
      )}
    </div>
  );
}
