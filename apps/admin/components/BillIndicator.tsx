"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { fmt } from "@/i18n/config";
import { useI18n } from "@/i18n/client";
import { useCart } from "@/lib/posCart";

/** Floating shortcut to the billing desk while a bill is in progress (hidden on the desk itself). */
export default function BillIndicator() {
  const t = useI18n().m.pos;
  const pathname = usePathname();
  const items = useCart().reduce((sum, l) => sum + l.quantity, 0);
  if (!items || pathname === "/pos") return null;

  return (
    <Link
      href="/pos"
      className="fixed bottom-5 right-5 z-40 flex items-center gap-2 rounded-full bg-emerald-600 px-5 py-3 font-semibold text-white shadow-lg hover:bg-emerald-700 print:hidden"
    >
      {fmt(items === 1 ? t.billItemsOne : t.billItemsMany, { count: items })} <span aria-hidden>→</span>
    </Link>
  );
}
