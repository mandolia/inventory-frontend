"use client";

import Link from "next/link";
import { FREE_DELIVERY_FROM, formatINR, productLabel, roundMoney, variantLabel } from "@shopease/shared";
import ProductImage from "@/components/ProductImage";
import { MAX_PER_ITEM, clearCart, removeFromCart, setCartQuantity } from "@/lib/cart";
import { imageUrls } from "@/lib/images";
import { useCartItems } from "@/lib/useCartItems";

export default function CartView() {
  const { lines, loading, error, available, unavailable, itemCount, subtotal, savings, deliveryCharge, total } = useCartItems();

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
  if (loading) return <CartSkeleton rows={lines.length} />;

  const toFreeDelivery = deliveryCharge > 0 ? roundMoney(FREE_DELIVERY_FROM - subtotal) : 0;

  return (
    <div className="grid gap-8 lg:grid-cols-3">
      <div className="space-y-4 lg:col-span-2">
        <ul className="divide-y divide-gray-200 rounded-2xl bg-white ring-1 ring-gray-200">
          {available.map(({ product: p, quantity }) => {
            const max = Math.min(p.stock, MAX_PER_ITEM);
            return (
              <li key={p.id} className="flex gap-4 p-4 sm:p-5">
                <Link href={`/products/${p.id}`} className={`flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-xl ${p.color}`} aria-hidden tabIndex={-1}>
                  <ProductImage product={p} src={imageUrls(p)[0]} emojiClassName="text-5xl" />
                </Link>
                <div className="flex min-w-0 flex-1 flex-col">
                  <div className="flex justify-between gap-4">
                    <div className="min-w-0">
                      <Link href={`/products/${p.id}`} className="font-semibold text-gray-900 hover:text-indigo-600">{p.name}</Link>
                      {variantLabel(p) && (
                        <p className="flex items-center gap-1.5 text-sm text-gray-700">
                          {p.productColor && <span className="h-3 w-3 rounded-full ring-1 ring-gray-300" style={{ backgroundColor: p.productColor.code }} aria-hidden />}
                          {variantLabel(p)}
                        </p>
                      )}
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
                      <button type="button" onClick={() => setCartQuantity(p.id, quantity - 1)} aria-label={`One less ${productLabel(p)}`}
                        className="h-9 w-9 text-lg">−</button>
                      <span className="w-9 text-center font-medium tabular-nums">{quantity}</span>
                      <button type="button" onClick={() => setCartQuantity(p.id, Math.min(max, quantity + 1))} disabled={quantity >= max}
                        aria-label={`One more ${productLabel(p)}`} className="h-9 w-9 text-lg disabled:text-gray-300">+</button>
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
                  <span className="text-amber-900">{i.product ? productLabel(i.product) : "Removed product"}{i.product && " (out of stock)"}</span>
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
            <dd className="tabular-nums">{deliveryCharge === 0 ? <span className="font-medium text-emerald-700">Free</span> : formatINR(deliveryCharge)}</dd>
          </div>
          <div className="flex justify-between border-t border-gray-200 pt-3 text-base font-bold">
            <dt>Total</dt><dd className="tabular-nums">{formatINR(total)}</dd>
          </div>
          <p className="text-xs text-gray-500">Inclusive of all taxes</p>
        </dl>
        {toFreeDelivery > 0 && (
          <p className="rounded-lg bg-indigo-50 px-3 py-2 text-sm text-indigo-700">
            Add {formatINR(toFreeDelivery)} more for free delivery.
          </p>
        )}
        {available.length > 0 && (
          <Link href="/checkout" className="block rounded-lg bg-indigo-600 px-4 py-3 text-center font-semibold text-white hover:bg-indigo-700">Checkout</Link>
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
