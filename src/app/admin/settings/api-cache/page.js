import Breadcrumbs from "@/components/ui/breadcrumbs";
import SettingsContent from "@/components/settings/settings-content";

export const metadata = { title: "API Cache | Sales Tracker" };

export default function AdminApiCachePage() {
  return (
    <div className="w-full space-y-5">
      <Breadcrumbs
        items={[
          { label: "Sales Tracker", href: "/admin" },
          { label: "Settings", href: "/admin/settings" },
        ]}
        currentPage="API Cache"
      />
      <SettingsContent role="ADMIN" cacheOnly />
    </div>
  );
}
