import { redirect } from "next/navigation";
import { Suspense } from "react";

import { getAuthenticatedUser } from "@/lib/auth";
import Breadcrumbs from "@/components/ui/breadcrumbs";
import PageTagline from "@/components/ui/page-tagline";
import AdminOpportunitiesList from "@/components/dashboard/admin-opportunities-list";
import OpportunityCardSkeleton from "@/components/ui/skeleton/opportunity-card-skeleton";

export const metadata = {
  title: "Opportunity Management | Sales Tracker",
};

export default async function OpportunityManagementPage() {
  const user = await getAuthenticatedUser();

  if (!user) redirect("/login");
  if (user.role !== "ADMIN") redirect("/login");

  return (
    <div className="space-y-6">
      <Breadcrumbs
        items={[
          { label: "Sales Tracker", href: "/admin" },
          { label: "Settings", href: "/admin/settings" },
        ]}
        currentPage="Opportunity Management"
      />

      <div>
        <h1 className="text-2xl font-extrabold uppercase tracking-tight text-black">
          Opportunity Management
        </h1>
        <p className="mt-1 text-sm text-[#777]">
          View and manage opportunities across the team.
        </p>
      </div>

      <Suspense fallback={<OpportunityCardSkeleton count={6} />}>
        <AdminOpportunitiesList />
      </Suspense>

      <PageTagline>
        Iron sharpens iron, as one man sharpens another.
      </PageTagline>
    </div>
  );
}
