import Link from "next/link";
import { formatINR, productImages, productLabel } from "@shopease/shared";
import { getI18n } from "@/i18n/server";
import { fmt } from "@/i18n/config";
import AddToBillButton from "@/components/AddToBillButton";
import DeleteButton from "@/components/DeleteButton";
import ListFilters from "@/components/ListFilters";
import Pagination from "@/components/Pagination";
import ProductThumb from "@/components/ProductThumb";
import StatusToggle from "@/components/StatusToggle";
import { deleteProduct, setProductStatus } from "@/lib/actions";
import { pageParams, param, redirectIfPastEnd, serial } from "@/lib/listParams";
import { getCategoryOptions, imageUrl } from "@/lib/services/categories";
import { getProductsPage } from "@/lib/services/products";

export default async function ProductsPage({ searchParams }: PageProps<"/products">) {
  const params = await searchParams;
  const { m } = await getI18n();
  const t = m.products;
  // q matches the name, or the exact barcode (so a USB scanner can be used in the search box).
  const filters = {
    q: param(params, "q"),
    category: param(params, "category"),
    subCategory: param(params, "subCategory"),
    status: param(params, "status"),
  };
  const [{ items: products, meta }, options] = await Promise.all([
    getProductsPage({ ...pageParams(params), ...filters }),
    getCategoryOptions(),
  ]);
  redirectIfPastEnd(meta, "/products", params);
  const filtered = Object.values(filters).some(Boolean);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-bold">{t.title}</h1>
        <div className="flex gap-3">
          <Link href="/pos" className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700">
            {t.billingDesk}
          </Link>
          <Link href="/products/new" className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700">
            {t.add}
          </Link>
        </div>
      </div>

      <ListFilters
        searchPlaceholder={t.searchPlaceholder}
        categories={options.categories}
        subCategories={options.subCategories}
        showStatus
      />

      <div className="overflow-x-auto rounded-xl bg-white shadow-sm ring-1 ring-gray-200">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-gray-200 bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
            <tr>
              <th className="w-12 px-4 py-3 text-right">{m.common.serialNo}</th>
              <th className="px-4 py-3">{t.colProduct}</th>
              <th className="px-4 py-3">{t.colCategory}</th>
              <th className="px-4 py-3 text-right">{t.colPrice}</th>
              <th className="px-4 py-3 text-right">{t.colStock}</th>
              <th className="px-4 py-3">{m.common.status}</th>
              <th className="px-4 py-3 text-right">{m.common.actions}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {products.length === 0 && (
              <tr>
                <td colSpan={7} className="px-4 py-10 text-center text-gray-500">
                  {filtered ? t.noMatch : t.empty}
                </td>
              </tr>
            )}
            {products.map((p, i) => (
              <tr key={p.id} className="hover:bg-gray-50">
                <td className="px-4 py-3 text-right tabular-nums text-gray-400">{serial(meta, i)}</td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <ProductThumb src={imageUrl(productImages(p)[0])} emoji={p.emoji} className={`h-10 w-10 rounded-lg text-xl ${p.color}`} />
                    <div>
                      <p className="font-medium">{p.name}</p>
                      {p.badge && <p className="text-xs text-gray-500">{t.badges[p.badge] ?? p.badge}</p>}
                      {p.size && <p className="text-xs text-gray-500">{fmt(t.sizeOf, { name: p.size.name })}</p>}
                      {p.productColor && (
                        <p className="flex items-center gap-1.5 text-xs text-gray-500">
                          <span className="h-3 w-3 rounded-full ring-1 ring-gray-300" style={{ backgroundColor: p.productColor.code }} aria-hidden />
                          {p.productColor.title} <span className="font-mono">{p.productColor.code}</span>
                        </p>
                      )}
                      {p.sku && <p className="font-mono text-xs text-gray-500">{p.sku}</p>}
                      {p.barcode && <p className="font-mono text-xs text-gray-400">{p.barcode}</p>}
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3 text-gray-600">
                  {p.category?.name ?? "—"}
                  {p.subCategory && <div className="text-xs text-gray-400">{p.subCategory.name}</div>}
                </td>
                <td className="px-4 py-3 text-right tabular-nums">
                  {formatINR(p.price)}
                  {p.oldPrice != null && <div className="text-xs text-gray-400 line-through">{formatINR(p.oldPrice)}</div>}
                  {p.costPrice != null && <div className="text-xs text-gray-500" title={t.purchasePrice}>{fmt(t.cost, { price: formatINR(p.costPrice) })}</div>}
                </td>
                <td className={`px-4 py-3 text-right tabular-nums ${p.stock === 0 ? "text-rose-600" : p.stock <= 10 ? "text-amber-600" : ""}`}>
                  {p.stock}
                </td>
                <td className="px-4 py-3">
                  <StatusToggle
                    label={productLabel(p)}
                    isActive={p.isActive}
                    action={setProductStatus.bind(null, p.id)}
                    hiddenReason={
                      p.category?.isActive === false
                        ? m.common.hiddenCategoryInactive
                        : p.subCategory?.isActive === false
                          ? m.common.hiddenSubCategoryInactive
                          : undefined
                    }
                  />
                </td>
                <td className="whitespace-nowrap px-4 py-3 text-right">
                  <AddToBillButton id={p.id} name={productLabel(p)} stock={p.stock} />
                  <Link href={`/products/${p.id}/edit`} className="rounded-md px-2 py-1 font-medium text-indigo-600 hover:bg-indigo-50">
                    {m.common.edit}
                  </Link>
                  <DeleteButton name={productLabel(p)} action={deleteProduct.bind(null, p.id)} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Pagination meta={meta} noun={t.noun} />
    </div>
  );
}
