import ColorForm from "@/components/ColorForm";
import { getI18n } from "@/i18n/server";
import { createColor } from "@/lib/actions";
import { param } from "@/lib/listParams";
import { getCategoryOptions } from "@/lib/services/categories";
import { getColorTypes } from "@/lib/services/colors";

export default async function NewColorPage({ searchParams }: PageProps<"/colors/new">) {
  const [params, types, options, { m }] = await Promise.all([searchParams, getColorTypes(), getCategoryOptions(), getI18n()]);
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">{m.colors.addTitle}</h1>
      <ColorForm
        action={createColor}
        types={types.map((t) => t.type)}
        {...options}
        defaultType={param(params, "type")}
        defaultCategory={param(params, "category")}
        defaultSubCategory={param(params, "subCategory")}
        submitLabel={m.colors.create}
      />
    </div>
  );
}
