import Breadcrumbs from "@/components/ui/breadcrumbs";
import PageTagline from "@/components/ui/page-tagline";

export default function SettingsComingSoon({ role = "ADMIN", title }) {
  const homeHref = role === "ADMIN" ? "/admin" : "/salesperson";

  return (
    <div className="flex min-h-full w-full flex-col space-y-5">
      <Breadcrumbs
        items={[
          { label: "Sales Tracker", href: homeHref },
          { label: "Settings", href: `${homeHref}/settings` },
        ]}
        currentPage={title}
      />
      <main className="flex-1 border-y border-[#e5e5e5] py-6">
        <h1 className="text-sm font-bold uppercase tracking-wide text-black">{title}</h1>
        <p className="mt-2 text-sm text-[#777]">Coming soon</p>
      </main>
      <PageTagline>Iron sharpens iron, as one man sharpens another.</PageTagline>
    </div>
  );
}
