import type { Product } from "@shopease/shared";
import { imageUrls } from "@/lib/images";

/** A product as shown on a card: one of its variants (sizes / colours) stands for all of them. */
export type ProductSummary = { product: Product; variantCount: number; priceVaries: boolean; image?: string };

/** Turns the API's list, which has one entry per variant, into one entry per product. Keeps the order. */
export function groupVariants(products: Product[]): ProductSummary[] {
  const groups = new Map<string, Product[]>();
  for (const p of products) {
    const key = p.variantGroup ?? p.id;
    groups.set(key, [...(groups.get(key) ?? []), p]);
  }
  return [...groups.values()].map((variants) => {
    // The cheapest one that can be bought.
    const inStock = variants.filter((v) => v.stock > 0);
    const product = (inStock.length ? inStock : variants).reduce((best, v) => (v.price < best.price ? v : best));
    // A picture of another variant is better than none.
    const image = [product, ...variants].flatMap(imageUrls)[0];
    return { product, image, variantCount: variants.length, priceVaries: variants.some((v) => v.price !== product.price) };
  });
}

/** Sorts names with numbers naturally: "50 gm" before "500 gm". */
const byName = (a = "", b = "") => a.localeCompare(b, "en", { numeric: true });

/** One variant per colour: the current size if that colour has it, else preferably one in stock. */
export function colorChoices(variants: Product[], current: Product): Product[] {
  const byColor = new Map<string, Product[]>();
  for (const v of variants) {
    const key = v.productColor?.id ?? "";
    byColor.set(key, [...(byColor.get(key) ?? []), v]);
  }
  return [...byColor.values()]
    .map((list) => list.find((v) => v.size?.id === current.size?.id) ?? list.find((v) => v.stock > 0) ?? list[0])
    .sort((a, b) => byName(a.productColor?.title, b.productColor?.title));
}

/** The sizes available in the current colour. */
export function sizeChoices(variants: Product[], current: Product): Product[] {
  return variants
    .filter((v) => v.productColor?.id === current.productColor?.id)
    .sort((a, b) => byName(a.size?.name, b.size?.name));
}
