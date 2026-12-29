import type { Customer } from "@shopease/shared";
import { BASE_URL } from "@/lib/axios";

/** Round profile picture, or the first letter of the name. `src` overrides the saved picture (preview). */
export default function Avatar({ customer, src, className = "h-8 w-8 text-sm" }: { customer: Pick<Customer, "name" | "image">; src?: string | null; className?: string }) {
  const image = src === undefined ? customer.image && `${BASE_URL}${customer.image}` : src;
  return (
    <span className={`flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-indigo-100 font-semibold text-indigo-700 ${className}`} aria-hidden>
      {image ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={image} alt="" className="h-full w-full object-cover" />
      ) : (
        customer.name.charAt(0).toUpperCase()
      )}
    </span>
  );
}
