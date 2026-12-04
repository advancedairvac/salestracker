import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";

import { getAuthenticatedUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getOpportunityDetails } from "@/lib/opportunities/opportunity-details-query";

import Breadcrumbs from "@/components/ui/breadcrumbs";
import OpportunityDetails from "@/components/dashboard/opportunity-details";
import PageTagline from "@/components/ui/page-tagline";
import OpportunityDetailsSkeleton from "@/components/ui/skeleton/opportunity-details-skeleton";

export const metadata = {
  title: "Opportunity Details | Sales Tracker",
};

async function OpportunityDetailsSection({ id }) {
  const opportunity = await getOpportunityDetails({ id });

  if (!opportunity) {
    notFound();
  }

  const schedule = opportunity.followUpSchedule?.isActive
    ? opportunity.followUpSchedule
    : null;

  return (
    <OpportunityDetails
      opportunity={JSON.parse(JSON.stringify(opportunity))}
      schedule={schedule ? JSON.parse(JSON.stringify(schedule)) : null}
    />
  );
}

export default async function OpportunityDetailsPage({ params }) {
  const user = await getAuthenticatedUser();

  if (!user) {
    redirect("/login");
  }

  if (user.role !== "ADMIN") {
    redirect("/login");
  }

  const { id } = await params;
  const opportunityOwner = await prisma.opportunity.findUnique({
    where: { id },
    select: {
      assignedToId: true,
      assignedTo: { select: { name: true } },
    },
  });

  if (!opportunityOwner) {
    notFound();
  }

  const isOwnOpportunity = opportunityOwner.assignedToId === user.id;
  const opportunityListLabel = isOwnOpportunity
    ? "My Opportunities"
    : `${opportunityOwner.assignedTo?.name || "Unassigned"} Opportunity`;

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Breadcrumb */}
      <Breadcrumbs
        items={[
          { label: "Sales Tracker", href: "/admin" },
          {
            label: opportunityListLabel,
            href: isOwnOpportunity
              ? "/admin/opportunities"
              : "/admin/settings/opportunity-management",
          },
        ]}
        currentPage="Opportunity Details"
      />

      {/* Opportunity Details */}
      <Suspense fallback={<OpportunityDetailsSkeleton />}>
        <OpportunityDetailsSection id={id} />
      </Suspense>

      {/* Page Tagline */}
      <PageTagline>
        At the working man’s house hunger looks in, but dares not enter.
      </PageTagline>
    </div>
  );
}
