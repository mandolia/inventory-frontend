import "server-only";
import type { StoreSettings } from "@shopease/shared";
import { http } from "@/lib/axios";

/** GET /api/settings */
export async function getSettings() {
  return (await http.get<StoreSettings>("/api/settings")).data;
}

/** PUT /api/settings — multipart: storeName, address, phone, email, gstNumber, taxRate, billFooter, image?, removeImage? */
export function updateSettings(payload: FormData) {
  return http.put<StoreSettings, FormData>("/api/settings", payload, { headers: { "Content-Type": "multipart/form-data" } });
}

/**
 * Asks the storefront to show the new settings straight away (otherwise it picks them up within
 * about a minute). Needs WEB_URL and REVALIDATE_SECRET; failures are ignored.
 */
export async function refreshStorefront() {
  const webUrl = process.env.WEB_URL;
  const secret = process.env.REVALIDATE_SECRET;
  if (!webUrl || !secret) return;
  try {
    await fetch(`${webUrl}/api/revalidate`, {
      method: "POST",
      headers: { "x-revalidate-secret": secret },
      signal: AbortSignal.timeout(5000),
    });
  } catch {
    // Storefront not running: it refreshes on its own within a minute.
  }
}
