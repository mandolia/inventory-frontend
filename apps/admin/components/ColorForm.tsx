"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { normalizeColorCode, type ColorItem } from "@shopease/shared";
import { useI18n } from "@/i18n/client";
import type { FormState } from "@/lib/actions";

type Props = {
  action: (prev: FormState, formData: FormData) => Promise<FormState>;
  color?: ColorItem;
  /** Preselected type for a new colour. */
  defaultType?: string;
  /** Existing types, offered as suggestions. */
  types: string[];
  /** Product categories to choose from. */
  categories: { id: string; name: string }[];
  /** Their sub-categories; `category` is the parent id. */
  subCategories: { id: string; name: string; category?: string }[];
  /** Preselected category, or sub-category, for a new colour. */
  defaultCategory?: string;
  defaultSubCategory?: string;
  submitLabel: string;
};

const input =
  "block w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200";

function Field({ label, name, error, children }: { label: string; name: string; error?: string; children: React.ReactNode }) {
  return (
    <div>
      <label htmlFor={name} className="mb-1 block text-sm font-medium text-gray-700">{label}</label>
      {children}
      {error && <p className="mt-1 text-xs text-rose-600">{error}</p>}
    </div>
  );
}

/** One choice of category + sub-category. Without a sub-category it covers the whole category. */
type Place = { category: string; subCategory: string };

function initialPlaces(color?: ColorItem, category = "", subCategory = ""): Place[] {
  const places = [
    ...(color?.categories ?? []).map((c) => ({ category: c.id, subCategory: "" })),
    ...(color?.subCategories ?? []).map((s) => ({ category: s.category?.id ?? "", subCategory: s.id })),
  ];
  return places.length > 0 ? places : [{ category, subCategory }];
}

export default function ColorForm({ action, color, defaultType, types, categories, subCategories, defaultCategory, defaultSubCategory, submitLabel }: Props) {
  const { m } = useI18n();
  const t = m.colors;
  const [state, formAction, pending] = useActionState(action, {});
  const errors = state.fieldErrors ?? {};

  // Controlled, so nothing typed is lost when the form comes back with an error.
  const [title, setTitle] = useState(color?.title ?? "");
  const [type, setType] = useState(color?.type ?? defaultType ?? "");
  const [group, setGroup] = useState(color?.group ?? "");
  const [code, setCode] = useState(color?.code ?? "#4F46E5");
  const [isActive, setIsActive] = useState(color?.isActive ?? true);
  const [places, setPlaces] = useState(() => initialPlaces(color, defaultCategory, defaultSubCategory));
  const setPlace = (index: number, place: Place) => setPlaces(places.map((p, i) => (i === index ? place : p)));
  const categoryIds = new Set(places.filter((p) => !p.subCategory && p.category).map((p) => p.category));
  const subCategoryIds = new Set(places.filter((p) => p.subCategory).map((p) => p.subCategory));
  const normalized = normalizeColorCode(code);
  const validCode = /^#[A-F\d]{6}$/.test(normalized) ? normalized : null;

  return (
    <form action={formAction} className="max-w-xl space-y-5 rounded-xl bg-white p-6 shadow-sm ring-1 ring-gray-200">
      <Field label={t.colTitle} name="title" error={errors.title}>
        <input id="title" name="title" required value={title} onChange={(e) => setTitle(e.target.value)} placeholder={t.titlePlaceholder} className={input} />
      </Field>
      <Field label={t.typeLabel} name="type" error={errors.type}>
        <input id="type" name="type" required list="color-types" autoComplete="off" value={type} onChange={(e) => setType(e.target.value)}
          placeholder={t.typePlaceholder} className={input} />
        <datalist id="color-types">{types.map((name) => <option key={name} value={name} />)}</datalist>
      </Field>
      <Field label={t.groupLabel} name="group" error={errors.group}>
        <input id="group" name="group" value={group} onChange={(e) => setGroup(e.target.value)} placeholder={t.groupPlaceholder} className={input} />
      </Field>
      <Field label={t.colCode} name="code" error={errors.code}>
        <div className="flex gap-2">
          <input type="color" aria-label={t.pickColor} value={(validCode ?? "#000000").toLowerCase()} onChange={(e) => setCode(e.target.value.toUpperCase())}
            className="h-10 w-14 shrink-0 cursor-pointer rounded-lg border border-gray-300 bg-white p-1" />
          <input id="code" name="code" required value={code} onChange={(e) => setCode(e.target.value)} placeholder="#FF5733" className={`${input} font-mono`} />
        </div>
      </Field>
      {categories.length > 0 && (
        <div className="space-y-3">
          {places.map((place, i) => {
            const options = subCategories.filter((s) => s.category === place.category);
            return (
              <div key={i} className="grid gap-3 sm:grid-cols-2">
                <label className="block text-sm font-medium text-gray-700">
                  {t.uploadCategory}
                  <select value={place.category} onChange={(e) => setPlace(i, { category: e.target.value, subCategory: "" })} className={`${input} mt-1 font-normal`}>
                    <option value="">{places.length === 1 ? t.everyCategory : m.products.chooseCategory}</option>
                    {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </label>
                <label className="block text-sm font-medium text-gray-700">
                  {t.uploadSubCategory}
                  <select value={place.subCategory} disabled={options.length === 0} onChange={(e) => setPlace(i, { ...place, subCategory: e.target.value })}
                    className={`${input} mt-1 font-normal disabled:bg-gray-50 disabled:text-gray-400`}>
                    <option value="">{!place.category ? m.products.chooseCategoryFirst : options.length ? t.wholeCategory : m.common.noSubCategories}</option>
                    {options.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                  </select>
                </label>
                {places.length > 1 && (
                  <button type="button" onClick={() => setPlaces(places.filter((_, j) => j !== i))}
                    className="justify-self-start text-sm font-medium text-rose-600 hover:underline">
                    {t.removeCategory}
                  </button>
                )}
              </div>
            );
          })}
          {places.every((p) => p.category) && (
            <button type="button" onClick={() => setPlaces([...places, { category: "", subCategory: "" }])}
              className="text-sm font-medium text-indigo-600 hover:underline">
              {t.addCategory}
            </button>
          )}
          {[...categoryIds].map((id) => <input key={id} type="hidden" name="categories" value={id} />)}
          {[...subCategoryIds].map((id) => <input key={id} type="hidden" name="subCategories" value={id} />)}
        </div>
      )}
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="isActive" checked={isActive} onChange={(e) => setIsActive(e.target.checked)}
          className="h-4 w-4 rounded border-gray-300 text-indigo-600" />
        {t.activeLabel}
      </label>

      {state.error && <p className="rounded-lg bg-rose-50 p-3 text-sm text-rose-700">{state.error}</p>}

      <div className="flex gap-3">
        <button type="submit" disabled={pending}
          className="rounded-lg bg-indigo-600 px-6 py-2.5 font-semibold text-white hover:bg-indigo-700 disabled:opacity-60">
          {pending ? m.common.saving : submitLabel}
        </button>
        <Link href="/colors" className="rounded-lg px-4 py-2.5 font-medium text-gray-600 ring-1 ring-gray-300 hover:bg-gray-50">{m.common.cancel}</Link>
      </div>
    </form>
  );
}
