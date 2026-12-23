import Link from "next/link";
import CategoryForm from "@/components/CategoryForm";
import { createSubCategory } from "@/lib/actions";
import { getAllCategories } from "@/lib/services/categories";
import { getI18n } from "@/i18n/server";

export default async function NewSubCategoryPage({ searchParams }: PageProps<"/subcategories/new">) {
  const { category } = await searchParams;
  const { m } = await getI18n();
  const t = m.categories.sub;
  const parents = (await getAllCategories()).map((c) => ({ id: c.id, name: c.name }));

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">{t.addTitle}</h1>
      {parents.length === 0 ? (
        <p className="rounded-xl bg-white p-6 text-sm text-gray-600 shadow-sm ring-1 ring-gray-200">
          {t.needCategory}{" "}
          <Link href="/categories/new" className="font-medium text-indigo-600 hover:underline">{t.addCategory}</Link>
        </p>
      ) : (
        <CategoryForm
          action={createSubCategory}
          parents={parents}
          values={{ category: typeof category === "string" ? category : undefined }}
          submitLabel={t.create}
          cancelHref="/subcategories"
        />
      )}
    </div>
  );
}
