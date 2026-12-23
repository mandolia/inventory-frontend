import Link from "next/link";
import CartLink from "@/components/CartLink";
import { getStoreSettings } from "@/lib/settings";

export default async function Header() {
  const { storeName, logo } = await getStoreSettings();
  return (
    <header className="sticky top-0 z-50 border-b border-gray-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2 text-xl font-bold text-gray-900">
          {logo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={logo} alt="" className="h-9 w-9 rounded-lg object-contain" />
          ) : (
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-600 text-white">
              {storeName.charAt(0).toUpperCase()}
            </span>
          )}
          {storeName}
        </Link>

        <nav className="hidden items-center gap-8 text-sm font-medium text-gray-600 md:flex">
          <Link href="/" className="hover:text-indigo-600">Home</Link>
          <Link href="/#products" className="hover:text-indigo-600">Products</Link>
          <Link href="/#categories" className="hover:text-indigo-600">Categories</Link>
        </nav>

        <div className="flex items-center gap-3">
          <CartLink />
          <Link
            href="/login"
            className="rounded-lg px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100"
          >
            Login
          </Link>
          <Link
            href="/signup"
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
          >
            Sign Up
          </Link>
        </div>
      </div>
    </header>
  );
}
