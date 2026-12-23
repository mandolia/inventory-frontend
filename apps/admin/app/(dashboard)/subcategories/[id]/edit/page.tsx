import { notFound } from "next/navigation";
import CategoryForm from "@/components/CategoryForm";
import { updateSubCategory } from "@/lib/actions";
import { ApiError } from "@/lib/axios";
import { getAllCategories, imageUrl } from "@/lib/services/categories";
import { getSubCategory } from "@/lib/services/subcategories";
import { fmt } from "@/i18n/config";
import { getI18n } from "@/i18n/server";

export default async function EditSubCategoryPage({ params }: PageProps<"/subcategories/[id]/edit">) {
  const { id } = await params;
  const { m } = await getI18n();
  let subCategory;
  try {
    subCategory = await getSubCategory(id);
  } catch (err) {
    if (err instanceof ApiError && err.statusCode === 404) notFound();
    throw err;
  }
  const parents = (await getAllCategories()).map((c) => ({ id: c.id, name: c.name }));

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">{fmt(m.categories.sub.editTitle, { name: subCategory.name })}</h1>
      <CategoryForm
        action={updateSubCategory.bind(null, id)}
        parents={parents}
        values={{ ...subCategory, category: subCategory.category?.id }}
        imageSrc={imageUrl(subCategory.image)}
        submitLabel={m.common.saveChanges}
        cancelHref="/subcategories"
      />
    </div>
  );
}
