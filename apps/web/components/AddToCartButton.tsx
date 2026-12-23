"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { MAX_PER_ITEM, addToCart, useCart } from "@/lib/cart";

type Props = {
  id: string;
  name: string;
  stock: number;
  /** "lg" adds a quantity picker (product page); "sm" is a single button (product cards). */
  size?: "sm" | "lg";
};

export default function AddToCartButton({ id, name, stock, size = "sm" }: Props) {
  const inCart = useCart().find((l) => l.id === id)?.quantity ?? 0;
  const limit = Math.min(stock, MAX_PER_ITEM);
  const canAdd = Math.max(0, limit - inCart);
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  // "Added ✓" feedback for a moment after clicking.
  useEffect(() => {
    if (!added) return;
    const timer = setTimeout(() => setAdded(false), 1800);
    return () => clearTimeout(timer);
  }, [added]);

  const qty = Math.min(quantity, Math.max(1, canAdd));

  function add() {
    if (addToCart(id, stock, size === "lg" ? qty : 1) > 0) {
      setAdded(true);
      setQuantity(1);
    }
  }

  const base =
    "rounded-lg bg-indigo-600 font-medium text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-gray-300";
  const label =
    stock === 0 ? "Out of stock" : canAdd === 0 ? "Max in cart" : added ? "Added ✓" : "Add to cart";

  if (size === "sm") {
    return (
      <button type="button" onClick={add} disabled={canAdd === 0} aria-label={`Add ${name} to cart`}
        className={`${base} px-3 py-2 text-sm`}>
        {label}
      </button>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      {stock > 0 && canAdd > 0 && (
        <div className="flex items-center rounded-lg ring-1 ring-gray-300">
          <button type="button" onClick={() => setQuantity((q) => Math.max(1, q - 1))} disabled={qty <= 1}
            aria-label="Decrease quantity" className="h-12 w-11 text-lg disabled:text-gray-300">−</button>
          <span className="w-10 text-center font-semibold tabular-nums" aria-live="polite">{qty}</span>
          <button type="button" onClick={() => setQuantity((q) => Math.min(canAdd, q + 1))} disabled={qty >= canAdd}
            aria-label="Increase quantity" className="h-12 w-11 text-lg disabled:text-gray-300">+</button>
        </div>
      )}
      <button type="button" onClick={add} disabled={canAdd === 0} className={`${base} px-6 py-3 font-semibold`}>
        {label}
      </button>
      {inCart > 0 && (
        <Link href="/cart" className="text-sm font-medium text-indigo-600 hover:underline">
          {inCart} in cart · View cart →
        </Link>
      )}
    </div>
  );
}
