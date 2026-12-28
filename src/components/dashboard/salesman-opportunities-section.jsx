import { prisma } from "@/lib/prisma";
import { getOpportunityCustomer } from "@/lib/opportunities/opportunity-customer";
import { getCustomerDisplayName } from "@/lib/format/customer-name";
import SalesmanOpportunitiesTable from "@/components/dashboard/salesman-opportunities-table";

export default async function SalesmanOpportunitiesSection({ salesmanId }) {
  const records = await prisma.opportunity.findMany({
    where: { assignedToId: salesmanId },
    select: {
      id: true,
      opportunityDate: true,
      jobType: true,
      status: true,
      source: true,
      value: true,
      customer: { select: { businessName: true, pocName: true } },
      customerSnapshot: true,
    },
    orderBy: [{ opportunityDate: "desc" }, { id: "desc" }],
  });

  const opportunities = records.map((record) => ({
    id: record.id,
    date: record.opportunityDate.toISOString(),
    customerName: getCustomerDisplayName(getOpportunityCustomer(record)),
    jobType: record.jobType,
    status: record.status,
    source: record.source,
    value: record.value == null ? null : Number(record.value),
  }));

  return <SalesmanOpportunitiesTable opportunities={opportunities} />;
}
