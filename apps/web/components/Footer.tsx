import Link from "next/link";
import { cacheLife } from "next/cache";
import { getStoreSettings } from "@/lib/settings";

// With cacheComponents enabled, reading the current time must happen inside
// a cached scope. The year is recomputed at most once a day.
async function CurrentYear() {
  "use cache";
  cacheLife("days");
  return <>{new Date().getFullYear()}</>;
}

export default async function Footer() {
  const { storeName, logo, address, phone, email } = await getStoreSettings();
  return (
    <footer className="mt-auto border-t border-gray-200 bg-gray-900 text-gray-300">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:grid-cols-2 sm:px-6 lg:grid-cols-4 lg:px-8">
        <div>
          <h3 className="flex items-center gap-2 text-lg font-bold text-white">
            {logo && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={logo} alt="" className="h-8 w-8 rounded-md bg-white object-contain" />
            )}
            {storeName}
          </h3>
          <p className="mt-3 text-sm text-gray-400">
            Quality products at great prices, delivered to your door.
          </p>
        </div>
        <div>
          <h4 className="font-semibold text-white">Shop</h4>
          <ul className="mt-3 space-y-2 text-sm">
            <li><Link href="/#products" className="hover:text-white">All Products</Link></li>
            <li><Link href="/#categories" className="hover:text-white">Categories</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="font-semibold text-white">Account</h4>
          <ul className="mt-3 space-y-2 text-sm">
            <li><Link href="/account" className="hover:text-white">My Account</Link></li>
            <li><Link href="/account/orders" className="hover:text-white">My Orders</Link></li>
            <li><Link href="/login" className="hover:text-white">Login</Link></li>
            <li><Link href="/signup" className="hover:text-white">Sign Up</Link></li>
            <li><Link href="/forgot-password" className="hover:text-white">Forgot Password</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="font-semibold text-white">Contact</h4>
          <ul className="mt-3 space-y-2 text-sm text-gray-400">
            {address && <li className="whitespace-pre-line">{address}</li>}
            {phone && <li><a href={`tel:${phone.replace(/[^0-9+]/g, "")}`} className="hover:text-white">{phone}</a></li>}
            {email && <li><a href={`mailto:${email}`} className="hover:text-white">{email}</a></li>}
            {!address && !phone && !email && <li>Mon–Sat, 9am–8pm</li>}
          </ul>
        </div>
      </div>
      <div className="border-t border-gray-800 py-6 text-center text-sm text-gray-500">
        © <CurrentYear /> {storeName}. All rights reserved.
      </div>
    </footer>
  );
}
