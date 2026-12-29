import { FREE_DELIVERY_FROM, formatINR } from "@shopease/shared";
import Link from "next/link";
import { Suspense } from "react";
import ProductCard from "@/components/ProductCard";
import { getCategories, getProducts } from "@/lib/api";
import { groupVariants } from "@/lib/variants";
import { getStoreSettings } from "@/lib/settings";

const CATEGORY_TINTS = ["bg-indigo-100", "bg-pink-100", "bg-amber-100", "bg-emerald-100", "bg-sky-100", "bg-violet-100"];

async function CategoryGrid() {
  let categories;
  try {
    categories = await getCategories();
  } catch {
    return <p className="mt-6 text-gray-500">Couldn&apos;t load categories right now.</p>;
  }
  if (categories.length === 0) return <p className="mt-6 text-gray-500">Categories coming soon.</p>;
  return (
    <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-4">
      {categories.map((c, i) => (
        <Link
          key={c.id}
          href="#products"
          className={`flex flex-col items-center overflow-hidden rounded-2xl ${CATEGORY_TINTS[i % CATEGORY_TINTS.length]} p-6 text-center transition hover:shadow-md`}
        >
          {c.image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={c.image} alt="" className="h-20 w-20 rounded-xl object-cover" />
          ) : (
            <span className="text-5xl" aria-hidden>🛍️</span>
          )}
          <span className="mt-3 font-semibold text-gray-800">{c.name}</span>
          {!!c.subCategoryCount && (
            <span className="text-xs text-gray-500">
              {c.subCategoryCount} sub-categor{c.subCategoryCount === 1 ? "y" : "ies"}
            </span>
          )}
        </Link>
      ))}
    </div>
  );
}

function CategoryGridSkeleton() {
  return (
    <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-4">
      {Array.from({ length: 4 }, (_, i) => (
        <div key={i} className="h-40 animate-pulse rounded-2xl bg-gray-200" />
      ))}
    </div>
  );
}

async function ProductGrid() {
  let products;
  try {
    products = await getProducts();
  } catch {
    return (
      <p className="mt-8 rounded-lg bg-rose-50 p-4 text-rose-700">
        Couldn&apos;t load products right now. Please try again later.
      </p>
    );
  }
  if (products.length === 0) {
    return <p className="mt-8 text-gray-500">No products yet — check back soon.</p>;
  }
  return (
    <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
      {groupVariants(products).map((s) => (
        <ProductCard key={s.product.id} {...s} />
      ))}
    </div>
  );
}

function ProductGridSkeleton() {
  return (
    <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
      {Array.from({ length: 8 }, (_, i) => (
        <div key={i} className="h-80 animate-pulse rounded-2xl bg-gray-200" />
      ))}
    </div>
  );
}

export default async function Home() {
  const { storeName } = await getStoreSettings();
  return (
    <>
      {/* Hero */}
      <section className="bg-gradient-to-br from-indigo-600 via-indigo-500 to-purple-500 text-white">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-20 sm:px-6 md:grid-cols-2 lg:px-8">
          <div>
            <span className="inline-block rounded-full bg-white/20 px-3 py-1 text-sm font-medium">
              Winter Sale — up to 40% off
            </span>
            <h1 className="mt-4 text-4xl font-extrabold leading-tight sm:text-5xl">
              Discover products you&apos;ll love
            </h1>
            <p className="mt-4 max-w-lg text-lg text-indigo-100">
              Shop the latest electronics, fashion and home essentials with fast
              delivery and easy returns.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link
                href="#products"
                className="rounded-lg bg-white px-6 py-3 font-semibold text-indigo-700 hover:bg-indigo-50"
              >
                Shop Now
              </Link>
              <Link
                href="/signup"
                className="rounded-lg border border-white/60 px-6 py-3 font-semibold hover:bg-white/10"
              >
                Create Account
              </Link>
            </div>
          </div>
          <div className="hidden justify-center md:flex">
            <div className="grid grid-cols-2 gap-4 text-7xl">
              {["🎧", "👟", "⌚", "🎒"].map((e) => (
                <div
                  key={e}
                  className="flex h-36 w-36 items-center justify-center rounded-3xl bg-white/15 backdrop-blur"
                >
                  {e}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="border-b border-gray-200 bg-white">
        <div className="mx-auto grid max-w-7xl gap-6 px-4 py-8 text-center sm:grid-cols-3 sm:px-6 lg:px-8">
          {[
            ["🚚", "Free Shipping", `On orders over ${formatINR(FREE_DELIVERY_FROM)}`],
            ["↩️", "Easy Returns", "30-day return policy"],
            ["🔒", "Secure Payment", "100% protected checkout"],
          ].map(([icon, title, text]) => (
            <div key={title}>
              <div className="text-3xl">{icon}</div>
              <h3 className="mt-2 font-semibold text-gray-900">{title}</h3>
              <p className="text-sm text-gray-500">{text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Categories */}
      <section id="categories" className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <h2 className="text-2xl font-bold text-gray-900">Shop by Category</h2>
        <Suspense fallback={<CategoryGridSkeleton />}>
          <CategoryGrid />
        </Suspense>
      </section>

      {/* Products */}
      <section id="products" className="bg-gray-50">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">Featured Products</h2>
              <p className="mt-1 text-gray-500">Hand-picked favourites from our store</p>
            </div>
          </div>
          <Suspense fallback={<ProductGridSkeleton />}>
            <ProductGrid />
          </Suspense>
        </div>
      </section>

      {/* Newsletter */}
      <section className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-indigo-600 px-6 py-12 text-center text-white">
          <h2 className="text-2xl font-bold sm:text-3xl">Join {storeName} today</h2>
          <p className="mt-2 text-indigo-100">
            Sign up to get exclusive deals and track your orders.
          </p>
          <Link
            href="/signup"
            className="mt-6 inline-block rounded-lg bg-white px-6 py-3 font-semibold text-indigo-700 hover:bg-indigo-50"
          >
            Get Started
          </Link>
        </div>
      </section>
    </>
  );
}
