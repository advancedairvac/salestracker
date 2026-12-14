import { prisma } from "@/lib/prisma";
import { getDashboardEstimatesForRange } from "@/lib/dashboard/servicetitan-estimates";
import { getServiceTitanCustomersByIds, getCustomerName } from "@/lib/dashboard/customer-sync";

const PAGE_SIZES = [9, 18, 27, 36];
const TABS = ["source-assigned", "salesman-assigned", "unassigned", "all"];

function asPositiveInteger(value, fallback) {
  const parsed = Number(Array.isArray(value) ? value[0] : value);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : fallback;
}

function getRecentRange() {
  const endExclusive = new Date();
  endExclusive.setUTCHours(0, 0, 0, 0);
  endExclusive.setUTCDate(endExclusive.getUTCDate() + 1);
  const start = new Date(endExclusive);
  start.setUTCDate(start.getUTCDate() - 90);
  return { start, endExclusive };
}

function timestamp(value) {
  const parsed = value ? new Date(value).getTime() : 0;
  return Number.isFinite(parsed) ? parsed : 0;
}

function estimateValue(estimate) {
  const total = Number(estimate.total);
  if (Number.isFinite(total)) return total;
  const subtotal = Number(estimate.subtotal ?? 0);
  const tax = Number(estimate.tax ?? 0);
  if (Number.isFinite(subtotal) && Number.isFinite(tax)) return subtotal + tax;
  const amount = Number(estimate.amount ?? 0);
  return Number.isFinite(amount) ? amount : 0;
}

export async function getEstimateConfigurationData(searchParams = {}) {
  const requestedPage = asPositiveInteger(searchParams.page, 1);
  const requestedPageSize = asPositiveInteger(searchParams.pageSize, 9);
  const pageSize = PAGE_SIZES.includes(requestedPageSize) ? requestedPageSize : 9;
  const requestedTab = Array.isArray(searchParams.tab) ? searchParams.tab[0] : searchParams.tab;
  const activeTab = TABS.includes(requestedTab) ? requestedTab : "all";
  const { start, endExclusive } = getRecentRange();

  const [serviceTitanEstimates, salesmen, savedAssignments] = await Promise.all([
    getDashboardEstimatesForRange({ start, endExclusive }),
    prisma.user.findMany({
      where: { role: { in: ["ADMIN", "SALESPERSON"] }, status: "ACTIVE" },
      select: { id: true, name: true },
      orderBy: { name: "asc" },
    }),
    prisma.estimateAssignment.findMany({
      select: {
        serviceTitanEstimateId: true,
        source: true,
        salesmanId: true,
        commissionEstimate: true,
        salesman: { select: { id: true, name: true } },
      },
    }),
  ]);

  const assignmentMap = new Map(
    savedAssignments.map((assignment) => [String(assignment.serviceTitanEstimateId), assignment]),
  );
  const sortedEstimates = [...serviceTitanEstimates].sort(
    (a, b) => timestamp(b.createdOn || b.modifiedOn) - timestamp(a.createdOn || a.modifiedOn),
  );

  const tabCounts = {
    "source-assigned": 0,
    "salesman-assigned": 0,
    unassigned: 0,
    all: sortedEstimates.length,
  };
  for (const estimate of sortedEstimates) {
    const assignment = assignmentMap.get(String(estimate.id));
    if (assignment?.source) tabCounts["source-assigned"] += 1;
    if (assignment?.salesmanId) tabCounts["salesman-assigned"] += 1;
    if (!assignment?.salesmanId) tabCounts.unassigned += 1;
  }

  const filtered = sortedEstimates.filter((estimate) => {
    const assignment = assignmentMap.get(String(estimate.id));
    if (activeTab === "source-assigned") return Boolean(assignment?.source);
    if (activeTab === "salesman-assigned") return Boolean(assignment?.salesmanId);
    if (activeTab === "unassigned") return !assignment?.salesmanId;
    return true;
  });

  const totalItems = filtered.length;
  const totalPages = Math.ceil(totalItems / pageSize);
  const currentPage = totalPages ? Math.min(requestedPage, totalPages) : 1;
  const pageItems = filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize);
  const customerIds = [...new Set(pageItems.map((estimate) => estimate.customerId).filter((id) => id != null).map(String))];
  const customerMap = customerIds.length ? await getServiceTitanCustomersByIds(customerIds) : {};

  const estimates = pageItems.map((estimate) => {
    const id = String(estimate.id);
    const assignment = assignmentMap.get(id);
    const customer = customerMap[String(estimate.customerId)] || null;
    const customerName = getCustomerName(customer);
    return {
      id,
      serviceTitanEstimateId: String(estimate.number || estimate.estimateNumber || estimate.id),
      customerName: customerName !== "—" ? customerName : estimate.customerName || "—",
      value: estimateValue(estimate),
      status: estimate.status?.name || estimate.status || "",
      createdOn: estimate.createdOn || null,
      modifiedOn: estimate.modifiedOn || null,
      source: assignment?.source || null,
      salesmanId: assignment?.salesmanId || null,
      salesmanName: assignment?.salesman?.name || null,
      commissionEstimate: Number(assignment?.commissionEstimate || 0),
    };
  });

  return {
    estimates,
    salesmen,
    activeTab,
    tabCounts,
    pagination: { currentPage, pageSize, totalItems, totalPages },
    recentDays: 90,
  };
}
