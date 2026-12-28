"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { BADGES, PRODUCT_COLORS, formatINR, generateEan13, isColorOfferedFor, type ColorItem, type Product } from "@shopease/shared";
import { BarcodeSvg, PrintLabelButton } from "@/components/Barcode";
import ColorPicker from "@/components/ColorPicker";
import { fmt } from "@/i18n/config";
import { useI18n } from "@/i18n/client";
import type { FormState } from "@/lib/actions";

/** A category or sub-category option; `category` is the parent id (sub-categories only). */
type Option = { id: string; name: string; isActive: boolean; category?: string };

type Props = {
  action: (prev: FormState, formData: FormData) => Promise<FormState>;
  product?: Product;
  categories: Option[];
  subCategories: Option[];
  /** All colours; the form offers the active ones that fit the chosen category and sub-category. */
  colors: ColorItem[];
  submitLabel: string;
};

const input =
  "mt-1 block w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200";

function Field({ label, name, error, children }: { label: string; name: string; error?: string; children: React.ReactNode }) {
  return (
    <div>
      <label htmlFor={name} className="block text-sm font-medium text-gray-700">{label}</label>
      {children}
      {error && <p className="mt-1 text-xs text-rose-600">{error}</p>}
    </div>
  );
}

export default function ProductForm({ action, product, categories, subCategories, colors, submitLabel }: Props) {
  const { m } = useI18n();
  const t = m.products;
  const [state, formAction, pending] = useActionState(action, {});
  const errors = state.fieldErrors ?? {};

  // Live preview of the card
  const [name, setName] = useState(product?.name ?? "");
  const [emoji, setEmoji] = useState(product?.emoji ?? "📦");
  const [color, setColor] = useState<string>(product?.color ?? "bg-gray-50");
  const [price, setPrice] = useState(product?.price?.toString() ?? "");
  const [costPrice, setCostPrice] = useState(product?.costPrice?.toString() ?? "");
  const [barcode, setBarcode] = useState(product?.barcode ?? "");
  const profit = price && costPrice ? Number(price) - Number(costPrice) : null;

  // The sub-category list follows the chosen category.
  const [categoryId, setCategoryId] = useState(product?.category?.id ?? "");
  const [subCategoryId, setSubCategoryId] = useState(product?.subCategory?.id ?? "");
  const subOptions = subCategories.filter((s) => s.category === categoryId);

  const [productColorId, setProductColorId] = useState(product?.productColor?.id ?? "");
  // Only those offered for the chosen category / sub-category, and the one the product already has.
  const colorFits = (c: ColorItem, category: string, subCategory: string) =>
    c.id === product?.productColor?.id || (c.isActive && isColorOfferedFor(c, category, subCategory));
  const colorOptions = colors.filter((c) => colorFits(c, categoryId, subCategoryId));
  function chooseCategory(category: string, subCategory: string) {
    setCategoryId(category);
    setSubCategoryId(subCategory);
    const current = colors.find((c) => c.id === productColorId);
    if (current && !colorFits(current, category, subCategory)) setProductColorId("");
  }
  return (
    <form action={formAction} className="grid gap-6 lg:grid-cols-3">
      <div className="space-y-5 rounded-xl bg-white p-6 shadow-sm ring-1 ring-gray-200 lg:col-span-2">
        <Field label={m.common.name} name="name" error={errors.name}>
          <input id="name" name="name" required defaultValue={product?.name} onChange={(e) => setName(e.target.value)} className={input} />
        </Field>
        <Field label={m.common.description} name="description" error={errors.description}>
          <textarea id="description" name="description" rows={3} defaultValue={product?.description} className={input} />
        </Field>

        <div className="grid gap-5 sm:grid-cols-2">
          <Field label={t.category} name="category" error={errors.category}>
            <select id="category" name="category" required value={categoryId}
              onChange={(e) => chooseCategory(e.target.value, "")} className={input}>
              <option value="" disabled>{t.chooseCategory}</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}{c.isActive ? "" : t.hiddenSuffix}</option>
              ))}
            </select>
            {categories.length === 0 && (
              <p className="mt-1 text-xs text-gray-500">
                {t.noCategoriesYet} <Link href="/categories/new" className="text-indigo-600 hover:underline">{t.addOneFirst}</Link>.
              </p>
            )}
          </Field>
          <Field label={t.subCategoryOptional} name="subCategory" error={errors.subCategory}>
            <select id="subCategory" name="subCategory" value={subCategoryId} disabled={!categoryId}
              onChange={(e) => chooseCategory(categoryId, e.target.value)} className={`${input} disabled:bg-gray-50 disabled:text-gray-400`}>
              <option value="">{!categoryId ? t.chooseCategoryFirst : subOptions.length ? m.common.none : t.noSubCategories}</option>
              {subOptions.map((s) => (
                <option key={s.id} value={s.id}>{s.name}{s.isActive ? "" : t.hiddenSuffix}</option>
              ))}
            </select>
          </Field>
          <Field label={t.badge} name="badge" error={errors.badge}>
            <select id="badge" name="badge" defaultValue={product?.badge ?? ""} className={input}>
              <option value="">{m.common.none}</option>
              {BADGES.map((b) => <option key={b} value={b}>{t.badges[b] ?? b}</option>)}
            </select>
          </Field>
          <Field label={t.productColour} name="productColor" error={errors.productColor}>
            <ColorPicker id="productColor" name="productColor" colors={colorOptions} value={productColorId} onChange={setProductColorId} />
            {colorOptions.length === 0 && (
              <p className="mt-1 text-xs text-gray-500">
                {t.noColoursYet} <Link href="/colors" className="text-indigo-600 hover:underline">{t.addColour}</Link>.
              </p>
            )}
          </Field>
          <Field label={t.price} name="price" error={errors.price}>
            <input id="price" name="price" type="number" min="0" step="0.01" required defaultValue={product?.price}
              onChange={(e) => setPrice(e.target.value)} className={input} />
          </Field>
          <Field label={t.oldPrice} name="oldPrice" error={errors.oldPrice}>
            <input id="oldPrice" name="oldPrice" type="number" min="0" step="0.01" defaultValue={product?.oldPrice} className={input} />
          </Field>
          <Field label={t.costPrice} name="costPrice" error={errors.costPrice}>
            <input id="costPrice" name="costPrice" type="number" min="0" step="0.01" value={costPrice}
              onChange={(e) => setCostPrice(e.target.value)} className={input} />
            {profit !== null && (
              <p className={`mt-1 text-xs ${profit < 0 ? "text-rose-600" : "text-emerald-700"}`}>
                {fmt(profit < 0 ? t.lossPerUnit : t.profitPerUnit, { amount: formatINR(Math.abs(profit)) })}
                {Number(price) > 0 && fmt(t.margin, { percent: ((profit / Number(price)) * 100).toFixed(1) })}
              </p>
            )}
          </Field>
          <Field label={product ? t.barcodeLabelEdit : t.barcodeLabelNew} name="barcode" error={errors.barcode}>
            <div className="mt-1 flex gap-2">
              <input id="barcode" name="barcode" value={barcode} autoComplete="off" placeholder={product ? t.barcodePlaceholderEdit : t.barcodePlaceholderNew}
                onChange={(e) => setBarcode(e.target.value.trim())}
                // Scanners press Enter after the code: don't submit the form.
                onKeyDown={(e) => { if (e.key === "Enter") e.preventDefault(); }}
                className={`${input.replace("mt-1 ", "")} font-mono`} />
              <button type="button" onClick={() => setBarcode(generateEan13())}
                className="whitespace-nowrap rounded-lg px-3 text-sm font-medium text-indigo-700 ring-1 ring-indigo-200 hover:bg-indigo-50">
                {t.generate}
              </button>
            </div>
          </Field>
          <Field label={t.stock} name="stock" error={errors.stock}>
            <input id="stock" name="stock" type="number" min="0" step="1" defaultValue={product?.stock ?? 0} className={input} />
          </Field>
          <Field label={t.emoji} name="emoji" error={errors.emoji}>
            <input id="emoji" name="emoji" defaultValue={product?.emoji ?? "📦"} onChange={(e) => setEmoji(e.target.value)} className={input} />
          </Field>
          <Field label={t.rating} name="rating" error={errors.rating}>
            <input id="rating" name="rating" type="number" min="0" max="5" step="0.1" defaultValue={product?.rating ?? 0} className={input} />
          </Field>
          <Field label={t.reviews} name="reviews" error={errors.reviews}>
            <input id="reviews" name="reviews" type="number" min="0" step="1" defaultValue={product?.reviews ?? 0} className={input} />
          </Field>
        </div>

        <fieldset>
          <legend className="text-sm font-medium text-gray-700">{t.cardColour}</legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {PRODUCT_COLORS.map((c) => (
              <label key={c} className={`h-9 w-9 cursor-pointer rounded-lg ring-2 ${c} ${color === c ? "ring-indigo-500" : "ring-gray-200"}`} title={c}>
                <input type="radio" name="color" value={c} checked={color === c} onChange={() => setColor(c)} className="sr-only" />
              </label>
            ))}
          </div>
        </fieldset>

        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="isActive" defaultChecked={product?.isActive ?? true} className="h-4 w-4 rounded border-gray-300 text-indigo-600" />
          {m.common.visibleInStore}
        </label>
      </div>

      <div className="space-y-4">
        <div className="rounded-xl bg-white p-6 shadow-sm ring-1 ring-gray-200">
          <p className="text-sm font-medium text-gray-500">{m.common.preview}</p>
          <div className="mt-3 overflow-hidden rounded-xl ring-1 ring-gray-200">
            <div className={`flex h-32 items-center justify-center text-6xl ${color}`}>{emoji}</div>
            <div className="p-3">
              <p className="font-semibold">{name || t.productName}</p>
              <p className="text-sm text-gray-600">{price ? formatINR(Number(price)) : "₹0"}</p>
            </div>
          </div>
        </div>

        <div className="rounded-xl bg-white p-6 shadow-sm ring-1 ring-gray-200">
          <p className="text-sm font-medium text-gray-500">{t.barcode}</p>
          {barcode ? (
            <div className="mt-3 space-y-3">
              <div className="flex justify-center rounded-lg bg-white ring-1 ring-gray-100"><BarcodeSvg value={barcode} /></div>
              <PrintLabelButton value={barcode} name={name} price={price ? Number(price) : undefined} />
            </div>
          ) : (
            <p className="mt-2 text-sm text-gray-400">{product ? t.barcodeKeep : t.barcodeAuto}</p>
          )}
        </div>

        {state.error && <p className="rounded-lg bg-rose-50 p-3 text-sm text-rose-700">{state.error}</p>}

        <div className="flex gap-3">
          <button type="submit" disabled={pending}
            className="flex-1 rounded-lg bg-indigo-600 px-4 py-2.5 font-semibold text-white hover:bg-indigo-700 disabled:opacity-60">
            {pending ? m.common.saving : submitLabel}
          </button>
          <Link href="/products" className="rounded-lg px-4 py-2.5 font-medium text-gray-600 ring-1 ring-gray-300 hover:bg-gray-50">
            {m.common.cancel}
          </Link>
        </div>
      </div>
    </form>
  );
}
