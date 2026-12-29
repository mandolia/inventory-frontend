import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { FREE_DELIVERY_FROM, formatINR, productLabel, variantLabel, type Product } from "@shopease/shared";
import AddToCartButton from "@/components/AddToCartButton";
import ProductCard from "@/components/ProductCard";
import ProductGallery from "@/components/ProductGallery";
import ProductImage from "@/components/ProductImage";
import VariantPicker from "@/components/VariantPicker";
import { getProduct, getProducts } from "@/lib/api";
import { imageUrls } from "@/lib/images";
import { groupVariants } from "@/lib/variants";

export async function generateMetadata({ params }: PageProps<"/products/[id]">): Promise<Metadata> {
  const { id } = await params;
  const product = await getProduct(id).catch(() => null);
  if (!product) return { title: "Product not found" };
  return {
    // The root layout's title template appends the store name.
    title: productLabel(product),
    description: product.description || `Buy ${productLabel(product)} for ${formatINR(product.price)}.`,
  };
}

export default function ProductPage({ params }: PageProps<"/products/[id]">) {
  // Params and the product are request-time data, so they load inside Suspense (Cache Components).
  return (
    <Suspense fallback={<ProductSkeleton />}>
      {params.then(({ id }) => <ProductDetails id={id} />)}
    </Suspense>
  );
}

async function ProductDetails({ id }: { id: string }) {
  const product = await getProduct(id);
  if (!product) notFound();
  // Without the other variants the page still sells this one.
  const variants = product.variantGroup ? await getProducts({ group: product.variantGroup }).catch(() => [product]) : [product];

  const images = imageUrls(product);

  const discount =
    product.oldPrice && product.oldPrice > product.price
      ? Math.round(((product.oldPrice - product.price) / product.oldPrice) * 100)
      : 0;

  return (
    <>
      <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <nav aria-label="Breadcrumb" className="text-sm text-gray-500">
          <ol className="flex flex-wrap items-center gap-2">
            <li><Link href="/" className="hover:text-indigo-600">Home</Link></li>
            {product.category && (
              <>
                <li aria-hidden>/</li>
                <li><Link href="/#categories" className="hover:text-indigo-600">{product.category.name}</Link></li>
              </>
            )}
            {product.subCategory && (
              <>
                <li aria-hidden>/</li>
                <li>{product.subCategory.name}</li>
              </>
            )}
            <li aria-hidden>/</li>
            <li className="font-medium text-gray-900" aria-current="page">{product.name}</li>
          </ol>
        </nav>

        <div className="mt-6 grid gap-10 md:grid-cols-2">
          {/* Picture */}
          <div className={`relative flex aspect-square items-center justify-center rounded-3xl ${images.length > 1 ? "mb-24" : ""} ${product.color}`}>
            {images.length > 0 ? (
              <ProductGallery key={product.id} images={images} name={productLabel(product)} />
            ) : (
              <ProductImage product={product} emojiClassName="text-[10rem] leading-none" className="rounded-3xl" />
            )}
            {product.badge && (
              <span className={`absolute left-5 top-5 rounded-full px-4 py-1.5 text-sm font-semibold text-white ${
                product.badge === "Sale" ? "bg-rose-500" : "bg-indigo-600"
              }`}>
                {product.badge}
              </span>
            )}
          </div>

          {/* Info */}
          <div className="flex flex-col">
            <div className="flex flex-wrap gap-2">
              {product.category && (
                <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-700">{product.category.name}</span>
              )}
              {product.subCategory && (
                <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-700">{product.subCategory.name}</span>
              )}
            </div>

            <h1 className="mt-3 text-3xl font-bold text-gray-900 sm:text-4xl">{product.name}</h1>

            <p className="mt-3 flex items-center gap-2 text-amber-500">
              <span aria-hidden>{"★".repeat(Math.round(product.rating))}{"☆".repeat(5 - Math.round(product.rating))}</span>
              <span className="text-sm text-gray-500">
                {product.rating.toFixed(1)} · {product.reviews} review{product.reviews === 1 ? "" : "s"}
              </span>
            </p>

            <div className="mt-6 flex flex-wrap items-baseline gap-3">
              <span className="text-4xl font-bold text-gray-900">{formatINR(product.price)}</span>
              {discount > 0 && (
                <>
                  <span className="text-lg text-gray-400 line-through">{formatINR(product.oldPrice!)}</span>
                  <span className="rounded-md bg-rose-50 px-2 py-0.5 text-sm font-semibold text-rose-600">{discount}% off</span>
                </>
              )}
            </div>
            <p className="mt-1 text-sm text-gray-500">Inclusive of all taxes</p>

            {variants.length > 1 ? (
              <VariantPicker variants={variants} current={product} />
            ) : (
              variantLabel(product) && <p className="mt-4 text-gray-700">{variantLabel(product)}</p>
            )}

            <StockStatus stock={product.stock} />

            {product.description && (
              <div className="mt-6">
                <h2 className="text-sm font-semibold uppercase tracking-wide text-gray-500">Description</h2>
                <p className="mt-2 whitespace-pre-line leading-relaxed text-gray-700">{product.description}</p>
              </div>
            )}

            <div className="mt-8 space-y-4">
              <AddToCartButton key={product.id} id={product.id} name={productLabel(product)} stock={product.stock} size="lg" />
              <Link href="/#products" className="inline-block text-sm font-medium text-gray-600 hover:text-indigo-600">
                ← Continue shopping
              </Link>
            </div>

            <dl className="mt-8 grid grid-cols-2 gap-4 border-t border-gray-200 pt-6 text-sm">
              <div>
                <dt className="text-gray-500">Delivery</dt>
                <dd className="font-medium text-gray-900">Free on orders over {formatINR(FREE_DELIVERY_FROM)}</dd>
              </div>
              <div>
                <dt className="text-gray-500">Returns</dt>
                <dd className="font-medium text-gray-900">30-day easy returns</dd>
              </div>
              {product.sku && (
                <div>
                  <dt className="text-gray-500">SKU</dt>
                  <dd className="break-all font-mono text-gray-900">{product.sku}</dd>
                </div>
              )}
              {product.barcode && (
                <div>
                  <dt className="text-gray-500">Product code</dt>
                  <dd className="font-mono text-gray-900">{product.barcode}</dd>
                </div>
              )}
            </dl>
          </div>
        </div>
      </div>

      {product.category && (
        <Suspense fallback={null}>
          <RelatedProducts product={product} />
        </Suspense>
      )}
    </>
  );
}

function StockStatus({ stock }: { stock: number }) {
  if (stock === 0) return <p className="mt-4 font-medium text-rose-600">Out of stock</p>;
  if (stock <= 10) return <p className="mt-4 font-medium text-amber-600">Hurry, only {stock} left in stock</p>;
  return <p className="mt-4 font-medium text-emerald-600">In stock</p>;
}

/** Up to 4 other products from the same category. */
async function RelatedProducts({ product }: { product: Product }) {
  const others = (await getProducts({ category: product.category!.id }).catch(() => []))
    .filter((p) => p.id !== product.id && !(p.variantGroup && p.variantGroup === product.variantGroup));
  const related = groupVariants(others)
    .slice(0, 4);
  if (related.length === 0) return null;

  return (
    <section className="bg-gray-50">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <h2 className="text-2xl font-bold text-gray-900">More in {product.category!.name}</h2>
        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {related.map((s) => <ProductCard key={s.product.id} {...s} />)}
        </div>
      </div>
    </section>
  );
}

function ProductSkeleton() {
  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="h-4 w-64 animate-pulse rounded bg-gray-200" />
      <div className="mt-6 grid gap-10 md:grid-cols-2">
        <div className="aspect-square animate-pulse rounded-3xl bg-gray-200" />
        <div className="space-y-4">
          <div className="h-10 w-3/4 animate-pulse rounded bg-gray-200" />
          <div className="h-5 w-40 animate-pulse rounded bg-gray-200" />
          <div className="h-12 w-48 animate-pulse rounded bg-gray-200" />
          <div className="h-24 w-full animate-pulse rounded bg-gray-200" />
          <div className="h-12 w-40 animate-pulse rounded bg-gray-200" />
        </div>
      </div>
    </div>
  );
}
