import type { Metadata } from "next";
import { Suspense } from "react";
import OrderDetails from "@/components/OrderDetails";

export const metadata: Metadata = { title: "Order" };

export default function OrderPage({ params, searchParams }: PageProps<"/account/orders/[id]">) {
  return (
    <Suspense fallback={<div className="h-64 animate-pulse rounded-2xl bg-gray-100" />}>
      {Promise.all([params, searchParams]).then(([{ id }, { placed }]) => <OrderDetails id={id} justPlaced={placed === "1"} />)}
    </Suspense>
  );
}
