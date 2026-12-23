import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { getStoreSettings } from "@/lib/settings";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

/** Site title and icon come from the admin's Store settings. */
export async function generateMetadata(): Promise<Metadata> {
  const { storeName, logo } = await getStoreSettings();
  return {
    title: { default: `${storeName} — Online Store`, template: `%s — ${storeName}` },
    description: `Shop quality products at great prices from ${storeName}.`,
    ...(logo && { icons: { icon: logo, apple: logo } }),
  };
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased scroll-smooth`}
    >
      <body className="flex min-h-full flex-col bg-white font-sans text-gray-900">
        <Header />
        <main className="flex flex-1 flex-col">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
