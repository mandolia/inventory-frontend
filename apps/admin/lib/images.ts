import { imageAddress } from "@shopease/shared";

/** Address of an uploaded image (as returned by the API). `base` is where the browser reaches the API. */
export function imageSrc(image: string, base: string) {
  return imageAddress(image, base, process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME);
}
