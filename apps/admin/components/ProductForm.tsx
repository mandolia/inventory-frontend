"use client";

import Link from "next/link";
import { startTransition, useActionState, useState } from "react";
import { BADGES, PRODUCT_COLORS, formatINR, isColorOfferedFor, type ColorItem, type Product, type SizeItem } from "@shopease/shared";
import ProductVariants, { toPayload, toRow } from "@/components/ProductVariants";
import ProductImages from "@/components/ProductImages";
import ProductThumb from "@/components/ProductThumb";
import { fmt } from "@/i18n/config";
import { useI18n } from "@/i18n/client";
import { imageSrc } from "@/lib/images";
import type { FormState } from "@/lib/actions";

/** A category or sub-category option; `category` is the parent id (sub-categories only). */
type Option = { id: string; name: string; isActive: boolean; category?: string };

type Props = {
  action: (prev: FormState, formData: FormData) => Promise<FormState>;
  /** All variants (sizes / colours) of the product when editing. */
  variants?: Product[];
  categories: Option[];
  subCategories: Option[];
  /** All colours; the form offers the active ones that fit the chosen category and sub-category. */
  colors: ColorItem[];
  /** All sizes; inactive ones are only offered when the product already uses them. */
  sizes: SizeItem[];
  /** Where the browser loads uploaded pictures from. */
  imageBase: string;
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

export default function ProductForm({ action, variants = [], categories, subCategories, colors, sizes, imageBase, submitLabel }: Props) {
  const { m } = useI18n();
  // Name, category etc. are the same on every variant.
  const product: Product | undefined = variants[0];
  const t = m.products;
  const [state, formAction, pending] = useActionState(action, {});
  const errors = state.fieldErrors ?? {};

  // Live preview of the card
  const [name, setName] = useState(product?.name ?? "");
  const [emoji, setEmoji] = useState(product?.emoji ?? "📦");
  const [color, setColor] = useState<string>(product?.color ?? "bg-gray-50");
  const [rows, setRows] = useState(() => (variants.length ? variants.map(toRow) : [toRow()]));
  const [images, setImages] = useState<string[]>(product?.commonImages ?? []);
  /** Upload rounds still running: saving waits for them. */
  const [uploads, setUploads] = useState(0);
  const changeUploads = (change: number) => setUploads((n) => n + change);
  const mainImage = images[0] ?? rows.find((r) => r.images.length)?.images[0];
  const removed = variants.filter((v) => !rows.some((r) => r.id === v.id)).map((v) => v.id);
  const prices = rows.map((r) => Number(r.price)).filter((p) => p > 0);

  // The sub-category list follows the chosen category.
  const [categoryId, setCategoryId] = useState(product?.category?.id ?? "");
  const [subCategoryId, setSubCategoryId] = useState(product?.subCategory?.id ?? "");
  const subOptions = subCategories.filter((s) => s.category === categoryId);

  // Only those offered for the chosen category / sub-category, and the ones the product already has.
  const colorFits = (c: ColorItem, category: string, subCategory: string) =>
    variants.some((v) => v.productColor?.id === c.id) || (c.isActive && isColorOfferedFor(c, category, subCategory));
  const colorOptions = colors.filter((c) => colorFits(c, categoryId, subCategoryId));
  function chooseCategory(category: string, subCategory: string) {
    setCategoryId(category);
    setSubCategoryId(subCategory);
    const fitting = new Set(colors.filter((c) => colorFits(c, category, subCategory)).map((c) => c.id));
    setRows(rows.map((r) => (fitting.has(r.productColor) ? r : { ...r, productColor: "" })));
  }

  // Submitted by hand: with `action`, React would empty the fields when the server reports a mistake.
  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    formData.set("variants", JSON.stringify(rows.map(toPayload)));
    formData.set("commonImages", JSON.stringify(images));
    formData.set("removed", JSON.stringify(removed));
    startTransition(() => formAction(formData));
  }

  return (
    <form onSubmit={submit} className="grid gap-6 lg:grid-cols-3">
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

        <ProductImages id="images" label={m.variants.productImages} hint={m.variants.productImagesHint} images={images} onChange={setImages}
          onBusy={changeUploads} imageBase={imageBase} error={errors.commonImages} />

        <ProductVariants imageBase={imageBase} onBusy={changeUploads} productName={name} rows={rows} onChange={setRows} colors={colorOptions} sizes={sizes} errors={errors} />
      </div>

      <div className="space-y-4">
        <div className="rounded-xl bg-white p-6 shadow-sm ring-1 ring-gray-200">
          <p className="text-sm font-medium text-gray-500">{m.common.preview}</p>
          <div className="mt-3 overflow-hidden rounded-xl ring-1 ring-gray-200">
            <ProductThumb src={mainImage && imageSrc(mainImage, imageBase)} emoji={emoji} className={`h-32 text-6xl ${color}`} />
            <div className="p-3">
              <p className="font-semibold">{name || t.productName}</p>
              <p className="text-sm text-gray-600">{fmt(new Set(prices).size > 1 ? m.variants.fromPrice : "{price}", { price: formatINR(prices.length ? Math.min(...prices) : 0) })}</p>
            </div>
          </div>
        </div>

        {state.error && <p className="rounded-lg bg-rose-50 p-3 text-sm text-rose-700">{state.error}</p>}

        <div className="flex gap-3">
          <button type="submit" disabled={pending || uploads > 0}
            className="flex-1 rounded-lg bg-indigo-600 px-4 py-2.5 font-semibold text-white hover:bg-indigo-700 disabled:opacity-60">
            {uploads > 0 ? m.variants.waitForUpload : pending ? m.common.saving : submitLabel}
          </button>
          <Link href="/products" className="rounded-lg px-4 py-2.5 font-medium text-gray-600 ring-1 ring-gray-300 hover:bg-gray-50">
            {m.common.cancel}
          </Link>
        </div>
      </div>
    </form>
  );
}
