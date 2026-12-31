import { notFound, redirect } from "next/navigation";

import { prisma } from "@/lib/prisma";
import { getAuthenticatedUser } from "@/lib/auth";
import { getOpportunityCustomer } from "@/lib/opportunities/opportunity-customer";

import { updateOpportunity } from "../actions";

import NewEditOpportunity from "@/components/dashboard/newEdit-opportunity";
import Breadcrumbs from "@/components/ui/breadcrumbs";
import PageTagline from "@/components/ui/page-tagline";

export const metadata = {
  title: "Edit Opportunity",
};

/* -------------------------------------------------------
   DATE HELPER
------------------------------------------------------- */

function formatDateForInput(date) {
  if (!date) return "";

  const value = new Date(date);

  const year = value.getFullYear();
  const month = String(value.getMonth() + 1).padStart(2, "0");
  const day = String(value.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

/* -------------------------------------------------------
   ADMIN EDIT OPPORTUNITY PAGE
------------------------------------------------------- */

export default async function EditOpportunityPage({ params }) {
  const user = await getAuthenticatedUser();

  // Authentication
  if (!user) {
    redirect("/login");
  }

  // Admin access only
  if (user.role !== "ADMIN") {
    redirect("/login");
  }

  const { id } = await params;

  // Get opportunity with customer information
  const opportunity = await prisma.opportunity.findUnique({
    where: {
      id,
    },
    include: {
      customer: true,
      followUpSchedule: {
        select: { mode: true, notificationTime: true },
      },
      followUps: {
        where: {
          scheduleType: "MANUAL",
          status: "PENDING",
          dueAt: { not: null },
        },
        orderBy: { createdAt: "desc" },
        take: 1,
        select: { dueAt: true },
      },
    },
  });

  if (!opportunity) {
    notFound();
  }

  // Only OPEN opportunities can be edited
  if (opportunity.status !== "OPEN") {
    redirect(`/admin/opportunities/${opportunity.id}`);
  }

  // Get active Admins and Salespersons for assignment.
  // Keep the current assignee available even if inactive.
  const users = await prisma.user.findMany({
    where: {
      OR: [
        {
          role: {
            in: ["ADMIN", "SALESPERSON"],
          },
          status: "ACTIVE",
        },
        {
          id: opportunity.assignedToId,
        },
      ],
    },
    select: {
      id: true,
      name: true,
      role: true,
      status: true,
    },
    orderBy: {
      name: "asc",
    },
  });

  // Prepare initial form values
  const customer = getOpportunityCustomer(opportunity);
  const initialValues = {
    source: opportunity.source,
    opportunityDate: formatDateForInput(opportunity.opportunityDate),

    stCustomerId:
      opportunity.customerSource === "SERVICETITAN"
        ? opportunity.customerId
        : customer?.stCustomerId || "",

    businessName: customer?.businessName || "",
    pocName: customer?.pocName || "",

    jobType: opportunity.jobType || "",

    email: customer?.email || "",
    textMessage: opportunity.textMessage || "",
    phone: customer?.phone || "",
    location: customer?.location || "",

    value: Number(opportunity.value || 0),
    note: opportunity.notes || "",
    noteToSelf: opportunity.noteToSelf || "",
    followUpDate: formatDateForInput(opportunity.followUps[0]?.dueAt),
    followUpTime: opportunity.followUpSchedule?.notificationTime || '07:30',
    followUpMode: opportunity.followUpSchedule?.mode || "STANDARD",

    // Keep current assignee selected
    assignedToId: opportunity.assignedToId || user.id,
  };

  const today = formatDateForInput(new Date());

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* BREADCRUMB */}

      <Breadcrumbs
        items={[
          {
            label: "Sales Tracker",
            href: "/admin",
          },
        ]}
        currentPage="Edit Opportunity"
      />

      {/* PAGE TITLE */}

      <div>
        <h1 className="text-xl font-semibold text-black">Edit Opportunity</h1>

        <p className="mt-1 text-sm text-neutral-500">
          Update the opportunity and customer information.
        </p>
      </div>

      {/* SHARED EDIT FORM */}

      <NewEditOpportunity
        user={user}
        users={users}
        today={today}
        mode="edit"
        opportunityId={opportunity.id}
        initialValues={initialValues}
        updateAction={updateOpportunity}
      />

      {/* PAGE TAGLINE */}

      <PageTagline>
        Failing to plan, is planning to fail.
      </PageTagline>
    </div>
  );
}
