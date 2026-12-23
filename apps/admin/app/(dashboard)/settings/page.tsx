import SettingsForm from "@/components/SettingsForm";
import { getI18n } from "@/i18n/server";
import { imageUrl } from "@/lib/services/categories";
import { getSettings } from "@/lib/services/settings";

export default async function SettingsPage({ searchParams }: PageProps<"/settings">) {
  const { saved } = await searchParams;
  const { m } = await getI18n();
  const settings = await getSettings();
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">{m.settings.title}</h1>
        <p className="mt-1 text-sm text-gray-500">{m.settings.subtitle}</p>
      </div>
      {saved && <p className="rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-700">{m.settings.saved}</p>}
      {/* key: re-mount after saving so the form shows the stored values */}
      <SettingsForm key={settings.updatedAt} settings={settings} logoSrc={imageUrl(settings.logo)} />
    </div>
  );
}
