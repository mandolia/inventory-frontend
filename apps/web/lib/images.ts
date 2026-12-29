import { productImages, type Product } from "@shopease/shared";
import { BASE_URL } from "@/lib/axios";

/** Absolute URLs of the pictures to show for this variant, main one first. Empty when none were uploaded. */
export function imageUrls(product: Product): string[] {
  return productImages(product).map((path) => `${BASE_URL}${path}`);
}
