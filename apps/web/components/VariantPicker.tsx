import Link from "next/link";
import { formatINR, type Product } from "@shopease/shared";
import { colorChoices, sizeChoices } from "@/lib/variants";

/** Colour and size choices. Each is a link to that variant's own page, which has its price and stock. */
export default function VariantPicker({ variants, current }: { variants: Product[]; current: Product }) {
  if (variants.length < 2) return null;
  const colors = colorChoices(variants, current);
  const sizes = sizeChoices(variants, current);
  const ring = (on: boolean) => (on ? "ring-2 ring-indigo-600" : "ring-1 ring-gray-300 hover:ring-gray-500");

  return (
    <div className="mt-6 space-y-5">
      {variants.some((v) => v.productColor) && (
        <section aria-label="Colour">
          <h2 className="text-sm text-gray-600">Colour: <span className="font-semibold text-gray-900">{current.productColor?.title ?? "Standard"}</span></h2>
          <ul className="mt-2 flex max-h-56 flex-wrap gap-2 overflow-y-auto p-1">
            {colors.map((v) => {
              const on = v.productColor?.id === current.productColor?.id;
              return (
                <li key={v.id}>
                  <Link href={`/products/${v.id}`} replace scroll={false} aria-current={on ? "true" : undefined}
                    className={`flex items-center gap-2 rounded-full bg-white py-1.5 pl-2 pr-3 text-sm ${ring(on)}`}>
                    <span className="h-6 w-6 rounded-full ring-1 ring-gray-300" style={{ backgroundColor: v.productColor?.code }} aria-hidden />
                    {v.productColor?.title ?? "Standard"}
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      )}
      {variants.some((v) => v.size) && (
        <section aria-label="Size">
          <h2 className="text-sm text-gray-600">Size: <span className="font-semibold text-gray-900">{current.size?.name ?? "Standard"}</span></h2>
          <ul className="mt-2 flex flex-wrap gap-2 p-1">
            {sizes.map((v) => (
              <li key={v.id}>
                <Link href={`/products/${v.id}`} replace scroll={false} aria-current={v.id === current.id ? "true" : undefined}
                  className={`block rounded-lg bg-white px-4 py-2 text-center ${ring(v.id === current.id)} ${v.stock === 0 ? "text-gray-400" : "text-gray-900"}`}>
                  <span className="block font-medium">{v.size?.name ?? "Standard"}</span>
                  <span className="block text-sm">{v.stock === 0 ? "Out of stock" : formatINR(v.price)}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
