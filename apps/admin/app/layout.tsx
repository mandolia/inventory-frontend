import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Noto_Sans_Devanagari } from "next/font/google";
import OfflineBanner from "@/components/OfflineBanner";
import PwaRegister from "@/components/PwaRegister";
import { I18nProvider } from "@/i18n/client";
import { getI18n } from "@/i18n/server";
import { PWA_THEME_COLOR } from "@/lib/pwa";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });
// Geist has no Devanagari letters: Hindi text falls back to this font.
const devanagari = Noto_Sans_Devanagari({ variable: "--font-devanagari", subsets: ["devanagari"], weight: ["400", "500", "600", "700"] });

export async function generateMetadata(): Promise<Metadata> {
  const { m } = await getI18n();
  return {
    title: m.common.appTitle,
    description: m.common.pwaDescription,
    robots: { index: false, follow: false },
    // The manifest (app/manifest.ts) is linked automatically; these cover iPhone / iPad home-screen installs.
    appleWebApp: { capable: true, title: m.common.appTitle, statusBarStyle: "black-translucent" },
    icons: { apple: "/app-icon?size=180" },
  };
}

export const viewport: Viewport = {
  themeColor: PWA_THEME_COLOR,
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const { locale } = await getI18n();
  return (
    <html lang={locale} className={`${geistSans.variable} ${geistMono.variable} ${devanagari.variable} h-full antialiased`}>
      <body className="min-h-full bg-gray-100 font-sans text-gray-900">
        <I18nProvider locale={locale}>
          <OfflineBanner />
          {children}
        </I18nProvider>
        <PwaRegister />
      </body>
    </html>
  );
}
