"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import InstallAppButton from "@/components/InstallAppButton";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import { fmt } from "@/i18n/config";
import { useI18n } from "@/i18n/client";
import type { Messages } from "@/i18n/messages";

const links: { href: string; label: keyof Messages["nav"]; icon: string }[] = [
  { href: "/", label: "dashboard", icon: "📊" },
  { href: "/pos", label: "pos", icon: "🧾" },
  { href: "/sales", label: "sales", icon: "💰" },
  { href: "/orders", label: "orders", icon: "🛒" },
  { href: "/customers", label: "customers", icon: "👥" },
  { href: "/products", label: "products", icon: "📦" },
  { href: "/products/new", label: "addProduct", icon: "➕" },
  { href: "/categories", label: "categories", icon: "🗂️" },
  { href: "/subcategories", label: "subCategories", icon: "🏷️" },
  { href: "/colors", label: "colors", icon: "🎨" },
  { href: "/sizes", label: "sizes", icon: "📏" },
  { href: "/settings", label: "settings", icon: "⚙️" },
];

export default function Sidebar({ storeName, logoSrc }: { storeName?: string; logoSrc?: string }) {
  const pathname = usePathname();
  const { m } = useI18n();
  return (
    <aside className="flex w-full flex-col bg-gray-900 text-gray-300 md:min-h-screen md:w-60 print:hidden">
      <div className="flex items-center gap-2 px-5 py-5">
        {logoSrc ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={logoSrc} alt="" className="h-9 w-9 rounded-lg bg-white object-contain" />
        ) : (
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-600 font-bold text-white">
            {(storeName ?? "S").charAt(0).toUpperCase()}
          </span>
        )}
        <span className="truncate text-lg font-bold text-white">{storeName ? fmt(m.nav.brandAdmin, { name: storeName }) : m.common.appTitle}</span>
      </div>
      <nav className="flex gap-1 overflow-x-auto px-3 pb-3 md:flex-col md:pb-0">
        {links.map((l) => {
          // Exact match, or a sub-page (e.g. /categories/123/edit) that has no link of its own.
          const active =
            pathname === l.href ||
            (l.href !== "/" && pathname.startsWith(`${l.href}/`) && !links.some((o) => o.href === pathname));
          return (
            <Link key={l.href} href={l.href}
              className={`flex items-center gap-3 whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium ${
                active ? "bg-gray-800 text-white" : "hover:bg-gray-800 hover:text-white"
              }`}>
              <span aria-hidden>{l.icon}</span>
              {m.nav[l.label]}
            </Link>
          );
        })}
      </nav>
      <div className="mt-auto flex items-center justify-between gap-2 px-3 pb-3 md:block md:space-y-3 md:py-5">
        <div className="px-3">
          <LanguageSwitcher dark />
        </div>
        <div className="hidden md:block">
          <InstallAppButton />
        </div>
        <a href="/logout" className="hidden items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium hover:bg-gray-800 hover:text-white md:flex">
          <span aria-hidden>🚪</span> {m.nav.logout}
        </a>
      </div>
    </aside>
  );
}
