"use client";

import { useState } from "react";
import { IMAGE_MIME_TYPES, MAX_PRODUCT_IMAGES } from "@shopease/shared";
import { shrinkImage } from "@shopease/shared/shrinkImage";
import { fmt } from "@/i18n/config";
import { useI18n } from "@/i18n/client";
import { uploadProductImage } from "@/lib/actions";
import { imageSrc } from "@/lib/images";

type Props = {
  id: string;
  label: string;
  hint?: string;
  /** As returned by the API, main picture first. */
  images: string[];
  /** Takes a function, because uploads finish later than they start. */
  onChange: (update: (images: string[]) => string[]) => void;
  /** Called with +1 / -1 when an upload round starts / ends, so the form can wait for it. */
  onBusy: (change: number) => void;
  /** Where the browser reaches the API. */
  imageBase: string;
  error?: string;
};

/** Picks, uploads, orders and removes pictures. They are uploaded right away and linked when the form is saved. */
export default function ProductImages({ id, label, hint, images, onChange, onBusy, imageBase, error }: Props) {
  const { m } = useI18n();
  const t = m.variants;
  const [uploading, setUploading] = useState(0);
  const [problems, setProblems] = useState<string[]>([]);
  const free = MAX_PRODUCT_IMAGES - images.length;

  async function upload(files: File[]) {
    const accepted = files.slice(0, free);
    const failed = files.length > free ? [fmt(t.tooManyImages, { max: MAX_PRODUCT_IMAGES })] : [];
    setProblems(failed);
    if (accepted.length === 0) return;
    setUploading(accepted.length);
    onBusy(1);
    try {
      for (const file of accepted) {
        try {
          const formData = new FormData();
          formData.set("image", await shrinkImage(file));
          const result = await uploadProductImage(formData);
          if (result.path) {
            const { path } = result;
            onChange((current) => [...current, path].slice(0, MAX_PRODUCT_IMAGES));
          } else failed.push(`${file.name}: ${result.error}`);
        } catch {
          failed.push(`${file.name}: ${t.uploadFailed}`);
        }
        setUploading((n) => n - 1);
      }
    } finally {
      setProblems([...failed]);
      setUploading(0);
      onBusy(-1);
    }
  }

  return (
    <div>
      <p className="text-xs font-medium text-gray-600">{label}</p>
      {hint && <p className="mt-0.5 text-xs text-gray-500">{hint}</p>}
      <ul className="mt-2 flex flex-wrap gap-3">
        {images.map((path, i) => (
          <li key={path} className="relative h-20 w-20 rounded-lg bg-white ring-1 ring-gray-300">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={imageSrc(path, imageBase)} alt={fmt(t.imageNumber, { number: i + 1 })} className="h-full w-full rounded-lg object-contain" />
            {i === 0 ? (
              <span className="absolute inset-x-0 bottom-0 rounded-b-lg bg-gray-900/70 text-center text-[11px] text-white">{t.mainImage}</span>
            ) : (
              <button type="button" onClick={() => onChange((current) => [path, ...current.filter((p) => p !== path)])}
                className="absolute inset-x-0 bottom-0 rounded-b-lg bg-white/90 text-center text-[11px] font-medium text-indigo-700 hover:bg-indigo-50">
                {t.makeMain}
              </button>
            )}
            <button type="button" onClick={() => onChange((current) => current.filter((p) => p !== path))} aria-label={fmt(t.removeImage, { number: i + 1 })}
              className="absolute -right-2 -top-2 h-6 w-6 rounded-full bg-white text-xs text-rose-600 shadow ring-1 ring-gray-300 hover:bg-rose-50">✕</button>
          </li>
        ))}
        {free > 0 && (
          <li>
            <label htmlFor={id}
              className={`flex h-20 w-20 cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed border-gray-300 bg-white text-center text-xs font-medium text-gray-600 focus-within:border-indigo-500 hover:border-indigo-400 ${uploading ? "pointer-events-none opacity-60" : ""}`}>
              <span className="text-lg" aria-hidden>{uploading ? "⏳" : "＋"}</span>
              {uploading ? fmt(t.uploading, { count: uploading }) : t.addImages}
              <input id={id} type="file" multiple accept={IMAGE_MIME_TYPES.join(",")} disabled={uploading > 0} className="sr-only"
                onChange={(e) => {
                  const files = [...(e.target.files ?? [])];
                  e.target.value = ""; // the same file can be chosen again
                  void upload(files);
                }} />
            </label>
          </li>
        )}
      </ul>
      {[...problems, ...(error ? [error] : [])].map((text) => <p key={text} role="alert" className="mt-1 text-xs text-rose-600">{text}</p>)}
    </div>
  );
}
