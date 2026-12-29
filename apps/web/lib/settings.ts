import { cacheLife, cacheTag } from "next/cache";
import type { ApiResponse, StoreSettings } from "@shopease/shared";

const API_URL = process.env.API_URL ?? "http://localhost:4000";

/** Cache tag for the store settings. The admin asks /api/revalidate to refresh it after saving. */
export const SETTINGS_TAG = "store-settings";

const FALLBACK: StoreSettings = {
  storeName: "ShopEase",
  address: "",
  phone: "",
  email: "",
  gstNumber: "",
  taxRate: 0,
  deliveryCharge: 0,
  billFooter: "",
};

/**
 * Store name, logo and contact details from the admin's Store settings.
 * Cached (re-checked every minute, refreshed at once when the admin saves) so every page can use it.
 * `logo` is an absolute URL the browser can load.
 */
export async function getStoreSettings(): Promise<StoreSettings> {
  "use cache";
  cacheLife("minutes");
  cacheTag(SETTINGS_TAG);

  try {
    const res = await fetch(`${API_URL}/api/settings`);
    const body = (await res.json()) as ApiResponse<StoreSettings>;
    if (!res.ok || !body.success) return FALLBACK;
    const publicUrl = process.env.NEXT_PUBLIC_API_URL ?? API_URL;
    return { ...body.data, logo: body.data.logo && `${publicUrl}${body.data.logo}` };
  } catch {
    // API unreachable: keep the site up with the default name.
    return FALLBACK;
  }
}
