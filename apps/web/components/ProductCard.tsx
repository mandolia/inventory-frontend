import Link from "next/link";
import { formatINR, type Product } from "@shopease/shared";
import AddToCartButton from "@/components/AddToCartButton";

export default function ProductCard({ product }: { product: Product }) {
  return (
    <div className="group flex flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
      <Link href={`/products/${product.id}`} tabIndex={-1} aria-hidden className={`relative flex h-48 items-center justify-center ${product.color}`}>
        <span className="text-7xl transition group-hover:scale-110" aria-hidden>
          {product.emoji}
        </span>
        {product.badge && (
          <span
            className={`absolute left-3 top-3 rounded-full px-3 py-1 text-xs font-semibold text-white ${
              product.badge === "Sale" ? "bg-rose-500" : "bg-indigo-600"
            }`}
          >
            {product.badge}
          </span>
        )}
      </Link>
      <div className="flex flex-1 flex-col p-4">
        <p className="text-xs font-medium uppercase tracking-wide text-gray-500">
          {product.category?.name}
          {product.subCategory && <> · {product.subCategory.name}</>}
        </p>
        <h3 className="mt-1 font-semibold text-gray-900">
          <Link href={`/products/${product.id}`} className="hover:text-indigo-600">{product.name}</Link>
        </h3>
        <p className="mt-1 text-sm text-amber-500">
          {"★".repeat(Math.round(product.rating))}
          <span className="ml-1 text-gray-500">
            {product.rating} ({product.reviews})
          </span>
        </p>
        <div className="mt-auto flex items-center justify-between pt-4">
          <div>
            <span className="text-lg font-bold text-gray-900">{formatINR(product.price)}</span>
            {product.oldPrice != null && (
              <span className="ml-2 text-sm text-gray-400 line-through">
                {formatINR(product.oldPrice)}
              </span>
            )}
          </div>
          <AddToCartButton id={product.id} name={product.name} stock={product.stock} />
        </div>
      </div>
    </div>
  );
}
