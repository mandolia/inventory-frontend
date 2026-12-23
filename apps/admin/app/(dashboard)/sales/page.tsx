import Link from "next/link";
import { formatINR } from "@shopease/shared";
import Pagination from "@/components/Pagination";
import { formatDateTime } from "@/i18n/config";
import { getI18n } from "@/i18n/server";
import { pageParams, param, redirectIfPastEnd, serial } from "@/lib/listParams";
import { getSalesPage, startOfToday } from "@/lib/services/sales";

const RANGES = [
  { key: "today", label: "rangeToday" },
  { key: "7d", label: "range7d" },
  { key: "30d", label: "range30d" },
  { key: "all", label: "rangeAll" },
] as const;

function rangeStart(key: string) {
  const start = startOfToday();
  if (key === "today") return start;
  if (key === "7d") return new Date(start.getTime() - 6 * 86400000);
  if (key === "30d") return new Date(start.getTime() - 29 * 86400000);
  return undefined;
}

export default async function SalesPage({ searchParams }: PageProps<"/sales">) {
  const params = await searchParams;
  const { m, locale } = await getI18n();
  const t = m.sales;
  const rawRange = param(params, "range");
  const range = RANGES.some((r) => r.key === rawRange) ? rawRange : "today";
  const q = param(params, "q");
  const { items: sales, meta } = await getSalesPage({ ...pageParams(params), from: rangeStart(range), q: q || undefined });
  redirectIfPastEnd(meta, "/sales", params);

  // Totals over every bill in the period, not just this page.
  const revenue = meta.summary?.revenue ?? 0;
  const units = meta.summary?.items ?? 0;
  const chip = (active: boolean) =>
    `rounded-full px-3 py-1 text-sm font-medium ring-1 ${active ? "bg-indigo-600 text-white ring-indigo-600" : "bg-white text-gray-600 ring-gray-300 hover:bg-gray-50"}`;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-bold">{t.title}</h1>
        <div className="flex gap-3">
          <form className="flex">
            <input type="hidden" name="range" value={range} />
            <input name="q" defaultValue={q} placeholder={t.searchPlaceholder}
              className="w-64 rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200" />
          </form>
          <Link href="/pos" className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700">
            {t.newSale}
          </Link>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {RANGES.map((r) => (
          <Link key={r.key} href={`/sales?range=${r.key}${q ? `&q=${encodeURIComponent(q)}` : ""}`} className={chip(range === r.key)}>
            {t[r.label]}
          </Link>
        ))}
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        {[
          { label: t.revenue, value: formatINR(revenue) },
          { label: t.bills, value: meta.total },
          { label: t.itemsSold, value: units },
        ].map((s) => (
          <div key={s.label} className="rounded-xl bg-white p-5 shadow-sm ring-1 ring-gray-200">
            <p className="text-sm text-gray-500">{s.label}</p>
            <p className="mt-2 text-2xl font-bold tabular-nums">{s.value}</p>
          </div>
        ))}
      </div>

      <div className="overflow-x-auto rounded-xl bg-white shadow-sm ring-1 ring-gray-200">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-gray-200 bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
            <tr>
              <th className="w-12 px-4 py-3 text-right">{m.common.serialNo}</th>
              <th className="px-4 py-3">{t.bill}</th>
              <th className="px-4 py-3">{t.date}</th>
              <th className="px-4 py-3">{t.customer}</th>
              <th className="px-4 py-3 text-right">{t.items}</th>
              <th className="px-4 py-3">{t.payment}</th>
              <th className="px-4 py-3 text-right">{t.total}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {sales.length === 0 && (
              <tr><td colSpan={7} className="px-4 py-10 text-center text-gray-500">{t.empty}</td></tr>
            )}
            {sales.map((s, i) => (
              <tr key={s.id} className="hover:bg-gray-50">
                <td className="px-4 py-3 text-right tabular-nums text-gray-400">{serial(meta, i)}</td>
                <td className="px-4 py-3">
                  <Link href={`/sales/${s.id}`} className="font-mono font-medium text-indigo-600 hover:underline">{s.billNumber}</Link>
                </td>
                <td className="px-4 py-3 text-gray-600">
                  {formatDateTime(s.createdAt, locale)}
                </td>
                <td className="px-4 py-3 text-gray-600">{[s.customerName, s.customerPhone].filter(Boolean).join(" · ") || "—"}</td>
                <td className="px-4 py-3 text-right tabular-nums">{s.items.reduce((n, i) => n + i.quantity, 0)}</td>
                <td className="px-4 py-3">{m.pos.paymentMethods[s.paymentMethod] ?? s.paymentMethod}</td>
                <td className="px-4 py-3 text-right font-medium tabular-nums">{formatINR(s.total)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Pagination meta={meta} noun={t.billsNoun} />
    </div>
  );
}
