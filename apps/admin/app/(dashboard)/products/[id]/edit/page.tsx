import { notFound } from "next/navigation";
import ProductForm from "@/components/ProductForm";
import { ApiError } from "@/lib/axios";
import { getCategoryOptions } from "@/lib/services/categories";
import { getAllColors } from "@/lib/services/colors";
import { getProduct } from "@/lib/services/products";
import { updateProduct } from "@/lib/actions";
import { fmt } from "@/i18n/config";
import { getI18n } from "@/i18n/server";

export default async function EditProductPage({ params }: PageProps<"/products/[id]/edit">) {
  const { id } = await params;
  const [options, colors, { m }] = await Promise.all([getCategoryOptions(), getAllColors(), getI18n()]);
  let product;
  try {
    product = await getProduct(id);
  } catch (err) {
    if (err instanceof ApiError && err.statusCode === 404) notFound();
    throw err;
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">{fmt(m.products.editTitle, { name: product.name })}</h1>
      <ProductForm action={updateProduct.bind(null, id)} product={product} {...options} colors={colors} submitLabel={m.common.saveChanges} />
    </div>
  );
}
