
import { redirect } from "next/navigation";
import { Suspense } from "react";

import { prisma } from "@/lib/prisma";
import { getAuthenticatedUser } from "@/lib/auth";

import Breadcrumbs from "@/components/ui/breadcrumbs";
import MyOpportunitiesList from "@/components/dashboard/my-opportunities-list";
import PageTagline from "@/components/ui/page-tagline";
import MyOpportunitiesSkeleton from "@/components/ui/skeleton/my-opportunities-skeleton";

export const metadata = {
  title: "My Opportunities | Sales Tracker",
};

// ============================================
// SALESPERSON OPPORTUNITIES
// ============================================

async function SalespersonOpportunitiesSection({ userId }) {
  const fetchedOpportunities = await prisma.opportunity.findMany({
    where: {
      assignedToId: userId,
    },
    include: {
      customer: {
        select: {
          businessName: true,
          pocName: true,
          email: true,
        },
      },
      assignedTo: {
        select: {
          id: true,
          name: true,
          role: true,
        },
      },
    },
    orderBy: {
      opportunityDate: "desc",
    },
  });

  const opportunities = fetchedOpportunities.map((item) => ({
    ...item,
    value: item.value === null ? null : Number(item.value),
  }));

  return <MyOpportunitiesList opportunities={opportunities} role="SALESPERSON" />;
}

export default async function OpportunitiesPage() {
  // ============================================
  // AUTHENTICATION & ROLE VALIDATION
  // ============================================

  const user = await getAuthenticatedUser();

  if (!user) {
    redirect("/login");
  }

  if (user.role === "ADMIN") {
    redirect("/admin/opportunities");
  }

  if (user.role !== "SALESPERSON") {
    redirect("/login");
  }

  // ============================================
  // RENDER PAGE
  // ============================================

  return (
    <div className="space-y-6">
      {/* BREADCRUMB */}

      <Breadcrumbs
        items={[
          {
            label: "Sales Tracker",
            href: "/salesperson",
          },
        ]}
        currentPage="My Opportunities"
      />

      <div>
        <h1 className="text-2xl font-extrabold uppercase tracking-tight text-black">
          My Opportunities
        </h1>
      </div>

      {/* OPPORTUNITY CARDS */}

      <Suspense fallback={<MyOpportunitiesSkeleton count={3} />}>
        <SalespersonOpportunitiesSection userId={user.id} />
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
