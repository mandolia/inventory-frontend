"use client";

import Link from "next/link";
import { useActionState, useEffect, useState } from "react";
import { IMAGE_MAX_BYTES, IMAGE_MIME_TYPES } from "@shopease/shared";
import { useI18n } from "@/i18n/client";
import type { FormState } from "@/lib/actions";

type Values = {
  name?: string;
  description?: string;
  isActive?: boolean;
  /** Parent category id (sub-categories only). */
  category?: string;
};

type Props = {
  action: (prev: FormState, formData: FormData) => Promise<FormState>;
  /** Current values when editing. */
  values?: Values;
  /** Absolute URL of the current image when editing. */
  imageSrc?: string;
  /** When given, the form is for a sub-category and shows a parent-category picker. */
  parents?: { id: string; name: string }[];
  submitLabel: string;
  cancelHref: string;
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

export default function CategoryForm({ action, values, imageSrc, parents, submitLabel, cancelHref }: Props) {
  const { m } = useI18n();
  const t = m.categories;
  const [state, formAction, pending] = useActionState(action, {});
  const errors = state.fieldErrors ?? {};

  const [name, setName] = useState(values?.name ?? "");
  const [preview, setPreview] = useState<string | undefined>();
  const [removeImage, setRemoveImage] = useState(false);

  // Free the object URL of the previous preview.
  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);

  const shownImage = preview ?? (removeImage ? undefined : imageSrc);
  const namePlaceholder = parents ? t.sub.subCategoryName : t.categoryName;

  return (
    <form action={formAction} className="grid gap-6 lg:grid-cols-3">
      <div className="space-y-5 rounded-xl bg-white p-6 shadow-sm ring-1 ring-gray-200 lg:col-span-2">
        {parents && (
          <Field label={t.parentCategory} name="category" error={errors.category}>
            <select id="category" name="category" required defaultValue={values?.category ?? ""} className={input}>
              <option value="" disabled>{t.chooseCategory}</option>
              {parents.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
          </Field>
        )}
        <Field label={m.common.name} name="name" error={errors.name}>
          <input id="name" name="name" required defaultValue={values?.name} onChange={(e) => setName(e.target.value)} className={input} />
        </Field>
        <Field label={m.common.description} name="description" error={errors.description}>
          <textarea id="description" name="description" rows={4} defaultValue={values?.description} className={input} />
        </Field>

        <Field label={m.common.imageHint} name="image" error={errors.image}>
          <input
            id="image"
            name="image"
            type="file"
            accept={IMAGE_MIME_TYPES.join(",")}
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file && file.size > IMAGE_MAX_BYTES) {
                alert(m.common.imageTooLarge);
                e.target.value = "";
                setPreview(undefined);
                return;
              }
              setPreview(file ? URL.createObjectURL(file) : undefined);
            }}
            className="mt-1 block w-full text-sm text-gray-600 file:mr-3 file:rounded-lg file:border-0 file:bg-indigo-50 file:px-3 file:py-2 file:text-sm file:font-medium file:text-indigo-700 hover:file:bg-indigo-100"
          />
        </Field>
        {imageSrc && !preview && (
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" name="removeImage" checked={removeImage} onChange={(e) => setRemoveImage(e.target.checked)}
              className="h-4 w-4 rounded border-gray-300 text-rose-600" />
            {m.common.removeCurrentImage}
          </label>
        )}

        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="isActive" defaultChecked={values?.isActive ?? true} className="h-4 w-4 rounded border-gray-300 text-indigo-600" />
          {m.common.visibleInStore}
        </label>
      </div>

      <div className="space-y-4">
        <div className="rounded-xl bg-white p-6 shadow-sm ring-1 ring-gray-200">
          <p className="text-sm font-medium text-gray-500">{m.common.preview}</p>
          <div className="mt-3 overflow-hidden rounded-xl ring-1 ring-gray-200">
            <div className="flex h-40 items-center justify-center bg-gray-50 text-5xl text-gray-300">
              {shownImage ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={shownImage} alt="" className="h-full w-full object-cover" />
              ) : (
                "🗂️"
              )}
            </div>
            <p className="p-3 font-semibold">{name || namePlaceholder}</p>
          </div>
        </div>

        {state.error && <p className="rounded-lg bg-rose-50 p-3 text-sm text-rose-700">{state.error}</p>}

        <div className="flex gap-3">
          <button type="submit" disabled={pending}
            className="flex-1 rounded-lg bg-indigo-600 px-4 py-2.5 font-semibold text-white hover:bg-indigo-700 disabled:opacity-60">
            {pending ? m.common.saving : submitLabel}
          </button>
          <Link href={cancelHref} className="rounded-lg px-4 py-2.5 font-medium text-gray-600 ring-1 ring-gray-300 hover:bg-gray-50">
            {m.common.cancel}
          </Link>
        </div>
      </div>
    </form>
  );
}
