import "server-only";
import { getSettings } from "@/lib/services/settings";

/** Colours shared by the manifest, the browser theme and the app icons. */
export const PWA_THEME_COLOR = "#111827"; // sidebar (gray-900)
export const PWA_BACKGROUND_COLOR = "#f3f4f6"; // page background (gray-100)
export const PWA_ICON_COLOR = "#4f46e5"; // indigo-600, as the sidebar's letter badge

/** Store name from Store settings, or undefined if the API can't be reached. */
export async function getStoreNameSafe(): Promise<string | undefined> {
  try {
    return (await getSettings()).storeName || undefined;
  } catch {
    return undefined;
  }
}
