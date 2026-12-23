import BillIndicator from "@/components/BillIndicator";
import Sidebar from "@/components/Sidebar";
import { imageUrl } from "@/lib/services/categories";
import { getSettings } from "@/lib/services/settings";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  // Brand in the sidebar; falls back to the default if the API is unreachable (pages show their own error).
  const settings = await getSettings().catch(() => null);
  return (
    <div className="flex min-h-screen flex-col md:flex-row">
      <Sidebar storeName={settings?.storeName} logoSrc={imageUrl(settings?.logo)} />
      <main className="flex-1 p-4 sm:p-8 print:p-0">{children}</main>
      <BillIndicator />
    </div>
  );
}
