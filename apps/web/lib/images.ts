import { imageAddress, productImages, type Product } from "@shopease/shared";
import { BASE_URL } from "@/lib/axios";

/** Address of an uploaded image (as returned by the API), or undefined when there is none. */
export function imageUrl(image?: string | null) {
  return image ? imageAddress(image, BASE_URL, process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME) : undefined;
}

/** Addresses of the pictures to show for this variant, main one first. Empty when none were uploaded. */
export function imageUrls(product: Product): string[] {
  return productImages(product).map((image) => imageUrl(image)!);
}
