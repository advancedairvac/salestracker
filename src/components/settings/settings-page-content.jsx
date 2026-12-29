import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getAuthenticatedUser } from "@/lib/auth";

import Breadcrumbs from "@/components/ui/breadcrumbs";
import PageTagline from "@/components/ui/page-tagline";
import AdminSettingsCta from "@/components/settings/admin-settings-cta";
import ProfileForm from "@/components/profile/profile-form";
import FollowUpPreference from "@/components/settings/follow-up-preference";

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

export default async function SettingsPageContent({ role = "ADMIN" }) {
  const authenticatedUser = await getAuthenticatedUser();
  const homeHref = role === "ADMIN" ? "/admin" : "/salesperson";

  if (!authenticatedUser) redirect("/login");
  if (authenticatedUser.role !== role) redirect(homeHref);

  const databaseUser = await prisma.user.findUnique({
    where: { id: authenticatedUser.id },
    select: {
      id: true,
      name: true,
      username: true,
      email: true,
      title: true,
      role: true,
      status: true,
      monthlyGoal: true,
      quarterlyGoal: true,
      annualGoal: true,
      followUpNotificationTime: true,
      createdAt: true,
    },
  });

  if (!databaseUser || databaseUser.status !== "ACTIVE") redirect("/login");

  const profile = {
    id: databaseUser.id,
    name: databaseUser.name,
    username: databaseUser.username,
    email: databaseUser.email,
    title: databaseUser.title || "",
    role: databaseUser.role,
    status: databaseUser.status,
    monthlyGoal: databaseUser.monthlyGoal?.toString() || "0",
    quarterlyGoal: databaseUser.quarterlyGoal?.toString() || "0",
    annualGoal: databaseUser.annualGoal?.toString() || "0",
    createdAt: databaseUser.createdAt.toISOString(),
  };

  const isAdmin = role === "ADMIN";
  const groups = isAdmin ? ADMIN_GROUPS : SALESPERSON_GROUPS;
  const items = groups.flatMap((group) => group.items);

  return (
    <div className="flex min-h-full w-full flex-col space-y-5">
      <Breadcrumbs
        items={[{ label: "Sales Tracker", href: homeHref }]}
        currentPage="Settings"
      />

      <section className="space-y-4">
        <div className="space-y-1">
          <h1 className="text-2xl font-extrabold uppercase tracking-tight text-black sm:text-3xl">
            My Profile
          </h1>
          <p className="text-sm text-[#777]">
            View and manage your personal information and account details.
          </p>
        </div>

        <ProfileForm user={profile} />
      </section>

      <section className="space-y-3"><FollowUpPreference initialTime={databaseUser.followUpNotificationTime || "07:30"} /></section>

      <section className="space-y-3">
        <h2 className="text-lg font-bold uppercase text-black">Management Tools</h2>
        <div className="grid w-full grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {items.map((item) => (
            <AdminSettingsCta
              key={item.href}
              title={item.title}
              subtitle={item.subtitle}
              href={item.href}
            />
          ))}
        </div>
      </section>

      <div className="mt-auto pt-12">
        <PageTagline>Iron sharpens iron, as one man sharpens another.</PageTagline>
      </div>
    </div>
  );
}
