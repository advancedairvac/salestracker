import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";

import { getAuthenticatedUser } from "@/lib/auth";
import { getOpportunityDetails } from "@/lib/opportunities/opportunity-details-query";

import Breadcrumbs from "@/components/ui/breadcrumbs";
import OpportunityDetails from "@/components/dashboard/opportunity-details";
import PageTagline from "@/components/ui/page-tagline";
import OpportunityDetailsSkeleton from "@/components/ui/skeleton/opportunity-details-skeleton";

export const metadata = {
  title: "Opportunity Details | Sales Tracker",
};

async function SalespersonOpportunityDetailsSection({ userId, id }) {
  const opportunity = await getOpportunityDetails({
    id,
    assignedToId: userId,
  });

  if (!opportunity) {
    notFound();
  }

  const canManage = opportunity.assignedToId === userId;
  const schedule = opportunity.followUpSchedule?.isActive
    ? opportunity.followUpSchedule
    : null;

  return (
    <OpportunityDetails
      opportunity={JSON.parse(JSON.stringify(opportunity))}
      schedule={schedule ? JSON.parse(JSON.stringify(schedule)) : null}
      role="SALESPERSON"
      canManage={canManage}
    />
  );
}

export default async function SalespersonOpportunityDetailsPage({ params }) {
  // ============================================
  // AUTHENTICATION
  // ============================================

  const user = await getAuthenticatedUser();

  if (!user) {
    redirect("/login");
  }

  if (user.role !== "SALESPERSON") {
    redirect("/login");
  }

  // ============================================
  // GET OPPORTUNITY ID
  // ============================================

  const { id } = await params;

  // RENDER
  // ============================================

  return (
    <div className="space-y-4 sm:space-y-5">
      <Breadcrumbs
        items={[
          {
            label: "Sales Tracker",
            href: "/salesperson",
          },
          {
            label: "My Opportunities",
            href: "/salesperson/opportunities",
          },
        ]}
        currentPage="Opportunity Details"
      />

      <Suspense fallback={<OpportunityDetailsSkeleton />}>
        <SalespersonOpportunityDetailsSection userId={user.id} id={id} />
      </Suspense>

      <PageTagline>
        At the working man’s house hunger looks in, but dares not enter.
      </PageTagline>
    </div>
  );
}
