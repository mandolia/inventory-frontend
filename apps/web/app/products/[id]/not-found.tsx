import Link from "next/link";

export default function ProductNotFound() {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center px-4 py-24 text-center">
      <span className="text-6xl" aria-hidden>🔍</span>
      <h1 className="mt-4 text-2xl font-bold text-gray-900">Product not found</h1>
      <p className="mt-2 text-gray-500">This product doesn&apos;t exist or is no longer available.</p>
      <Link href="/#products" className="mt-6 rounded-lg bg-indigo-600 px-6 py-3 font-semibold text-white hover:bg-indigo-700">
        Browse products
      </Link>
    </div>
  );
}
