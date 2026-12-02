import { redirect } from "next/navigation";
import { Suspense } from "react";

import { getAuthenticatedUser } from "@/lib/auth";
import Breadcrumbs from "@/components/ui/breadcrumbs";
import PageTagline from "@/components/ui/page-tagline";
import AdminOpportunitiesList from "@/components/dashboard/admin-opportunities-list";
import MyOpportunitiesSkeleton from "@/components/ui/skeleton/my-opportunities-skeleton";

export const metadata = {
  title: "My Opportunities | Sales Tracker",
};

export default async function OpportunitiesPage() {
  const user = await getAuthenticatedUser();

  if (!user) redirect("/login");
  if (user.role !== "ADMIN") redirect("/login");

  return (
    <div className="space-y-6">
      <Breadcrumbs
        items={[{ label: "Sales Tracker", href: "/admin" }]}
        currentPage="My Opportunities"
      />

      <h1 className="text-2xl font-extrabold uppercase tracking-tight text-black">
        My Opportunities
      </h1>

      <Suspense fallback={<MyOpportunitiesSkeleton count={3} />}>
        <AdminOpportunitiesList assignedToId={user.id} />
      </Suspense>

      <PageTagline>
        There’s many witty men
        <br />
        whose brains can’t fill
        <br />
        their bellies.
      </PageTagline>
    </div>
  );
}
