"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { getReturnPath, useCustomer } from "@/lib/session";

/** On the login and sign-up pages: once the customer is logged in, opens the page that asked for it, or the home page. */
export default function LoggedInRedirect() {
  const router = useRouter();
  const loggedIn = useCustomer() !== null;
  useEffect(() => { if (loggedIn) router.replace(getReturnPath()); }, [loggedIn, router]);
  return null;
}
