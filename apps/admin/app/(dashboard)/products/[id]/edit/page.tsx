import { notFound } from "next/navigation";
import ProductForm from "@/components/ProductForm";
import { ApiError } from "@/lib/axios";
import { getCategoryOptions, imageBase } from "@/lib/services/categories";
import { getAllColors } from "@/lib/services/colors";
import { getAllSizes } from "@/lib/services/sizes";
import { getProduct, getVariants } from "@/lib/services/products";
import { updateProduct } from "@/lib/actions";
import { fmt } from "@/i18n/config";
import { getI18n } from "@/i18n/server";

export default async function EditProductPage({ params }: PageProps<"/products/[id]/edit">) {
  const { id } = await params;
  const [options, colors, sizes, { m }] = await Promise.all([getCategoryOptions(), getAllColors(), getAllSizes(), getI18n()]);
  let product;
  let variants;
  try {
    product = await getProduct(id);
    variants = await getVariants(product);
  } catch (err) {
    if (err instanceof ApiError && err.statusCode === 404) notFound();
    throw err;
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">{fmt(m.products.editTitle, { name: product.name })}</h1>
      <ProductForm key={variants.map((v) => v.updatedAt).join()} action={updateProduct.bind(null, id)} variants={variants} {...options} colors={colors} sizes={sizes} imageBase={imageBase()} submitLabel={m.common.saveChanges} />
    </div>
  );
}
