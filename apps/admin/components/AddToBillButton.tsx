"use client";

import { fmt } from "@/i18n/config";
import { useI18n } from "@/i18n/client";
import { addToCart, useCart } from "@/lib/posCart";

/** Puts one unit of the product on the billing desk's current bill. */
export default function AddToBillButton({ id, name, stock }: { id: string; name: string; stock: number }) {
  const t = useI18n().m.pos;
  const inBill = useCart().find((l) => l.id === id)?.quantity ?? 0;
  const atLimit = inBill >= stock;

  return (
    <button
      type="button"
      disabled={atLimit}
      onClick={() => { if (!addToCart(id, stock)) alert(fmt(t.onlyInStock, { stock, name })); }}
      title={stock === 0 ? t.outOfStock : atLimit ? t.allOnBill : fmt(t.addToBillTitle, { name })}
      className="rounded-md px-2 py-1 text-sm font-medium text-emerald-700 hover:bg-emerald-50 disabled:cursor-not-allowed disabled:text-gray-400 disabled:hover:bg-transparent"
    >
      {stock === 0 ? t.outOfStock : inBill ? fmt(t.inBill, { count: inBill }) : t.addToBill}
    </button>
  );
}
