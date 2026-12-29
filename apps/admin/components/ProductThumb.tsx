import { DEFAULT_EMOJI } from "@shopease/shared";

/** Picture of a product. Without an upload: the emoji chosen for it, or else the default picture. */
export default function ProductThumb({ src, emoji, className = "h-10 w-10 rounded-lg text-xl" }: { src?: string; emoji: string; className?: string }) {
  return (
    <span className={`flex shrink-0 items-center justify-center overflow-hidden ${className}`} aria-hidden>
      {!src && emoji && emoji !== DEFAULT_EMOJI ? emoji : (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src ?? "/default-product.svg"} alt="" loading="lazy" className="h-full w-full object-contain" />
      )}
    </span>
  );
}
