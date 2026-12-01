import Breadcrumbs from "@/components/ui/breadcrumbs";
import SettingsContent from "@/components/settings/settings-content";

export const metadata = { title: "API Cache | Sales Tracker" };

export default function SalespersonApiCachePage() {
  return (
    <div className="w-full space-y-5">
      <Breadcrumbs
        items={[
          { label: "Sales Tracker", href: "/salesperson" },
          { label: "Settings", href: "/salesperson/settings" },
        ]}
        currentPage="API Cache"
      />
      <SettingsContent role="SALESPERSON" cacheOnly />
    </div>
  );
}
