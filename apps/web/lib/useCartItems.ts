"use client";

import { useEffect, useState } from "react";
import { deliveryChargeFor, roundMoney, type Product, type StoreSettings } from "@shopease/shared";
import { http } from "@/lib/axios";
import { MAX_PER_ITEM, setCartQuantity, useCart } from "@/lib/cart";
import { getProductsByIds } from "@/lib/services/products";

/** The cart with current product details, prices and delivery charge from the API. */
export function useCartItems() {
  const lines = useCart();
  const idsKey = lines.map((l) => l.id).sort().join(",");
  // Keyed by the cart's product ids when they were loaded.
  const [loaded, setLoaded] = useState<{ key: string; products: Map<string, Product>; charge: number } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [round, setRound] = useState(0);

  useEffect(() => {
    if (!idsKey) return;
    let cancelled = false;
    Promise.all([getProductsByIds(idsKey.split(",")), http.get<StoreSettings>("/api/settings")])
      .then(([products, settings]) => {
        if (cancelled) return;
        setLoaded({ key: idsKey, products: new Map(products.data.map((p) => [p.id, p])), charge: settings.data.deliveryCharge ?? 0 });
        setError(null);
      })
      .catch(() => { if (!cancelled) setError("Couldn't load your cart. Please try again."); });
    return () => { cancelled = true; };
  }, [idsKey, round]);

  // Stock may have dropped since the item was added: lower the quantity to what is left.
  useEffect(() => {
    if (!loaded) return;
    for (const line of lines) {
      const p = loaded.products.get(line.id);
      if (p && p.stock > 0 && line.quantity > Math.min(p.stock, MAX_PER_ITEM)) setCartQuantity(line.id, Math.min(p.stock, MAX_PER_ITEM));
    }
  }, [loaded, lines]);

  const ready = loaded?.key === idsKey ? loaded : null;
  const items = lines.map((l) => ({ ...l, product: ready?.products.get(l.id) }));
  const available = items.filter((i): i is typeof i & { product: Product } => !!i.product && i.product.stock > 0);
  const unavailable = items.filter((i) => !i.product || i.product.stock === 0);

  const subtotal = roundMoney(available.reduce((sum, i) => sum + i.product.price * i.quantity, 0));
  const savings = roundMoney(
    available.reduce((sum, i) => sum + Math.max(0, (i.product.oldPrice ?? i.product.price) - i.product.price) * i.quantity, 0),
  );
  const deliveryCharge = available.length ? deliveryChargeFor(subtotal, ready?.charge ?? 0) : 0;

  return {
    lines,
    loading: !ready,
    error,
    available,
    unavailable,
    itemCount: available.reduce((sum, i) => sum + i.quantity, 0),
    subtotal,
    savings,
    deliveryCharge,
    total: roundMoney(subtotal + deliveryCharge),
    /** Fetches prices and stock again. */
    reload: () => setRound((n) => n + 1),
  };
}
