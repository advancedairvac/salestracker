import { prisma } from "@/lib/prisma";
import Tabs from "@/components/ui/tabs";
import OpportunityCard from "@/components/dashboard/opportunity-card";
import MyOpportunitiesList from "@/components/dashboard/my-opportunities-list";

export default async function AdminOpportunitiesList({ assignedToId = null }) {
  const fetchedOpportunities = await prisma.opportunity.findMany({
    where: assignedToId ? { assignedToId } : undefined,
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

  if (assignedToId) {
    return <MyOpportunitiesList opportunities={opportunities} role="ADMIN" />;
  }

  const openOpportunities = opportunities.filter((item) => item.status === "OPEN");
  const wonOpportunities = opportunities.filter((item) => item.status === "WON");
  const lostOpportunities = opportunities.filter((item) => item.status === "LOST");
  const reopenOpportunities = opportunities.filter(
    (item) => item.status === "SCHEDULED_TO_REOPEN",
  );

  const tabs = [
    { id: "OPEN", label: "Open", count: openOpportunities.length },
    { id: "WON", label: "Won", count: wonOpportunities.length },
    { id: "LOST", label: "Lost", count: lostOpportunities.length },
    { id: "REOPEN", label: "Reopen", count: reopenOpportunities.length },
    { id: "ALL", label: "All", count: opportunities.length },
  ];

  function renderOpportunities(items) {
    if (!items.length) {
      return (
        <div className="border border-[#d5d5d5] bg-white px-4 py-10 text-center">
          <p className="text-sm font-medium text-[#555]">No opportunities found.</p>
          <p className="mt-1 text-xs text-[#888]">
            There are no opportunities in this category yet.
          </p>
        </div>
      );
    }

    return (
      <div className="grid grid-cols-1 gap-3 lg:grid-cols-2 2xl:grid-cols-3">
        {items.map((opportunity) => (
          <OpportunityCard key={opportunity.id} opportunity={opportunity} role="ADMIN" />
        ))}
      </div>
    );
  }

  return (
    <Tabs
      tabs={tabs}
      defaultTab="OPEN"
      countLabel="Opportunities"
      panels={{
        OPEN: renderOpportunities(openOpportunities),
        WON: renderOpportunities(wonOpportunities),
        LOST: renderOpportunities(lostOpportunities),
        REOPEN: renderOpportunities(reopenOpportunities),
        ALL: renderOpportunities(opportunities),
      }}
    />
  );
}
