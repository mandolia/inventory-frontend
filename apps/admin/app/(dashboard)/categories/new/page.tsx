import CategoryForm from "@/components/CategoryForm";
import { createCategory } from "@/lib/actions";
import { getI18n } from "@/i18n/server";

export default async function NewCategoryPage() {
  const { m } = await getI18n();
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">{m.categories.addTitle}</h1>
      <CategoryForm action={createCategory} submitLabel={m.categories.create} cancelHref="/categories" />
    </div>
  );
}
