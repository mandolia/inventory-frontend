"use client";

import Link from "next/link";
import { useEffect } from "react";
import Avatar from "@/components/Avatar";
import { checkSession, endSession, useCustomer } from "@/lib/session";

/** Header: login and sign-up links, or the customer's name with a log-out button. */
export default function AccountMenu() {
  const customer = useCustomer();
  useEffect(() => { void checkSession(); }, []);

  if (customer) {
    return (
      <>
        <Link href="/account" aria-label="My account" title={customer.email} className="flex items-center gap-2 rounded-lg p-1 text-sm font-medium text-gray-700 hover:bg-gray-100">
          <Avatar customer={customer} />
          <span className="hidden max-w-40 truncate sm:block">Hi, {customer.name}</span>
        </Link>
        <button type="button" onClick={endSession}
          className="rounded-lg px-4 py-2 text-sm font-medium text-gray-700 ring-1 ring-gray-300 hover:bg-gray-100">
          Log out
        </button>
      </>
    );
  }
  return (
    <>
      <Link href="/login" className="rounded-lg px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100">Login</Link>
      <Link href="/signup" className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700">Sign Up</Link>
    </>
  );
}
