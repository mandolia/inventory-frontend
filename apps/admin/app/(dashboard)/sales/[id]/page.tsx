import Link from "next/link";
import { notFound } from "next/navigation";
import { formatINR, roundMoney } from "@shopease/shared";
import ClearCart from "@/components/ClearCart";
import PrintButton from "@/components/PrintButton";
import { fmt, formatDateTime } from "@/i18n/config";
import { getI18n } from "@/i18n/server";
import { ApiError } from "@/lib/axios";
import { imageUrl } from "@/lib/services/categories";
import { getSale } from "@/lib/services/sales";
import { getSettings } from "@/lib/services/settings";

export default async function BillPage({ params, searchParams }: PageProps<"/sales/[id]">) {
  const { id } = await params;
  const { new: isNew } = await searchParams;
  const { m, locale } = await getI18n();
  const t = m.sales;
  let sale;
  try {
    sale = await getSale(id);
  } catch (err) {
    if (err instanceof ApiError && err.statusCode === 404) notFound();
    throw err;
  }
  const store = await getSettings();
  const logo = imageUrl(store.logo);
  const taxable = roundMoney(sale.total - sale.taxAmount);
  const halfTax = roundMoney(sale.taxAmount / 2);
  const date = formatDateTime(sale.createdAt, locale);
  const paidBy = m.pos.paymentMethods[sale.paymentMethod] ?? sale.paymentMethod;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
        <div>
          {isNew && (
            <>
              <ClearCart />
              <p className="mb-1 text-sm font-medium text-emerald-700">{t.saleCompleted}</p>
            </>
          )}
          <h1 className="text-2xl font-bold">{fmt(t.billTitle, { number: sale.billNumber })}</h1>
        </div>
        <div className="flex gap-3">
          <PrintButton />
          <Link href="/pos" className="rounded-lg px-4 py-2 text-sm font-semibold text-gray-700 ring-1 ring-gray-300 hover:bg-gray-50">
            {t.newSale}
          </Link>
          <Link href="/sales" className="rounded-lg px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-100">{t.allSales}</Link>
        </div>
      </div>

      {/* The bill: also what gets printed */}
      <article className="mx-auto max-w-2xl rounded-xl bg-white p-8 shadow-sm ring-1 ring-gray-200 print:max-w-none print:p-0 print:shadow-none print:ring-0">
        <header className="flex items-start justify-between gap-6 border-b border-gray-200 pb-5">
          <div className="flex items-start gap-4">
            {logo && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={logo} alt="" className="h-16 w-16 rounded-lg object-contain" />
            )}
            <div>
              <p className="text-xl font-bold">{store.storeName}</p>
              {store.address && <p className="whitespace-pre-line text-sm text-gray-600">{store.address}</p>}
              <p className="text-sm text-gray-600">
                {[store.phone && fmt(t.phone, { phone: store.phone }), store.email].filter(Boolean).join(" · ")}
              </p>
              {store.gstNumber && <p className="text-sm font-medium">{t.gstin}{store.gstNumber}</p>}
            </div>
          </div>
          <div className="text-right text-sm">
            <p className="text-base font-semibold uppercase tracking-wide text-gray-500">{store.gstNumber ? t.taxInvoice : t.billLabel}</p>
            <p className="font-mono font-semibold">{sale.billNumber}</p>
            <p className="text-gray-600">{date}</p>
          </div>
        </header>

        {(sale.customerName || sale.customerPhone) && (
          <p className="mt-4 text-sm">
            <span className="text-gray-500">{t.customerLabel}</span>
            {[sale.customerName, sale.customerPhone].filter(Boolean).join(" · ")}
          </p>
        )}

        <table className="mt-5 w-full text-sm">
          <thead className="border-b border-gray-300 text-left text-xs uppercase tracking-wide text-gray-500">
            <tr>
              <th className="py-2 pr-2">{m.common.serialNo}</th>
              <th className="py-2 pr-2">{t.item}</th>
              <th className="py-2 pr-2 text-right">{t.rate}</th>
              <th className="py-2 pr-2 text-right">{t.qty}</th>
              <th className="py-2 text-right">{t.amount}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {sale.items.map((item, i) => (
              <tr key={i}>
                <td className="py-2 pr-2 text-gray-500">{i + 1}</td>
                <td className="py-2 pr-2">
                  {item.name}
                  {item.barcode && <span className="block font-mono text-xs text-gray-400">{item.barcode}</span>}
                </td>
                <td className="py-2 pr-2 text-right tabular-nums">{formatINR(item.price)}</td>
                <td className="py-2 pr-2 text-right tabular-nums">{item.quantity}</td>
                <td className="py-2 text-right tabular-nums">{formatINR(item.lineTotal)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <dl className="ml-auto mt-4 w-full max-w-xs space-y-1 border-t border-gray-300 pt-3 text-sm">
          <div className="flex justify-between"><dt className="text-gray-500">{t.subtotal}</dt><dd className="tabular-nums">{formatINR(sale.subtotal)}</dd></div>
          {sale.discount > 0 && (
            <div className="flex justify-between"><dt className="text-gray-500">{t.discount}</dt><dd className="tabular-nums">− {formatINR(sale.discount)}</dd></div>
          )}
          {sale.taxRate > 0 && (
            <>
              <div className="flex justify-between"><dt className="text-gray-500">{t.taxableValue}</dt><dd className="tabular-nums">{formatINR(taxable)}</dd></div>
              <div className="flex justify-between"><dt className="text-gray-500">{fmt(t.cgst, { rate: sale.taxRate / 2 })}</dt><dd className="tabular-nums">{formatINR(halfTax)}</dd></div>
              <div className="flex justify-between"><dt className="text-gray-500">{fmt(t.sgst, { rate: sale.taxRate / 2 })}</dt><dd className="tabular-nums">{formatINR(roundMoney(sale.taxAmount - halfTax))}</dd></div>
            </>
          )}
          <div className="flex justify-between border-t border-gray-300 pt-2 text-base font-bold">
            <dt>{t.total}</dt><dd className="tabular-nums">{formatINR(sale.total)}</dd>
          </div>
          <div className="flex justify-between text-gray-500"><dt>{t.paidBy}</dt><dd>{paidBy}</dd></div>
        </dl>

        {store.billFooter && <p className="mt-8 text-center text-sm text-gray-500">{store.billFooter}</p>}
      </article>
    </div>
  );
}
