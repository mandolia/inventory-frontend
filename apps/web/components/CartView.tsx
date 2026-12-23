"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { formatINR, roundMoney, type Product } from "@shopease/shared";
import { MAX_PER_ITEM, clearCart, removeFromCart, setCartQuantity, useCart } from "@/lib/cart";
import { getProductsByIds } from "@/lib/services/products";

/** Matches the "Free shipping on orders over ₹499" promise on the home page. */
const FREE_SHIPPING_FROM = 499;

export default function CartView() {
  const lines = useCart();
  const idsKey = lines.map((l) => l.id).sort().join(",");
  // Current product details, keyed by the cart's product ids when they were loaded.
  const [loaded, setLoaded] = useState<{ key: string; products: Map<string, Product> } | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!idsKey) return;
    let cancelled = false;
    getProductsByIds(idsKey.split(","))
      .then((res) => {
        if (cancelled) return;
        setLoaded({ key: idsKey, products: new Map(res.data.map((p) => [p.id, p])) });
        setError(null);
      })
      .catch(() => { if (!cancelled) setError("Couldn't load your cart. Please try again."); });
    return () => { cancelled = true; };
  }, [idsKey]);

  // Stock may have dropped since the item was added: lower the quantity to what is left.
  useEffect(() => {
    if (!loaded) return;
    for (const line of lines) {
      const p = loaded.products.get(line.id);
      if (p && p.stock > 0 && line.quantity > Math.min(p.stock, MAX_PER_ITEM)) setCartQuantity(line.id, Math.min(p.stock, MAX_PER_ITEM));
    }
  }, [loaded, lines]);

  if (lines.length === 0) {
    return (
      <div className="flex flex-col items-center rounded-2xl bg-white px-6 py-20 text-center ring-1 ring-gray-200">
        <span className="text-6xl" aria-hidden>🛒</span>
        <h2 className="mt-4 text-xl font-semibold">Your cart is empty</h2>
        <p className="mt-1 text-gray-500">Browse our products and add something you like.</p>
        <Link href="/#products" className="mt-6 rounded-lg bg-indigo-600 px-6 py-3 font-semibold text-white hover:bg-indigo-700">
          Start shopping
        </Link>
      </div>
    );
  }

  if (error) return <p className="rounded-lg bg-rose-50 p-4 text-rose-700">{error}</p>;
  if (!loaded || loaded.key !== idsKey) return <CartSkeleton rows={lines.length} />;

  const items = lines.map((l) => ({ ...l, product: loaded.products.get(l.id) }));
  const available = items.filter((i): i is typeof i & { product: Product } => !!i.product && i.product.stock > 0);
  const unavailable = items.filter((i) => !i.product || i.product.stock === 0);

  const subtotal = roundMoney(available.reduce((sum, i) => sum + i.product.price * i.quantity, 0));
  const savings = roundMoney(
    available.reduce((sum, i) => sum + Math.max(0, (i.product.oldPrice ?? i.product.price) - i.product.price) * i.quantity, 0),
  );
  const itemCount = available.reduce((sum, i) => sum + i.quantity, 0);
  const toFreeShipping = roundMoney(FREE_SHIPPING_FROM - subtotal);

  return (
    <div className="grid gap-8 lg:grid-cols-3">
      <div className="space-y-4 lg:col-span-2">
        <ul className="divide-y divide-gray-200 rounded-2xl bg-white ring-1 ring-gray-200">
          {available.map(({ product: p, quantity }) => {
            const max = Math.min(p.stock, MAX_PER_ITEM);
            return (
              <li key={p.id} className="flex gap-4 p-4 sm:p-5">
                <Link href={`/products/${p.id}`} className={`flex h-24 w-24 shrink-0 items-center justify-center rounded-xl text-5xl ${p.color}`} aria-hidden tabIndex={-1}>
                  {p.emoji}
                </Link>
                <div className="flex min-w-0 flex-1 flex-col">
                  <div className="flex justify-between gap-4">
                    <div className="min-w-0">
                      <Link href={`/products/${p.id}`} className="font-semibold text-gray-900 hover:text-indigo-600">{p.name}</Link>
                      <p className="text-sm text-gray-500">{[p.category?.name, p.subCategory?.name].filter(Boolean).join(" · ")}</p>
                    </div>
                    <p className="text-right font-semibold tabular-nums">{formatINR(roundMoney(p.price * quantity))}</p>
                  </div>
                  <p className="mt-1 text-sm text-gray-600">
                    {formatINR(p.price)} each
                    {p.oldPrice != null && p.oldPrice > p.price && <span className="ml-2 text-gray-400 line-through">{formatINR(p.oldPrice)}</span>}
                  </p>
                  {p.stock <= 10 && <p className="text-xs font-medium text-amber-600">Only {p.stock} left</p>}

                  <div className="mt-auto flex items-center justify-between pt-3">
                    <div className="flex items-center rounded-lg ring-1 ring-gray-300">
                      <button type="button" onClick={() => setCartQuantity(p.id, quantity - 1)} aria-label={`One less ${p.name}`}
                        className="h-9 w-9 text-lg">−</button>
                      <span className="w-9 text-center font-medium tabular-nums">{quantity}</span>
                      <button type="button" onClick={() => setCartQuantity(p.id, Math.min(max, quantity + 1))} disabled={quantity >= max}
                        aria-label={`One more ${p.name}`} className="h-9 w-9 text-lg disabled:text-gray-300">+</button>
                    </div>
                    <button type="button" onClick={() => removeFromCart(p.id)} className="text-sm font-medium text-rose-600 hover:underline">
                      Remove
                    </button>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>

        {unavailable.length > 0 && (
          <div className="rounded-2xl bg-amber-50 p-4 ring-1 ring-amber-200">
            <p className="font-medium text-amber-800">
              {unavailable.length === 1 ? "This item is" : "These items are"} no longer available and won&apos;t be included:
            </p>
            <ul className="mt-2 space-y-1 text-sm">
              {unavailable.map((i) => (
                <li key={i.id} className="flex items-center justify-between gap-3">
                  <span className="text-amber-900">{i.product?.name ?? "Removed product"}{i.product && " (out of stock)"}</span>
                  <button type="button" onClick={() => removeFromCart(i.id)} className="font-medium text-amber-800 hover:underline">Remove</button>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="flex justify-between text-sm">
          <Link href="/#products" className="font-medium text-indigo-600 hover:underline">← Continue shopping</Link>
          <button type="button" onClick={() => { if (confirm("Remove everything from your cart?")) clearCart(); }}
            className="font-medium text-gray-500 hover:text-gray-800">
            Clear cart
          </button>
        </div>
      </div>

      <aside className="h-fit space-y-4 rounded-2xl bg-white p-6 ring-1 ring-gray-200 lg:sticky lg:top-24">
        <h2 className="text-lg font-semibold">Order summary</h2>
        <dl className="space-y-2 text-sm">
          <div className="flex justify-between"><dt className="text-gray-600">Items ({itemCount})</dt><dd className="tabular-nums">{formatINR(subtotal)}</dd></div>
          {savings > 0 && (
            <div className="flex justify-between text-emerald-700"><dt>You save</dt><dd className="tabular-nums">{formatINR(savings)}</dd></div>
          )}
          <div className="flex justify-between">
            <dt className="text-gray-600">Delivery</dt>
            <dd>{toFreeShipping <= 0 ? <span className="font-medium text-emerald-700">Free</span> : "Calculated at checkout"}</dd>
          </div>
          <div className="flex justify-between border-t border-gray-200 pt-3 text-base font-bold">
            <dt>Total</dt><dd className="tabular-nums">{formatINR(subtotal)}</dd>
          </div>
          <p className="text-xs text-gray-500">Inclusive of all taxes</p>
        </dl>
        {toFreeShipping > 0 && subtotal > 0 && (
          <p className="rounded-lg bg-indigo-50 px-3 py-2 text-sm text-indigo-700">
            Add {formatINR(toFreeShipping)} more for free delivery.
          </p>
        )}
      </aside>
    </div>
  );
}

function CartSkeleton({ rows }: { rows: number }) {
  return (
    <div className="grid gap-8 lg:grid-cols-3">
      <div className="space-y-3 lg:col-span-2">
        {Array.from({ length: Math.min(rows, 4) }, (_, i) => <div key={i} className="h-32 animate-pulse rounded-2xl bg-gray-200" />)}
      </div>
      <div className="h-56 animate-pulse rounded-2xl bg-gray-200" />
    </div>
  );
}
