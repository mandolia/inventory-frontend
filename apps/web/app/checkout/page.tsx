import type { Metadata } from "next";
import AccountGuard from "@/components/AccountGuard";
import Checkout from "@/components/Checkout";

export const metadata: Metadata = { title: "Checkout" };

export default function CheckoutPage() {
  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold text-gray-900">Checkout</h1>
      <div className="mt-6">
        <AccountGuard><Checkout /></AccountGuard>
      </div>
    </div>
  );
}
