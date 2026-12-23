import ProductForm from "@/components/ProductForm";
import { createProduct } from "@/lib/actions";
import { getI18n } from "@/i18n/server";
import { getCategoryOptions } from "@/lib/services/categories";

export default async function NewProductPage() {
  const [options, { m }] = await Promise.all([getCategoryOptions(), getI18n()]);
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">{m.products.addTitle}</h1>
      <ProductForm action={createProduct} {...options} submitLabel={m.products.create} />
    </div>
  );
}
