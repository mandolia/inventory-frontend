import Link from "next/link";
import { formatINR, productLabel } from "@shopease/shared";
import Thumb from "@/components/Thumb";
import { fmt } from "@/i18n/config";
import { getI18n } from "@/i18n/server";
import { getAllCategories, imageUrl } from "@/lib/services/categories";
import { getOrdersPage } from "@/lib/services/orders";
import { getAllProducts } from "@/lib/services/products";
import { getSales, startOfToday } from "@/lib/services/sales";

export default async function DashboardPage() {
  const { m } = await getI18n();
  const t = m.dashboard;
  const [products, categories, todaySales, newOrders] = await Promise.all([
    getAllProducts(),
    getAllCategories(),
    getSales({ from: startOfToday() }),
    getOrdersPage({ page: 1, limit: 1, status: "Placed" }),
  ]);
  const todayRevenue = todaySales.reduce((sum, s) => sum + s.total, 0);
  const subCategoryTotal = categories.reduce((sum, c) => sum + (c.subCategoryCount ?? 0), 0);

  // Shown in the store: product, category and sub-category all active.
  const active = products.filter((p) => p.isAvailable).length;
  const outOfStock = products.filter((p) => p.stock === 0).length;
  const inventoryValue = products.reduce((sum, p) => sum + p.price * p.stock, 0);
  const costValue = products.reduce((sum, p) => sum + (p.costPrice ?? 0) * p.stock, 0);
  const lowStock = products.filter((p) => p.stock > 0 && p.stock <= 10);

  const stats = [
    { label: t.todaysSales, value: formatINR(todayRevenue), href: "/sales?range=today" },
    { label: t.billsToday, value: todaySales.length, href: "/sales?range=today" },
    { label: t.newOrders, value: newOrders.meta.total, href: "/orders?status=Placed" },
    { label: t.totalProducts, value: products.length },
    { label: t.activeProducts, value: active },
    { label: t.outOfStock, value: outOfStock },
    { label: t.inventoryValue, value: formatINR(inventoryValue) },
    { label: t.costValue, value: formatINR(costValue) },
    { label: t.categories, value: categories.length, href: "/categories" },
    { label: t.activeCategories, value: categories.filter((c) => c.isActive).length, href: "/categories" },
    { label: t.subCategories, value: subCategoryTotal, href: "/subcategories" },
    { label: t.categoriesWithoutImage, value: categories.filter((c) => !c.image).length, href: "/categories" },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-bold">{t.title}</h1>
        <div className="flex gap-3">
          <Link href="/pos" className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700">
            {t.billingDesk}
          </Link>
          <Link href="/products/new" className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700">
            {t.addProduct}
          </Link>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((s) => {
          const body = (
            <>
              <p className="text-sm text-gray-500">{s.label}</p>
              <p className="mt-2 text-2xl font-bold tabular-nums">{s.value}</p>
            </>
          );
          const card = "rounded-xl bg-white p-5 shadow-sm ring-1 ring-gray-200";
          return s.href ? (
            <Link key={s.label} href={s.href} className={`${card} hover:ring-indigo-300`}>{body}</Link>
          ) : (
            <div key={s.label} className={card}>{body}</div>
          );
        })}
      </div>

      <section className="rounded-xl bg-white p-5 shadow-sm ring-1 ring-gray-200">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-semibold">{t.categories}</h2>
          <div className="flex gap-3 text-sm">
            <Link href="/categories/new" className="font-medium text-indigo-600 hover:underline">{t.addCategory}</Link>
            <Link href="/categories" className="font-medium text-gray-600 hover:underline">{t.viewAll}</Link>
          </div>
        </div>
        {categories.length === 0 ? (
          <p className="mt-4 text-sm text-gray-500">{t.noCategories}</p>
        ) : (
          <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {categories.map((c) => (
              <li key={c.id}>
                <Link href={`/subcategories?category=${c.id}`}
                  className="flex items-center gap-3 rounded-lg p-3 ring-1 ring-gray-200 hover:bg-gray-50">
                  <Thumb src={imageUrl(c.image)} size="h-12 w-12" />
                  <div className="min-w-0">
                    <p className="truncate font-medium">{c.name}</p>
                    <p className="text-xs text-gray-500">
                      {c.subCategoryCount === 1 ? t.subCategoryCountOne : fmt(t.subCategoryCount, { count: c.subCategoryCount ?? 0 })}
                      {!c.isActive && ` · ${t.hidden}`}
                    </p>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-xl bg-white p-5 shadow-sm ring-1 ring-gray-200">
          <h2 className="font-semibold">{t.productsByCategory}</h2>
          <ul className="mt-4 space-y-3">
            {categories.length === 0 && <li className="text-sm text-gray-500">{t.noCategories}</li>}
            {categories.map((c) => {
              const count = c.productCount ?? 0;
              const pct = products.length ? (count / products.length) * 100 : 0;
              return (
                <li key={c.id}>
                  <div className="flex justify-between text-sm">
                    <span>{c.name}</span>
                    <span className="tabular-nums text-gray-500">{count}</span>
                  </div>
                  <div className="mt-1 h-2 rounded-full bg-gray-100">
                    <div className="h-2 rounded-full bg-indigo-500" style={{ width: `${pct}%` }} />
                  </div>
                </li>
              );
            })}
          </ul>
        </section>

        <section className="rounded-xl bg-white p-5 shadow-sm ring-1 ring-gray-200">
          <h2 className="font-semibold">{t.lowStock}</h2>
          {lowStock.length === 0 ? (
            <p className="mt-4 text-sm text-gray-500">{t.wellStocked}</p>
          ) : (
            <ul className="mt-4 divide-y divide-gray-100">
              {lowStock.map((p) => (
                <li key={p.id} className="flex items-center justify-between py-2 text-sm">
                  <span>{p.emoji} {productLabel(p)}</span>
                  <Link href={`/products/${p.id}/edit`} className="font-medium text-amber-600 hover:underline">
                    {fmt(t.left, { count: p.stock })}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
