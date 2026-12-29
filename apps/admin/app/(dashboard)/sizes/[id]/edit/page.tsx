import { notFound } from "next/navigation";
import SizeForm from "@/components/SizeForm";
import { fmt } from "@/i18n/config";
import { getI18n } from "@/i18n/server";
import { updateSize } from "@/lib/actions";
import { ApiError } from "@/lib/axios";
import { getSize } from "@/lib/services/sizes";

export default async function EditSizePage({ params }: PageProps<"/sizes/[id]/edit">) {
  const { id } = await params;
  const { m } = await getI18n();
  let size;
  try {
    size = await getSize(id);
  } catch (err) {
    if (err instanceof ApiError && err.statusCode === 404) notFound();
    throw err;
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">{fmt(m.sizes.editTitle, { name: size.name })}</h1>
      <SizeForm action={updateSize.bind(null, id)} size={size} submitLabel={m.common.saveChanges} />
    </div>
  );
}
