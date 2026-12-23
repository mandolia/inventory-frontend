"use client";

import { useSyncExternalStore } from "react";

/** One line of the billing desk's current bill. */
export type CartLine = { id: string; quantity: number };

const KEY = "pos-cart-v1";
const EVENT = "pos-cart-change";
const EMPTY: CartLine[] = [];

// Cache the parsed value so useSyncExternalStore gets the same array until the data changes.
let cachedRaw: string | null = null;
let cachedLines: CartLine[] = EMPTY;

function read(): CartLine[] {
  const raw = localStorage.getItem(KEY);
  if (raw === cachedRaw) return cachedLines;
  cachedRaw = raw;
  try {
    const parsed = raw ? (JSON.parse(raw) as CartLine[]) : EMPTY;
    cachedLines = Array.isArray(parsed)
      ? parsed.filter((l) => typeof l?.id === "string" && Number.isInteger(l.quantity) && l.quantity > 0)
      : EMPTY;
  } catch {
    cachedLines = EMPTY;
  }
  return cachedLines;
}

/** Saves the bill; every open page (and other tabs) updates. */
export function writeCart(lines: CartLine[]) {
  if (lines.length) localStorage.setItem(KEY, JSON.stringify(lines));
  else localStorage.removeItem(KEY);
  window.dispatchEvent(new Event(EVENT));
}

export function clearCart() {
  writeCart([]);
}

/** Adds one unit of a product, up to `stock`. Returns false when that would exceed the stock. */
export function addToCart(id: string, stock: number) {
  const lines = read();
  const current = lines.find((l) => l.id === id)?.quantity ?? 0;
  if (current + 1 > stock) return false;
  writeCart(current ? lines.map((l) => (l.id === id ? { ...l, quantity: current + 1 } : l)) : [...lines, { id, quantity: 1 }]);
  return true;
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

/** The current bill, kept in localStorage so it survives page changes and refreshes. */
export function useCart(): CartLine[] {
  return useSyncExternalStore(subscribe, read, () => EMPTY);
}
