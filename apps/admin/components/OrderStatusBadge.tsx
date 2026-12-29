import type { OrderStatus } from "@shopease/shared";

const COLORS: Record<OrderStatus, string> = {
  Placed: "bg-amber-50 text-amber-700",
  Confirmed: "bg-sky-50 text-sky-700",
  Shipped: "bg-indigo-50 text-indigo-700",
  Delivered: "bg-emerald-50 text-emerald-700",
  Cancelled: "bg-gray-100 text-gray-600",
};

/** `label` is the translated status. */
export default function OrderStatusBadge({ status, label }: { status: OrderStatus; label: string }) {
  return <span className={`whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold ${COLORS[status]}`}>{label}</span>;
}
