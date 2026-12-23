import { notFound } from "next/navigation";
import CategoryForm from "@/components/CategoryForm";
import { updateCategory } from "@/lib/actions";
import { ApiError } from "@/lib/axios";
import { getCategory, imageUrl } from "@/lib/services/categories";
import { fmt } from "@/i18n/config";
import { getI18n } from "@/i18n/server";

export default async function EditCategoryPage({ params }: PageProps<"/categories/[id]/edit">) {
  const { id } = await params;
  const { m } = await getI18n();
  let category;
  try {
    category = await getCategory(id);
  } catch (err) {
    if (err instanceof ApiError && err.statusCode === 404) notFound();
    throw err;
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">{fmt(m.categories.editTitle, { name: category.name })}</h1>
      <CategoryForm
        action={updateCategory.bind(null, id)}
        values={category}
        imageSrc={imageUrl(category.image)}
        submitLabel={m.common.saveChanges}
        cancelHref="/categories"
      />
    </div>
  );
}
