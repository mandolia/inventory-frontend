"use client";

import { useState } from "react";
import { colorTypeSchema } from "@shopease/shared";
import ColorImportButton, { type ImportTargets } from "@/components/ColorImportButton";
import { useI18n } from "@/i18n/client";

/** Starts a new colour type from Excel: name it, download its blank file, fill it in and import it. */
export default function ColorNewTypeImport({ targets }: { targets: ImportTargets }) {
  const { m } = useI18n();
  const t = m.colors;
  const [type, setType] = useState("");
  const valid = colorTypeSchema.safeParse(type).success;

  return (
    <div className="flex flex-wrap items-start gap-3">
      <input value={type} onChange={(e) => setType(e.target.value)} maxLength={40} placeholder={t.newTypePlaceholder} aria-label={t.newType}
        className="w-56 rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200" />
      {valid && (
        <a href={`/colors/export?type=${encodeURIComponent(type.trim())}`} download
          className="rounded-lg px-3 py-1.5 text-sm font-medium text-gray-700 ring-1 ring-gray-300 hover:bg-gray-50">
          {t.blankFile}
        </a>
      )}
      <ColorImportButton type={type} targets={targets} disabled={!valid} />
    </div>
  );
}
