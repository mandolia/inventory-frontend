import { DEFAULT_EMOJI, type Product } from "@shopease/shared";

type Props = {
  product: Pick<Product, "emoji">;
  /** Absolute URL of the uploaded picture, if there is one. */
  src?: string;
  /** Size of the emoji, for products that use one as their picture. */
  emojiClassName: string;
  className?: string;
};

/** The product's picture. Without an upload: the emoji the shop chose for it, or else the default picture. */
export default function ProductImage({ product, src, emojiClassName, className = "" }: Props) {
  if (!src && product.emoji !== DEFAULT_EMOJI) return <span className={`${emojiClassName} ${className}`} aria-hidden>{product.emoji}</span>;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src ?? "/default-product.svg"} alt="" loading="lazy" className={`h-full w-full object-contain ${className}`} />
  );
}
