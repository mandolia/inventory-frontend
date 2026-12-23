import type { MetadataRoute } from "next";
import { fmt } from "@/i18n/config";
import { getI18n } from "@/i18n/server";
import { getStoreNameSafe, PWA_BACKGROUND_COLOR, PWA_THEME_COLOR } from "@/lib/pwa";

/** Web app manifest (served at /manifest.webmanifest): lets the admin be installed as an app. */
export default async function manifest(): Promise<MetadataRoute.Manifest> {
  const [{ m }, storeName] = await Promise.all([getI18n(), getStoreNameSafe()]);
  const name = storeName ? fmt(m.nav.brandAdmin, { name: storeName }) : m.common.appTitle;
  const icon = (size: number, purpose: "any" | "maskable" = "any") => ({
    src: `/app-icon?size=${size}${purpose === "maskable" ? "&maskable=1" : ""}`,
    sizes: `${size}x${size}`,
    type: "image/png",
    purpose,
  });

  return {
    id: "/",
    name,
    short_name: storeName ?? m.common.appTitle,
    description: m.common.pwaDescription,
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "any",
    background_color: PWA_BACKGROUND_COLOR,
    theme_color: PWA_THEME_COLOR,
    categories: ["business", "productivity"],
    icons: [icon(192), icon(512), icon(512, "maskable")],
    shortcuts: [
      { name: m.nav.pos, url: "/pos", icons: [icon(192)] },
      { name: m.nav.addProduct, url: "/products/new", icons: [icon(192)] },
      { name: m.nav.sales, url: "/sales", icons: [icon(192)] },
    ],
  };
}
