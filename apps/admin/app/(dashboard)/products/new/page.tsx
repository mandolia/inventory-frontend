import ProductForm from "@/components/ProductForm";
import { createProduct } from "@/lib/actions";
import { getI18n } from "@/i18n/server";
import { getCategoryOptions, imageBase } from "@/lib/services/categories";
import { getAllColors } from "@/lib/services/colors";
import { getAllSizes } from "@/lib/services/sizes";

export default async function NewProductPage() {
  const [options, colors, sizes, { m }] = await Promise.all([getCategoryOptions(), getAllColors(), getAllSizes(), getI18n()]);
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">{m.products.addTitle}</h1>
      <ProductForm action={createProduct} {...options} colors={colors} sizes={sizes} imageBase={imageBase()} submitLabel={m.products.create} />
    </div>
  );
}
