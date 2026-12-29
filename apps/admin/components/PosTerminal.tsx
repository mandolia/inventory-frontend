"use client";

import { useMemo, useRef, useState, useTransition } from "react";
import { PAYMENT_METHODS, formatINR, includedTax, roundMoney, type PaymentMethod } from "@shopease/shared";
import ProductThumb from "@/components/ProductThumb";
import { fmt } from "@/i18n/config";
import { useI18n } from "@/i18n/client";
import { createSale } from "@/lib/actions";
import { clearCart, useCart, writeCart } from "@/lib/posCart";

/** What the desk needs to know about a product. */
export type PosProduct = {
  id: string;
  /** With size and colour. */
  name: string;
  sku?: string;
  barcode?: string;
  price: number;
  stock: number;
  emoji: string;
  /** Absolute URL of its picture. */
  image?: string;
  isActive: boolean;
};

const input =
  "block w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200";

export default function PosTerminal({ products, taxRate }: { products: PosProduct[]; taxRate: number }) {
  const { m } = useI18n();
  const t = m.pos;
  const byId = useMemo(() => new Map(products.map((p) => [p.id, p])), [products]);
  // Barcodes, and SKUs typed by hand. Barcodes come last, so they win if both happen to be the same.
  const byCode = useMemo(() => {
    const codes = (key: "sku" | "barcode") => products.flatMap((p): [string, PosProduct][] => (p[key] ? [[p[key].toLowerCase(), p]] : []));
    return new Map([...codes("sku"), ...codes("barcode")]);
  }, [products]);

  // The current bill lives in localStorage, so "Add to bill" on the Products page lands here too.
  const lines = useCart();
  const [scan, setScan] = useState("");
  const [search, setSearch] = useState("");
  const [discount, setDiscount] = useState("");
  const [payment, setPayment] = useState<PaymentMethod>("Cash");
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [message, setMessage] = useState<{ tone: "error" | "ok"; text: string } | null>(null);
  const [pending, startTransition] = useTransition();
  const scanRef = useRef<HTMLInputElement>(null);

  const cart = lines.map((l) => ({ ...l, product: byId.get(l.id)! })).filter((l) => l.product);
  const subtotal = roundMoney(cart.reduce((sum, l) => sum + l.product.price * l.quantity, 0));
  const discountValue = Math.min(Math.max(Number(discount) || 0, 0), subtotal);
  const total = roundMoney(subtotal - discountValue);
  const tax = includedTax(total, taxRate);
  const itemCount = cart.reduce((sum, l) => sum + l.quantity, 0);

  const matches = search.trim()
    ? products
        .filter((p) => {
          // Every word must match, so "oxide 500 coral" finds one size and colour.
          const text = `${p.name} ${p.sku ?? ""} ${p.barcode ?? ""}`.toLowerCase();
          return search.trim().toLowerCase().split(/\s+/).every((word) => text.includes(word));
        })
        .slice(0, 30)
    : [];

  function quantityOf(id: string) {
    return lines.find((l) => l.id === id)?.quantity ?? 0;
  }

  /** Adds one unit (or sets a quantity), refusing more than is in stock. */
  function setQuantity(product: PosProduct, quantity: number) {
    if (quantity > product.stock) {
      setMessage({ tone: "error", text: fmt(t.onlyInStock, { stock: product.stock, name: product.name }) });
      return false;
    }
    writeCart(
      quantity <= 0
        ? lines.filter((l) => l.id !== product.id)
        : lines.some((l) => l.id === product.id)
          ? lines.map((l) => (l.id === product.id ? { ...l, quantity } : l))
          : [...lines, { id: product.id, quantity }],
    );
    return true;
  }

  function add(product: PosProduct) {
    if (setQuantity(product, quantityOf(product.id) + 1)) {
      setMessage({ tone: "ok", text: fmt(t.added, { name: product.name }) });
    }
    scanRef.current?.focus();
  }

  function onScan(e: React.FormEvent) {
    e.preventDefault();
    const code = scan.trim();
    if (!code) return;
    const product = byCode.get(code.toLowerCase());
    if (product) add(product);
    else setMessage({ tone: "error", text: fmt(t.noBarcode, { code }) });
    setScan("");
  }

  function clear() {
    clearCart();
    setDiscount("");
    setCustomerName("");
    setCustomerPhone("");
    setPayment("Cash");
    setMessage(null);
    scanRef.current?.focus();
  }

  function checkout() {
    setMessage(null);
    startTransition(async () => {
      const result = await createSale({
        items: cart.map((l) => ({ product: l.id, quantity: l.quantity })),
        discount: discountValue,
        paymentMethod: payment,
        customerName,
        customerPhone,
      });
      // On success the action opens the bill (which empties the cart), so we only get here on failure.
      if (result?.error) {
        const details = result.issues?.map((i) => i.message).join(" · ");
        setMessage({ tone: "error", text: details ? `${result.error}: ${details}` : result.error });
      }
    });
  }

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      {/* Left: find products + cart */}
      <div className="space-y-4 lg:col-span-2">
        <div className="grid gap-3 rounded-xl bg-white p-4 shadow-sm ring-1 ring-gray-200 sm:grid-cols-2">
          <form onSubmit={onScan}>
            <label htmlFor="scan" className="text-sm font-medium text-gray-700">{t.scanBarcode}</label>
            <input
              id="scan"
              ref={scanRef}
              autoFocus
              autoComplete="off"
              value={scan}
              onChange={(e) => setScan(e.target.value)}
              placeholder={t.scanPlaceholder}
              className={`${input} mt-1 font-mono`}
            />
          </form>
          <div className="relative">
            <label htmlFor="search" className="text-sm font-medium text-gray-700">{t.searchProduct}</label>
            <input
              id="search"
              autoComplete="off"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t.searchPlaceholder}
              className={`${input} mt-1`}
            />
            {matches.length > 0 && (
              <ul className="absolute z-10 mt-1 max-h-80 w-full overflow-auto rounded-lg bg-white py-1 shadow-lg ring-1 ring-gray-200">
                {matches.map((p) => (
                  <li key={p.id}>
                    <button
                      type="button"
                      disabled={p.stock === 0}
                      onClick={() => { add(p); setSearch(""); }}
                      className="flex w-full items-center gap-3 px-3 py-2 text-left text-sm hover:bg-indigo-50 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <ProductThumb src={p.image} emoji={p.emoji} />
                      <span className="min-w-0 flex-1">
                        <span className="block font-medium">{p.name}</span>
                        <span className="block font-mono text-xs text-gray-400">{p.barcode}</span>
                      </span>
                      <span className="text-right">
                        <span className="block tabular-nums">{formatINR(p.price)}</span>
                        <span className={`block text-xs ${p.stock === 0 ? "text-rose-600" : "text-gray-500"}`}>
                          {p.stock === 0 ? t.outOfStock : fmt(t.inStock, { count: p.stock })}
                        </span>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {message && (
          <p role="status" className={`rounded-lg px-3 py-2 text-sm ${message.tone === "error" ? "bg-rose-50 text-rose-700" : "bg-emerald-50 text-emerald-700"}`}>
            {message.text}
          </p>
        )}

        <div className="overflow-x-auto rounded-xl bg-white shadow-sm ring-1 ring-gray-200">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-gray-200 bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
              <tr>
                <th className="px-4 py-3">{t.product}</th>
                <th className="px-4 py-3 text-right">{t.price}</th>
                <th className="px-4 py-3 text-center">{t.qty}</th>
                <th className="px-4 py-3 text-right">{t.amount}</th>
                <th className="px-4 py-3" aria-label={t.remove} />
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {cart.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-4 py-12 text-center text-gray-400">{t.emptyCart}</td>
                </tr>
              )}
              {cart.map(({ product: p, quantity }) => (
                <tr key={p.id}>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <ProductThumb src={p.image} emoji={p.emoji} />
                      <div>
                        <p className="font-medium">{p.name}</p>
                        <p className="text-xs text-gray-400">
                          {fmt(t.leftAfterSale, { count: p.stock - quantity })}{!p.isActive && t.inactiveInStore}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums">{formatINR(p.price)}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-center gap-1">
                      <button type="button" onClick={() => setQuantity(p, quantity - 1)} aria-label={fmt(t.oneLess, { name: p.name })}
                        className="h-8 w-8 rounded-md ring-1 ring-gray-300 hover:bg-gray-50">−</button>
                      <input
                        type="number"
                        min={1}
                        max={p.stock}
                        value={quantity}
                        aria-label={fmt(t.quantityOf, { name: p.name })}
                        onChange={(e) => { const n = Math.floor(Number(e.target.value)); if (n >= 1) setQuantity(p, n); }}
                        className="h-8 w-14 rounded-md border border-gray-300 text-center tabular-nums"
                      />
                      <button type="button" onClick={() => setQuantity(p, quantity + 1)} aria-label={fmt(t.oneMore, { name: p.name })}
                        className="h-8 w-8 rounded-md ring-1 ring-gray-300 hover:bg-gray-50">+</button>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-right font-medium tabular-nums">{formatINR(roundMoney(p.price * quantity))}</td>
                  <td className="px-2 py-3 text-right">
                    <button type="button" onClick={() => setQuantity(p, 0)} aria-label={fmt(t.removeItem, { name: p.name })}
                      className="rounded-md px-2 py-1 text-rose-600 hover:bg-rose-50">✕</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Right: bill summary */}
      <div className="space-y-4">
        <div className="space-y-3 rounded-xl bg-white p-5 shadow-sm ring-1 ring-gray-200">
          <h2 className="font-semibold">{t.customerOptional}</h2>
          <input value={customerName} onChange={(e) => setCustomerName(e.target.value)} placeholder={t.customerName} maxLength={80} className={input} />
          <input value={customerPhone} onChange={(e) => setCustomerPhone(e.target.value)} placeholder={t.customerPhone} maxLength={20} inputMode="tel" className={input} />
        </div>

        <div className="space-y-3 rounded-xl bg-white p-5 shadow-sm ring-1 ring-gray-200">
          <div className="flex justify-between text-sm">
            <span className="text-gray-500">{t.items}</span>
            <span className="tabular-nums">{itemCount}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-gray-500">{t.subtotal}</span>
            <span className="tabular-nums">{formatINR(subtotal)}</span>
          </div>
          <div className="flex items-center justify-between gap-3 text-sm">
            <label htmlFor="discount" className="text-gray-500">{t.discountRs}</label>
            <input id="discount" type="number" min={0} step="0.01" value={discount} onChange={(e) => setDiscount(e.target.value)}
              placeholder="0" className="w-28 rounded-lg border border-gray-300 px-2 py-1 text-right tabular-nums" />
          </div>
          <div className="flex justify-between border-t border-gray-200 pt-3 text-lg font-bold">
            <span>{t.total}</span>
            <span className="tabular-nums">{formatINR(total)}</span>
          </div>
          {taxRate > 0 && (
            <p className="text-right text-xs text-gray-500">{fmt(t.includesGst, { rate: taxRate, tax: formatINR(tax) })}</p>
          )}

          <fieldset>
            <legend className="text-sm text-gray-500">{t.payment}</legend>
            <div className="mt-2 grid grid-cols-3 gap-2">
              {PAYMENT_METHODS.map((method) => (
                <label key={method} className={`cursor-pointer rounded-lg px-3 py-2 text-center text-sm font-medium ring-1 ${
                  payment === method ? "bg-indigo-600 text-white ring-indigo-600" : "ring-gray-300 hover:bg-gray-50"
                }`}>
                  <input type="radio" name="payment" value={method} checked={payment === method} onChange={() => setPayment(method)} className="sr-only" />
                  {t.paymentMethods[method] ?? method}
                </label>
              ))}
            </div>
          </fieldset>

          <button type="button" onClick={checkout} disabled={pending || cart.length === 0}
            className="w-full rounded-lg bg-emerald-600 px-4 py-3 text-lg font-semibold text-white hover:bg-emerald-700 disabled:opacity-50">
            {pending ? t.completing : fmt(t.completeSale, { total: formatINR(total) })}
          </button>
          <button type="button" onClick={clear} disabled={pending || (cart.length === 0 && !discount && !customerName && !customerPhone)}
            className="w-full rounded-lg px-4 py-2 text-sm font-medium text-gray-600 ring-1 ring-gray-300 hover:bg-gray-50 disabled:opacity-50">
            {t.clearBill}
          </button>
        </div>
      </div>
    </div>
  );
}
