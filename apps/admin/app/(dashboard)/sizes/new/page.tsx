import SizeForm from "@/components/SizeForm";
import { getI18n } from "@/i18n/server";
import { createSize } from "@/lib/actions";

export default async function NewSizePage() {
  const { m } = await getI18n();
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">{m.sizes.addTitle}</h1>
      <SizeForm action={createSize} submitLabel={m.sizes.create} />
    </div>
  );
}
