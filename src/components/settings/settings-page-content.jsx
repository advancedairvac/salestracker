import Breadcrumbs from "@/components/ui/breadcrumbs";
import PageTagline from "@/components/ui/page-tagline";
import AdminSettingsCta from "@/components/settings/admin-settings-cta";

const ADMIN_GROUPS = [
  {
    items: [
      { title: "Opportunity Management", subtitle: "View and manage opportunities across the team.", href: "/admin/settings/opportunity-management" },
      { title: "Salesman", subtitle: "Manage team members and their access.", href: "/admin/salesmen" },
      { title: "Sales", subtitle: "Assign job sources and salespeople.", href: "/admin/settings/sales-configuration" },
      { title: "Estimate", subtitle: "Assign sources and salespeople to estimates.", href: "/admin/settings/estimate-configuration" },
      { title: "Email Template", subtitle: "Manage follow-up email content.", href: "/admin/settings/email-templates" },
    ],
  },
  {
    items: [
      { title: "Scheduled Report", subtitle: "Set up recurring report delivery.", href: "/admin/settings/scheduled-report" },
      { title: "Backup and Restore", subtitle: "Manage database backup and recovery.", href: "/admin/settings/backup-restore" },
      { title: "API Cache", subtitle: "View and refresh cached application data.", href: "/admin/settings/api-cache" },
      { title: "Commission Rule", subtitle: "Review commission rates and payout rules.", href: "/admin/settings/commission-rule" },
      { title: "Documentation", subtitle: "Find guides for using the sales tracker.", href: "/admin/settings/documentation" },
    ],
  },
];

const SALESPERSON_GROUPS = [
  {
    items: [
      { title: "Opportunity", subtitle: "View and manage your own opportunities.", href: "/salesperson/opportunities" },
      { title: "Commission Rule", subtitle: "Review your commission rates and goals.", href: "/salesperson/settings/commission-rule" },
      { title: "API Cache", subtitle: "View and refresh cached application data.", href: "/salesperson/settings/api-cache" },
      { title: "Documentation", subtitle: "Find guides for using the sales tracker.", href: "/salesperson/settings/documentation" },
    ],
  },
];

export default function SettingsPageContent({ role = "ADMIN" }) {
  const isAdmin = role === "ADMIN";
  const groups = isAdmin ? ADMIN_GROUPS : SALESPERSON_GROUPS;
  const items = groups.flatMap((group) => group.items);
  const homeHref = isAdmin ? "/admin" : "/salesperson";

  return (
    <div className="flex min-h-full w-full flex-col space-y-5">
      <Breadcrumbs
        items={[{ label: "Sales Tracker", href: homeHref }]}
        currentPage="Settings"
      />

      <section className="grid w-full grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {items.map((item) => (
          <AdminSettingsCta key={item.href} title={item.title} subtitle={item.subtitle} href={item.href} />
        ))}
      </section>

      <div className="mt-auto pt-12">
        <PageTagline>Iron sharpens iron, as one man sharpens another.</PageTagline>
      </div>
    </div>
  );
}
