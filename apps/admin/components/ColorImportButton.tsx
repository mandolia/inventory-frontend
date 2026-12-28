"use client";

import { useId, useRef, useState, useTransition } from "react";
import { fmt } from "@/i18n/config";
import { useI18n } from "@/i18n/client";
import { importColors, type ImportResult } from "@/lib/actions";

/** Product categories to import into, and the one chosen on the page (preselected). */
export type ImportTargets = {
  categories: { id: string; name: string }[];
  subCategories: { id: string; name: string; category?: string }[];
  category?: string;
  subCategory?: string;
};

type Props = { type: string; targets: ImportTargets; disabled?: boolean };

/** Select value for "every category" / "the whole category"; "" means not answered yet. */
const ALL = "all";

const control =
  "mt-1 block w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-normal focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200 disabled:bg-gray-100 disabled:text-gray-400";

/** Opens a window that asks for the category, then the sub-category, then the Excel file of colours of `type`. */
export default function ColorImportButton({ type, targets, disabled }: Props) {
  const { m } = useI18n();
  const t = m.colors;
  const titleId = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  const [pending, startTransition] = useTransition();
  const [result, setResult] = useState<ImportResult | null>(null);
  const [category, setCategory] = useState("");
  const [subCategory, setSubCategory] = useState("");
  const [file, setFile] = useState<File | null>(null);
  /** Changes to empty the file field. */
  const [fileKey, setFileKey] = useState(0);

  const options = targets.subCategories.filter((s) => s.category === category);
  // Nothing to ask when the category has no sub-categories.
  const subAnswer = options.length === 0 ? ALL : subCategory;
  const ready = category !== "" && subAnswer !== "";

  function clearFile() {
    setFile(null);
    setFileKey((key) => key + 1);
  }

  function open() {
    setCategory(targets.category ?? "");
    setSubCategory(targets.subCategory ?? "");
    setResult(null);
    clearFile();
    dialog.current?.showModal();
  }

  function upload() {
    if (!file || !ready) return;
    const formData = new FormData();
    formData.set("type", type);
    if (category !== ALL) formData.set("category", category);
    if (subAnswer !== ALL) formData.set("subCategory", subAnswer);
    formData.set("file", file);
    startTransition(async () => {
      const outcome = await importColors(formData);
      setResult(outcome);
      // The browser refuses to re-read a file that was edited after being chosen: ask for it again.
      clearFile();
      if (outcome.success) dialog.current?.close();
    });
  }

  return (
    <div>
      <button type="button" disabled={disabled} onClick={open}
        className="rounded-lg px-3 py-1.5 text-sm font-medium text-indigo-700 ring-1 ring-indigo-200 hover:bg-indigo-50 disabled:opacity-50">
        {t.importExcel}
      </button>
      {result?.success && <p role="status" className="mt-2 text-xs text-emerald-700">{result.success}</p>}

      <dialog ref={dialog} aria-labelledby={titleId} onCancel={(e) => { if (pending) e.preventDefault(); }}
        className="m-auto w-full max-w-md rounded-xl bg-white p-6 text-gray-900 shadow-xl backdrop:bg-gray-900/50">
        <form onSubmit={(e) => { e.preventDefault(); upload(); }} className="space-y-5">
          <h2 id={titleId} className="text-lg font-semibold">{fmt(t.importTitle, { type: type.trim() })}</h2>

          <label className="block text-sm font-medium text-gray-700">
            {t.stepCategory}
            <select value={category} disabled={pending} onChange={(e) => { setCategory(e.target.value); setSubCategory(""); }} className={control}>
              <option value="" disabled>{m.products.chooseCategory}</option>
              {targets.categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              <option value={ALL}>{t.everyCategory}</option>
            </select>
          </label>

          <label className="block text-sm font-medium text-gray-700">
            {t.stepSubCategory}
            <select value={options.length === 0 ? "" : subCategory} disabled={pending || options.length === 0}
              onChange={(e) => setSubCategory(e.target.value)} className={control}>
              <option value="" disabled>
                {category === "" ? m.products.chooseCategoryFirst : options.length ? t.chooseSubCategory : m.common.noSubCategories}
              </option>
              {options.length > 0 && <option value={ALL}>{t.wholeCategory}</option>}
              {options.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          </label>

          <label className="block text-sm font-medium text-gray-700">
            {t.stepFile}
            <input key={fileKey} type="file" accept=".xlsx" disabled={pending || !ready}
              onChange={(e) => { setFile(e.target.files?.[0] ?? null); setResult(null); }}
              className="mt-1 block w-full text-sm font-normal text-gray-600 file:mr-3 file:rounded-lg file:border-0 file:bg-indigo-50 file:px-3 file:py-2 file:text-sm file:font-medium file:text-indigo-700 disabled:opacity-50" />
          </label>

          {result?.errors && (
            <ul role="alert" className="max-h-40 space-y-0.5 overflow-y-auto rounded-lg bg-rose-50 p-3 text-xs text-rose-700">
              {result.errors.map((error) => <li key={error}>{error}</li>)}
            </ul>
          )}

          <div className="flex justify-end gap-3">
            <button type="button" disabled={pending} onClick={() => dialog.current?.close()}
              className="rounded-lg px-4 py-2 text-sm font-medium text-gray-600 ring-1 ring-gray-300 hover:bg-gray-50 disabled:opacity-60">
              {m.common.cancel}
            </button>
            <button type="submit" disabled={pending || !ready || !file}
              className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60">
              {pending ? t.importing : t.upload}
            </button>
          </div>
        </form>
      </dialog>
    </div>
  );
}
