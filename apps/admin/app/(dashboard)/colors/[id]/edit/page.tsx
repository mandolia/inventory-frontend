import { notFound } from "next/navigation";
import ColorForm from "@/components/ColorForm";
import { fmt } from "@/i18n/config";
import { getI18n } from "@/i18n/server";
import { updateColor } from "@/lib/actions";
import { ApiError } from "@/lib/axios";
import { getCategoryOptions } from "@/lib/services/categories";
import { getColor, getColorTypes } from "@/lib/services/colors";

export default async function EditColorPage({ params }: PageProps<"/colors/[id]/edit">) {
  const { id } = await params;
  const [types, options, { m }] = await Promise.all([getColorTypes(), getCategoryOptions(), getI18n()]);
  let color;
  try {
    color = await getColor(id);
  } catch (err) {
    if (err instanceof ApiError && err.statusCode === 404) notFound();
    throw err;
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">{fmt(m.colors.editTitle, { name: color.title })}</h1>
      <ColorForm action={updateColor.bind(null, id)} color={color} types={types.map((t) => t.type)} {...options} submitLabel={m.common.saveChanges} />
    </div>
  );
}
