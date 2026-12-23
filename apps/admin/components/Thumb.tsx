/** Small square image for tables and lists, with a placeholder when there is no image. */
export default function Thumb({ src, size = "h-10 w-10" }: { src?: string; size?: string }) {
  return (
    <span className={`flex shrink-0 items-center justify-center overflow-hidden rounded-lg bg-gray-100 text-lg ${size}`}>
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt="" className="h-full w-full object-cover" />
      ) : (
        <span aria-hidden>🗂️</span>
      )}
    </span>
  );
}
