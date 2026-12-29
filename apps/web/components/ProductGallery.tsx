"use client";

import { useState } from "react";

/** Large picture with thumbnails to switch between the others. */
export default function ProductGallery({ images, name }: { images: string[]; name: string }) {
  const [index, setIndex] = useState(0);
  return (
    <>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={images[index]} alt={name} className="h-full w-full rounded-3xl object-contain" />
      {images.length > 1 && (
        <ul className="absolute inset-x-0 top-full flex gap-3 overflow-x-auto p-1 pt-4">
          {images.map((src, i) => (
            <li key={src} className="shrink-0">
              <button type="button" onClick={() => setIndex(i)} aria-label={`Show picture ${i + 1} of ${images.length}`} aria-current={i === index ? "true" : undefined}
                className={`block h-16 w-16 overflow-hidden rounded-xl bg-white ${i === index ? "ring-2 ring-indigo-600" : "ring-1 ring-gray-300 hover:ring-gray-500"}`}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={src} alt="" className="h-full w-full object-contain" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
