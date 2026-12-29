import Link from "next/link";
import { productImages, productLabel } from "@shopease/shared";
import { getI18n } from "@/i18n/server";
import PosTerminal, { type PosProduct } from "@/components/PosTerminal";
import { imageUrl } from "@/lib/services/categories";
import { getAllProducts } from "@/lib/services/products";
import { getSettings } from "@/lib/services/settings";

export default async function PosPage() {
  const [products, settings, { m }] = await Promise.all([getAllProducts(), getSettings(), getI18n()]);
  const items: PosProduct[] = products.map((p) => ({
    id: p.id,
    name: productLabel(p),
    sku: p.sku,
    barcode: p.barcode,
    price: p.price,
    stock: p.stock,
    emoji: p.emoji,
    image: imageUrl(productImages(p)[0]),
    isActive: p.isAvailable,
  }));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-bold">{m.pos.title}</h1>
        <Link href="/sales" className="text-sm font-medium text-indigo-600 hover:underline">{m.pos.viewSales}</Link>
      </div>
      <PosTerminal products={items} taxRate={settings.taxRate} />
    </div>
  );
}
