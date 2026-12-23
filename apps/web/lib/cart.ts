"use client";

import { useSyncExternalStore } from "react";

/** One cart line. Prices are not stored: the cart page always loads current ones from the API. */
export type CartLine = { id: string; quantity: number };

const KEY = "shopease-cart-v1";
const EVENT = "shopease-cart-change";
const EMPTY: CartLine[] = [];
/** Most of one product a customer can put in the cart (also capped by stock). */
export const MAX_PER_ITEM = 20;

// Parsed value is cached so useSyncExternalStore sees the same array until the data changes.
let cachedRaw: string | null = null;
let cachedLines: CartLine[] = EMPTY;

function read(): CartLine[] {
  const raw = localStorage.getItem(KEY);
  if (raw === cachedRaw) return cachedLines;
  cachedRaw = raw;
  try {
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    cachedLines = Array.isArray(parsed)
      ? parsed.filter((l): l is CartLine => typeof l?.id === "string" && Number.isInteger(l.quantity) && l.quantity > 0)
      : EMPTY;
  } catch {
    cachedLines = EMPTY;
  }
  return cachedLines;
}

function write(lines: CartLine[]) {
  if (lines.length) localStorage.setItem(KEY, JSON.stringify(lines));
  else localStorage.removeItem(KEY);
  window.dispatchEvent(new Event(EVENT));
}

/** Adds `quantity` of a product, up to its stock. Returns how many were actually added. */
export function addToCart(id: string, stock: number, quantity = 1): number {
  const lines = read();
  const current = lines.find((l) => l.id === id)?.quantity ?? 0;
  const next = Math.min(current + quantity, stock, MAX_PER_ITEM);
  if (next <= current) return 0;
  write(current ? lines.map((l) => (l.id === id ? { ...l, quantity: next } : l)) : [...lines, { id, quantity: next }]);
  return next - current;
}

/** Sets a line's quantity; 0 removes it. */
export function setCartQuantity(id: string, quantity: number) {
  const lines = read();
  write(quantity > 0 ? lines.map((l) => (l.id === id ? { ...l, quantity } : l)) : lines.filter((l) => l.id !== id));
}

export function removeFromCart(id: string) {
  setCartQuantity(id, 0);
}

export function clearCart() {
  write([]);
}

function subscribe(onChange: () => void) {
  const onStorage = (e: StorageEvent) => { if (e.key === KEY) onChange(); };
  window.addEventListener(EVENT, onChange);
  window.addEventListener("storage", onStorage); // other tabs
  return () => {
    window.removeEventListener(EVENT, onChange);
    window.removeEventListener("storage", onStorage);
  };
}

/** The cart, from localStorage (empty while rendering on the server). */
export function useCart(): CartLine[] {
  return useSyncExternalStore(subscribe, read, () => EMPTY);
}

/** Total number of items in the cart. */
export function useCartCount(): number {
  return useCart().reduce((sum, l) => sum + l.quantity, 0);
}
