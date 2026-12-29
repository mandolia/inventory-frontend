"use client";

import Link from "next/link";
import { useState } from "react";
import { MAX_VARIANTS, formatINR, generateEan13, productLabel, type ColorItem, type Product, type SizeItem } from "@shopease/shared";
import { PrintLabelButton } from "@/components/Barcode";
import ColorPicker from "@/components/ColorPicker";
import ProductImages from "@/components/ProductImages";
import { fmt } from "@/i18n/config";
import { useI18n } from "@/i18n/client";

/** One size / colour of the product, as typed in the form. */
export type VariantRow = {
  key: string;
  /** Set once the variant is saved. */
  id?: string;
  stockWas?: number;
  size: string;
  productColor: string;
  price: string;
  oldPrice: string;
  costPrice: string;
  stock: string;
  sku: string;
  barcode: string;
  /** Paths of its own pictures. */
  images: string[];
  isActive: boolean;
};

let nextKey = 0;

export function toRow(product?: Product): VariantRow {
  return {
    key: product?.id ?? `new-${nextKey++}`,
    id: product?.id,
    stockWas: product?.stock,
    size: product?.size?.id ?? "",
    productColor: product?.productColor?.id ?? "",
    price: product?.price?.toString() ?? "",
    oldPrice: product?.oldPrice?.toString() ?? "",
    costPrice: product?.costPrice?.toString() ?? "",
    stock: (product?.stock ?? 0).toString(),
    sku: product?.sku ?? "",
    barcode: product?.barcode ?? "",
    images: product?.images ?? [],
    isActive: product?.isActive ?? true,
  };
}

/** The variant as the API expects it: empty fields are left out. */
export function toPayload({ id, stockWas, isActive, images, size, productColor, price, oldPrice, costPrice, stock, sku, barcode }: VariantRow) {
  const texts = Object.entries({ size, productColor, price, oldPrice, costPrice, stock, sku, barcode }).filter(([, v]) => v.trim() !== "");
  return { ...Object.fromEntries(texts), id, stockWas, isActive, images };
}

type Props = {
  productName: string;
  rows: VariantRow[];
  onChange: React.Dispatch<React.SetStateAction<VariantRow[]>>;
  /** See ProductImages. */
  imageBase: string;
  onBusy: (change: number) => void;
  /** Colours offered for the chosen category. */
  colors: ColorItem[];
  sizes: SizeItem[];
  /** Messages by field path, e.g. "variants.0.price". */
  errors: Record<string, string>;
};

const input =
  "mt-1 block w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200";

function Field({ id, label, error, children }: { id: string; label: string; error?: string; children: React.ReactNode }) {
  return (
    <div className="min-w-0">
      <label htmlFor={id} className="block text-xs font-medium text-gray-600">{label}</label>
      {children}
      {error && <p className="mt-1 text-xs text-rose-600">{error}</p>}
    </div>
  );
}

const toggle = <T,>(list: T[], item: T) => (list.includes(item) ? list.filter((x) => x !== item) : [...list, item]);

export default function ProductVariants({ productName, rows, onChange, colors, sizes, errors, imageBase, onBusy }: Props) {
  const { m } = useI18n();
  const t = m.variants;

  // The "create several at once" box.
  const [pickedSizes, setPickedSizes] = useState<string[]>([]);
  const [pickedColors, setPickedColors] = useState<string[]>([]);
  const [newPrice, setNewPrice] = useState("");
  const [newStock, setNewStock] = useState("");

  const activeSizes = sizes.filter((s) => s.isActive);
  // Colours that no longer fit after a category change are left out.
  const chosenColors = colors.filter((c) => pickedColors.includes(c.id));
  const picked = pickedSizes.length > 0 || chosenColors.length > 0;
  const missing = !picked
    ? []
    : (pickedSizes.length ? pickedSizes : [""])
        .flatMap((size) => (chosenColors.length ? chosenColors.map((c) => c.id) : [""]).map((productColor) => ({ size, productColor })))
        .filter((combo) => !rows.some((r) => r.size === combo.size && r.productColor === combo.productColor));
  const tooMany = rows.length + missing.length > MAX_VARIANTS;

  const labelOf = (row: Pick<VariantRow, "size" | "productColor">, name = "") =>
    productLabel({
      name,
      size: sizes.find((s) => s.id === row.size),
      productColor: colors.find((c) => c.id === row.productColor),
    });

  function createMissing() {
    const next = [...rows];
    for (const combo of missing) {
      const only = next.length === 1 ? next[0] : null;
      if (only && !only.size && !only.productColor) {
        // The product had no size or colour yet: its row becomes the first variant and keeps its price, stock and barcode.
        next[0] = { ...only, ...combo, price: only.price || newPrice, stock: only.id ? only.stock : newStock || only.stock };
        continue;
      }
      const sameSize = next.find((r) => r.size === combo.size && r.price);
      next.push({ ...toRow(), ...combo, price: newPrice || sameSize?.price || "", stock: newStock || "0" });
    }
    onChange(next);
    setPickedSizes([]);
    setPickedColors([]);
  }

  const update = (key: string, changes: Partial<VariantRow>) => onChange((current) => current.map((r) => (r.key === key ? { ...r, ...changes } : r)));

  /** Gives the row's pictures to every other size of the same colour. */
  const copyImages = (row: VariantRow) =>
    onChange((current) => current.map((r) => (r.productColor === row.productColor ? { ...r, images: row.images } : r)));

  function remove(row: VariantRow) {
    if (row.id && !confirm(fmt(t.confirmRemove, { name: labelOf(row, productName) }))) return;
    onChange(rows.filter((r) => r.key !== row.key));
  }

  return (
    <section className="space-y-4 border-t border-gray-200 pt-5">
      <div>
        <h2 className="font-semibold">{t.title}</h2>
        <p className="mt-1 text-sm text-gray-500">{t.hint}</p>
      </div>

      <div className="space-y-4 rounded-lg bg-gray-50 p-4 ring-1 ring-gray-200">
        <div role="group" aria-label={t.sizes}>
          <p className="text-sm font-medium text-gray-700">{t.sizes}</p>
          {activeSizes.length === 0 ? (
            <p className="mt-1 text-xs text-gray-500">
              {m.products.noSizesYet} <Link href="/sizes/new" className="text-indigo-600 hover:underline">{m.products.addSize}</Link>.
            </p>
          ) : (
            <div className="mt-2 flex flex-wrap gap-2">
              {activeSizes.map((s) => (
                <button key={s.id} type="button" aria-pressed={pickedSizes.includes(s.id)} onClick={() => setPickedSizes(toggle(pickedSizes, s.id))}
                  className={`rounded-full px-3 py-1 text-sm font-medium ring-1 ${
                    pickedSizes.includes(s.id) ? "bg-indigo-600 text-white ring-indigo-600" : "bg-white text-gray-700 ring-gray-300 hover:bg-gray-50"
                  }`}>
                  {s.name}
                </button>
              ))}
            </div>
          )}
        </div>

        <div>
          <label htmlFor="variant-colors" className="text-sm font-medium text-gray-700">{t.colours}</label>
          <ColorPicker id="variant-colors" colors={colors.filter((c) => !pickedColors.includes(c.id))} value="" placeholder={t.addColour}
            onChange={(id) => { if (id) setPickedColors([...pickedColors, id]); }} />
          {colors.length === 0 && (
            <p className="mt-1 text-xs text-gray-500">
              {m.products.noColoursYet} <Link href="/colors" className="text-indigo-600 hover:underline">{m.products.addColour}</Link>.
            </p>
          )}
          {chosenColors.length > 0 && (
            <ul className="mt-2 flex flex-wrap gap-2">
              {chosenColors.map((c) => (
                <li key={c.id} className="flex items-center gap-2 rounded-full bg-white py-1 pl-2 pr-1 text-sm ring-1 ring-gray-300">
                  <span className="h-4 w-4 rounded-full ring-1 ring-gray-300" style={{ backgroundColor: c.code }} aria-hidden />
                  {c.title}
                  <button type="button" onClick={() => setPickedColors(toggle(pickedColors, c.id))} aria-label={fmt(t.removeColour, { name: c.title })}
                    className="rounded-full px-1.5 text-gray-500 hover:bg-gray-100">✕</button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="flex flex-wrap items-end gap-3">
          <div className="w-32">
            <Field id="variant-new-price" label={t.priceForNew}>
              <input id="variant-new-price" type="number" min="0" step="0.01" value={newPrice} onChange={(e) => setNewPrice(e.target.value)} className={input} />
            </Field>
          </div>
          <div className="w-32">
            <Field id="variant-new-stock" label={t.stockForNew}>
              <input id="variant-new-stock" type="number" min="0" step="1" value={newStock} onChange={(e) => setNewStock(e.target.value)} className={input} />
            </Field>
          </div>
          <button type="button" onClick={createMissing} disabled={missing.length === 0 || tooMany}
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50">
            {fmt(t.create, { count: missing.length })}
          </button>
        </div>
        {tooMany && <p className="text-xs text-rose-600">{fmt(t.tooMany, { max: MAX_VARIANTS })}</p>}
        {picked && missing.length === 0 && <p className="text-xs text-gray-500">{t.allExist}</p>}
      </div>

      {errors.variants && <p className="text-xs text-rose-600">{errors.variants}</p>}
      <ol className="space-y-4">
        {rows.map((row, i) => {
          const error = (field: string) => errors[`variants.${i}.${field}`];
          const id = (field: string) => `${field}-${i}`;
          const profit = row.price && row.costPrice ? Number(row.price) - Number(row.costPrice) : null;
          const label = labelOf(row, productName);
          const canCopy = row.images.length > 0 && !!row.productColor &&
            rows.some((r) => r.productColor === row.productColor && r.images.join() !== row.images.join());
          return (
            <li key={row.key} className={`space-y-3 rounded-lg p-4 ring-1 ${row.isActive ? "ring-gray-200" : "bg-gray-50 ring-gray-200"}`}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm font-semibold">{i + 1}. {labelOf(row) || t.noSizeColour}</p>
                <div className="flex items-center gap-3">
                  <label className="flex items-center gap-2 text-sm">
                    <input type="checkbox" checked={row.isActive} onChange={(e) => update(row.key, { isActive: e.target.checked })}
                      className="h-4 w-4 rounded border-gray-300 text-indigo-600" />
                    {m.common.visibleInStore}
                  </label>
                  {rows.length > 1 && (
                    <button type="button" onClick={() => remove(row)} className="rounded-md px-2 py-1 text-sm font-medium text-rose-600 hover:bg-rose-50">{t.remove}</button>
                  )}
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <Field id={id("size")} label={t.size} error={error("size")}>
                  <select id={id("size")} value={row.size} onChange={(e) => update(row.key, { size: e.target.value })} className={input}>
                    <option value="">{m.common.none}</option>
                    {sizes.filter((s) => s.isActive || s.id === row.size).map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                  </select>
                </Field>
                <Field id={id("productColor")} label={t.colour} error={error("productColor")}>
                  <ColorPicker id={id("productColor")} colors={colors} value={row.productColor} onChange={(productColor) => update(row.key, { productColor })} />
                </Field>
              </div>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <Field id={id("price")} label={m.products.price} error={error("price")}>
                  <input id={id("price")} type="number" min="0" step="0.01" required value={row.price} onChange={(e) => update(row.key, { price: e.target.value })} className={input} />
                </Field>
                <Field id={id("oldPrice")} label={t.oldPrice} error={error("oldPrice")}>
                  <input id={id("oldPrice")} type="number" min="0" step="0.01" value={row.oldPrice} onChange={(e) => update(row.key, { oldPrice: e.target.value })} className={input} />
                </Field>
                <Field id={id("costPrice")} label={t.costPrice} error={error("costPrice")}>
                  <input id={id("costPrice")} type="number" min="0" step="0.01" value={row.costPrice} onChange={(e) => update(row.key, { costPrice: e.target.value })} className={input} />
                </Field>
                <Field id={id("stock")} label={m.products.stock} error={error("stock")}>
                  <input id={id("stock")} type="number" min="0" step="1" value={row.stock} onChange={(e) => update(row.key, { stock: e.target.value })} className={input} />
                </Field>
              </div>
              {profit !== null && (
                <p className={`text-xs ${profit < 0 ? "text-rose-600" : "text-emerald-700"}`}>
                  {fmt(profit < 0 ? m.products.lossPerUnit : m.products.profitPerUnit, { amount: formatINR(Math.abs(profit)) })}
                  {Number(row.price) > 0 && fmt(m.products.margin, { percent: ((profit / Number(row.price)) * 100).toFixed(1) })}
                </p>
              )}

              <div className="grid gap-3 sm:grid-cols-2">
                <Field id={id("sku")} label={t.sku} error={error("sku")}>
                  <input id={id("sku")} value={row.sku} autoComplete="off" maxLength={40} placeholder={row.id ? t.keepCurrent : t.autoGenerated}
                    onChange={(e) => update(row.key, { sku: e.target.value.toUpperCase() })} className={`${input} font-mono`} />
                </Field>
                <Field id={id("barcode")} label={m.products.barcode} error={error("barcode")}>
                  <div className="mt-1 flex gap-2">
                    <input id={id("barcode")} value={row.barcode} autoComplete="off" placeholder={row.id ? t.keepCurrent : t.autoGenerated}
                      onChange={(e) => update(row.key, { barcode: e.target.value.trim() })}
                      // Scanners press Enter after the code: don't submit the form.
                      onKeyDown={(e) => { if (e.key === "Enter") e.preventDefault(); }}
                      className={`${input.replace("mt-1 ", "")} min-w-0 font-mono`} />
                    <button type="button" onClick={() => update(row.key, { barcode: generateEan13() })}
                      className="whitespace-nowrap rounded-lg px-3 text-sm font-medium text-indigo-700 ring-1 ring-indigo-200 hover:bg-indigo-50">
                      {m.products.generate}
                    </button>
                  </div>
                </Field>
              </div>
              <ProductImages id={id("images")} label={t.variantImages} images={row.images} imageBase={imageBase} onBusy={onBusy} error={error("images")}
                onChange={(next) => onChange((current) => current.map((r) => (r.key === row.key ? { ...r, images: next(r.images) } : r)))} />
              {canCopy && (
                <button type="button" onClick={() => copyImages(row)} className="text-sm font-medium text-indigo-700 hover:underline">
                  {fmt(t.copyImages, { colour: colors.find((c) => c.id === row.productColor)?.title ?? "" })}
                </button>
              )}
              {row.barcode && <PrintLabelButton value={row.barcode} name={label} price={row.price ? Number(row.price) : undefined} />}
            </li>
          );
        })}
      </ol>
    </section>
  );
}
