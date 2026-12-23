"use client";

import { useEffect } from "react";

/**
 * Registers the service worker (public/sw.js) in production builds.
 * In development it removes any worker left over from a production run, so cached
 * build files never get in the way of hot reloading.
 */
export default function PwaRegister() {
  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;
    if (process.env.NODE_ENV === "production") {
      navigator.serviceWorker.register("/sw.js", { scope: "/", updateViaCache: "none" }).catch(() => {});
    } else {
      navigator.serviceWorker.getRegistrations().then((regs) => regs.forEach((r) => r.unregister()));
    }
  }, []);
  return null;
}
