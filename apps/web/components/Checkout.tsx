"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { formatINR, productLabel, roundMoney, type Address } from "@shopease/shared";
import AddressForm from "@/components/AddressForm";
import AddressText from "@/components/AddressText";
import { removeFromCart } from "@/lib/cart";
import { getAddresses } from "@/lib/services/account";
import { placeOrder } from "@/lib/services/orders";
import { useCartItems } from "@/lib/useCartItems";
import { errorText, useLoad } from "@/lib/useLoad";

/** Works on plain http too, where crypto.randomUUID is missing. */
const randomId = () => Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, "0")).join("");

/** Choose an address, check the order and place it (cash on delivery). */
export default function Checkout() {
  const router = useRouter();
  const cart = useCartItems();
  const { body, error, setData } = useLoad(getAddresses, undefined);
  const [chosen, setChosen] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const [state, setState] = useState<"idle" | "sending" | "placed">("idle");
  const [problem, setProblem] = useState("");
  /** Retrying the same order (e.g. after a lost connection) keeps its id, so it is not placed twice. */
  const request = useRef({ content: "", id: "" });

  if (state === "placed") return <p role="status" className="rounded-2xl bg-emerald-50 p-6 font-medium text-emerald-800">✓ Order placed. Opening it…</p>;
  if (error || cart.error) return <p role="alert" className="rounded-lg bg-rose-50 p-4 text-rose-700">{error ?? cart.error}</p>;
  if (cart.lines.length > 0 && (cart.loading || !body)) return <div className="h-64 animate-pulse rounded-2xl bg-gray-100" />;
  if (!body || cart.available.length === 0) {
    return (
      <p className="rounded-2xl p-8 text-center text-gray-600 ring-1 ring-gray-200">
        There is nothing to order. <Link href={cart.lines.length ? "/cart" : "/#products"} className="font-medium text-indigo-600 hover:underline">{cart.lines.length ? "Go to your cart" : "Start shopping"}</Link>
      </p>
    );
  }
  const addresses = body.data;
  const address = addresses.find((a) => a.id === chosen) ?? addresses[0]; // the default one comes first

  function added(next: Address[]) {
    setChosen(next.find((a) => !addresses.some((old) => old.id === a.id))?.id ?? null);
    setData(next);
    setAdding(false);
  }

  async function order() {
    const input = {
      items: cart.available.map((i) => ({ product: i.id, quantity: i.quantity })),
      address: address.id,
      expectedTotal: cart.total,
    };
    const content = JSON.stringify(input);
    if (request.current.content !== content) request.current = { content, id: randomId() };
    setState("sending");
    setProblem("");
    try {
      const { data } = await placeOrder({ ...input, requestId: request.current.id });
      setState("placed");
      input.items.forEach((i) => removeFromCart(i.product));
      router.replace(`/account/orders/${data.id}?placed=1`);
    } catch (err) {
      setProblem(errorText(err));
      setState("idle");
      cart.reload(); // show the current prices and stock
    }
  }

  return (
    <div className="grid gap-8 lg:grid-cols-3">
      <section className="space-y-4 lg:col-span-2">
        <h2 className="text-xl font-semibold">Delivery address</h2>
        {addresses.length > 0 && (
          <div role="radiogroup" aria-label="Delivery address" className="grid gap-4 sm:grid-cols-2">
            {addresses.map((a) => (
              <label key={a.id} className={`flex cursor-pointer gap-3 rounded-2xl p-4 ${a.id === address.id ? "ring-2 ring-indigo-600" : "ring-1 ring-gray-200 hover:ring-gray-400"}`}>
                <input type="radio" name="address" checked={a.id === address.id} onChange={() => setChosen(a.id)} className="mt-1 h-4 w-4" />
                <span className="min-w-0"><span className="text-xs font-medium text-gray-500">{a.label}</span><AddressText address={a} /></span>
              </label>
            ))}
          </div>
        )}
        {adding || addresses.length === 0 ? (
          <AddressForm onSaved={added} onCancel={addresses.length ? () => setAdding(false) : undefined} />
        ) : (
          <button type="button" onClick={() => setAdding(true)} className="text-sm font-medium text-indigo-600 hover:underline">+ Add another address</button>
        )}
      </section>

      <aside className="h-fit space-y-4 rounded-2xl p-6 ring-1 ring-gray-200 lg:sticky lg:top-24">
        <h2 className="text-lg font-semibold">Your order</h2>
        <ul className="space-y-2 text-sm">
          {cart.available.map((i) => (
            <li key={i.id} className="flex justify-between gap-3">
              <span>{productLabel(i.product)} <span className="text-gray-500">× {i.quantity}</span></span>
              <span className="tabular-nums">{formatINR(roundMoney(i.product.price * i.quantity))}</span>
            </li>
          ))}
        </ul>
        {cart.unavailable.length > 0 && <p className="text-sm text-amber-700">Items that are no longer available are left out.</p>}
        <dl className="space-y-1 border-t border-gray-200 pt-3 text-sm">
          <div className="flex justify-between"><dt>Items</dt><dd className="tabular-nums">{formatINR(cart.subtotal)}</dd></div>
          <div className="flex justify-between"><dt>Delivery</dt><dd className="tabular-nums">{cart.deliveryCharge ? formatINR(cart.deliveryCharge) : "Free"}</dd></div>
          <div className="flex justify-between border-t border-gray-200 pt-2 text-base font-bold"><dt>Total</dt><dd className="tabular-nums">{formatINR(cart.total)}</dd></div>
        </dl>
        <p className="rounded-lg bg-gray-50 px-3 py-2 text-sm text-gray-700">💵 Cash on delivery</p>
        {problem && <p role="alert" className="text-sm text-rose-600">{problem}</p>}
        <button type="button" onClick={order} disabled={state === "sending" || !address || adding}
          className="w-full rounded-lg bg-indigo-600 px-4 py-3 font-semibold text-white hover:bg-indigo-700 disabled:opacity-60">
          {state === "sending" ? "Placing order…" : "Place order"}
        </button>
        {(!address || adding) && <p className="text-center text-xs text-gray-500">Save the address first.</p>}
      </aside>
    </div>
  );
}
