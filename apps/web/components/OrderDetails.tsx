"use client";

import Link from "next/link";
import { useState } from "react";
import { CUSTOMER_CAN_CANCEL, DEFAULT_EMOJI, formatINR } from "@shopease/shared";
import AddressText from "@/components/AddressText";
import OrderStatusBadge from "@/components/OrderStatusBadge";
import ProductImage from "@/components/ProductImage";
import { BASE_URL } from "@/lib/axios";
import { formatDate } from "@/lib/formatDate";
import { cancelOrder, getOrder } from "@/lib/services/orders";
import { errorText, useLoad } from "@/lib/useLoad";

export default function OrderDetails({ id, justPlaced }: { id: string; justPlaced: boolean }) {
  const { body, error, setData } = useLoad(getOrder, id);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState("");

  if (error) return <p role="alert" className="rounded-lg bg-rose-50 p-4 text-rose-700">{error}</p>;
  if (!body) return <div className="h-64 animate-pulse rounded-2xl bg-gray-100" />;
  const order = body.data;

  async function cancel() {
    if (!confirm("Cancel this order?")) return;
    setBusy(true);
    setProblem("");
    try {
      setData((await cancelOrder(id)).data);
    } catch (err) {
      setProblem(errorText(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      {justPlaced && order.status === "Placed" && (
        <p role="status" className="rounded-xl bg-emerald-50 p-4 font-medium text-emerald-800">✓ Thank you! Your order has been placed.</p>
      )}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link href="/account/orders" className="text-sm font-medium text-indigo-600 hover:underline">← My orders</Link>
          <h2 className="mt-1 font-mono text-xl font-semibold">{order.orderNumber}</h2>
          <p className="text-sm text-gray-500">{formatDate(order.createdAt)}</p>
        </div>
        <OrderStatusBadge status={order.status} />
      </div>

      <ul className="divide-y divide-gray-200 rounded-2xl ring-1 ring-gray-200">
        {order.items.map((item, i) => (
          <li key={i} className="flex items-center gap-4 p-4">
            <span className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-gray-50">
              <ProductImage product={{ emoji: item.emoji ?? DEFAULT_EMOJI }} src={item.image && `${BASE_URL}${item.image}`} emojiClassName="text-3xl" />
            </span>
            <div className="min-w-0 flex-1">
              {item.product ? <Link href={`/products/${item.product}`} className="font-medium hover:text-indigo-600">{item.name}</Link> : <p className="font-medium">{item.name}</p>}
              <p className="text-sm text-gray-500">{formatINR(item.price)} × {item.quantity}</p>
            </div>
            <p className="font-semibold tabular-nums">{formatINR(item.lineTotal)}</p>
          </li>
        ))}
      </ul>

      <div className="grid gap-6 sm:grid-cols-2">
        <section className="rounded-2xl p-5 ring-1 ring-gray-200">
          <h3 className="mb-2 font-semibold">Deliver to</h3>
          <AddressText address={order.address} />
        </section>
        <section className="rounded-2xl p-5 text-sm ring-1 ring-gray-200">
          <h3 className="mb-2 text-base font-semibold">Payment</h3>
          <dl className="space-y-1">
            <div className="flex justify-between"><dt>Items</dt><dd className="tabular-nums">{formatINR(order.subtotal)}</dd></div>
            <div className="flex justify-between"><dt>Delivery</dt><dd className="tabular-nums">{order.deliveryCharge ? formatINR(order.deliveryCharge) : "Free"}</dd></div>
            <div className="flex justify-between border-t border-gray-200 pt-2 text-base font-bold"><dt>Total</dt><dd className="tabular-nums">{formatINR(order.total)}</dd></div>
          </dl>
          <p className="mt-2 text-gray-500">{order.paymentMethod}</p>
        </section>
      </div>

      <section className="rounded-2xl p-5 ring-1 ring-gray-200">
        <h3 className="font-semibold">Progress</h3>
        <ol className="mt-2 space-y-1 text-sm">
          {order.history.map((h, i) => (
            <li key={i} className="flex justify-between gap-4"><span>{h.status}</span><span className="text-gray-500">{formatDate(h.at)}</span></li>
          ))}
        </ol>
      </section>

      {problem && <p role="alert" className="text-sm text-rose-600">{problem}</p>}
      {CUSTOMER_CAN_CANCEL.includes(order.status) && (
        <button type="button" onClick={cancel} disabled={busy} className="rounded-lg px-5 py-2 text-sm font-medium text-rose-600 ring-1 ring-rose-200 hover:bg-rose-50 disabled:opacity-60">
          {busy ? "Cancelling…" : "Cancel order"}
        </button>
      )}
    </div>
  );
}
