import { getAuthenticatedUser } from "@/lib/auth";
import { getServiceTitanCustomerById } from "@/lib/dashboard/customer-sync";
import {
  getAllEstimates,
  getAllJobs,
  getAllServiceTitanCustomers,
  getEstimateById,
} from "@/lib/integrations/servicetitan";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Customer ID shown on the ServiceTitan Shopify customer profile screenshot.
const SHOPIFY_CUSTOMER_ID = "148316600";
const EBAY_CUSTOMER_NAME = "E-commerce / eBay";
// Job shown in the client's estimate screenshot; inspect the full estimate record
// linked to it because the estimates list may omit Additional Information.
const SAMPLE_ESTIMATE_JOB_ID = "155331118";
const PAGE_SIZE = 500;
const MAX_PAGES = 1000;

function normalizeCustomerName(value) {
  return String(value || "")
    .trim()
    .toLocaleLowerCase()
    .replace(/\s*\/\s*/g, "/")
    .replace(/\s+/g, " ");
}

function summarizeJob(job) {
  return {
    id: job.id,
    jobNumber: job.jobNumber ?? null,
    customerId: job.customerId ?? null,
    locationId: job.locationId ?? null,
    jobStatus: job.jobStatus ?? null,
    createdOn: job.createdOn ?? null,
    completedOn: job.completedOn ?? null,
    total: job.total ?? null,
  };
}

function collectExactTextMatches(value, expected, path = "", matches = []) {
  if (typeof value === "string") {
    if (normalizeCustomerName(value) === normalizeCustomerName(expected)) {
      matches.push(path || "value");
    }
    return matches;
  }

  if (Array.isArray(value)) {
    value.forEach((item, index) =>
      collectExactTextMatches(item, expected, `${path}[${index}]`, matches),
    );
    return matches;
  }

  if (value && typeof value === "object") {
    Object.entries(value).forEach(([key, nestedValue]) =>
      collectExactTextMatches(
        nestedValue,
        expected,
        path ? `${path}.${key}` : key,
        matches,
      ),
    );
  }

  return matches;
}

function summarizeEstimate(estimate, matchingFields) {
  return {
    id: estimate.id,
    name: estimate.name ?? null,
    jobId: estimate.jobId ?? null,
    projectId: estimate.projectId ?? null,
    customerId: estimate.customerId ?? null,
    jobNumber: estimate.jobNumber ?? null,
    status: estimate.status?.name || estimate.status || null,
    createdOn: estimate.createdOn ?? null,
    soldOn: estimate.soldOn ?? null,
    proposalTagName: estimate.proposalTagName ?? null,
    matchingFields,
  };
}

export async function GET() {
  const user = await getAuthenticatedUser();

  if (!user) {
    return Response.json(
      { success: false, message: "Unauthorized." },
      { status: 401, headers: { "Cache-Control": "private, no-store" } },
    );
  }

  if (user.role !== "ADMIN") {
    return Response.json(
      { success: false, message: "You do not have permission." },
      { status: 403, headers: { "Cache-Control": "private, no-store" } },
    );
  }

  try {
    const [customer, allJobs, allCustomers, allEstimates] = await Promise.all([
      getServiceTitanCustomerById(SHOPIFY_CUSTOMER_ID),
      getAllJobs({ pageSize: PAGE_SIZE, maxPages: MAX_PAGES }),
      getAllServiceTitanCustomers({ pageSize: 100, maxPages: 1000 }),
      getAllEstimates({ pageSize: PAGE_SIZE, maxPages: MAX_PAGES }),
    ]);
    const shopifyJobs = allJobs.filter(
      (job) => String(job.customerId) === SHOPIFY_CUSTOMER_ID,
    );
    const ebayCustomers = allCustomers.filter((candidate) =>
      [candidate.pocName, candidate.businessName].some(
        (name) =>
          normalizeCustomerName(name) ===
          normalizeCustomerName(EBAY_CUSTOMER_NAME),
      ),
    );
    const ebayCustomerIds = new Set(
      ebayCustomers.map((candidate) => String(candidate.id)),
    );
    const ebayJobs = allJobs.filter((job) =>
      ebayCustomerIds.has(String(job.customerId)),
    );
    const onlineEstimateMatches = allEstimates
      .map((estimate) => ({
        estimate,
        matchingFields: collectExactTextMatches(estimate, "Online"),
      }))
      .filter(({ matchingFields }) => matchingFields.length > 0);
    const sampleJobEstimates = allEstimates
      .filter((estimate) => String(estimate.jobId) === SAMPLE_ESTIMATE_JOB_ID)
      .slice(0, 10);
    const sampleEstimateDetails = await Promise.all(
      sampleJobEstimates.map(async (estimate) => {
        const detail = await getEstimateById(estimate.id);
        return {
          estimateId: estimate.id,
          listOnlineFields: collectExactTextMatches(estimate, "Online"),
          detailOnlineFields: collectExactTextMatches(detail, "Online"),
          detail,
        };
      }),
    );
    const onlineEstimateJobIds = new Set(
      onlineEstimateMatches
        .map(({ estimate }) => estimate.jobId)
        .filter((jobId) => jobId !== undefined && jobId !== null)
        .map(String),
    );
    const jobsLinkedToOnlineEstimates = allJobs.filter((job) =>
      onlineEstimateJobIds.has(String(job.id)),
    );

    return Response.json(
      {
        success: true,
        customer: customer
          ? {
              id: customer.id,
              name: customer.name ?? null,
              businessName: customer.businessName ?? null,
              type: customer.type ?? null,
              active: customer.active ?? null,
            }
          : null,
        searchedCustomerId: SHOPIFY_CUSTOMER_ID,
        scannedJobs: allJobs.length,
        matchedJobs: shopifyJobs.length,
        jobs: shopifyJobs.map(summarizeJob),
        ebayCustomerLookup: {
          searchName: EBAY_CUSTOMER_NAME,
          customers: ebayCustomers.map((candidate) => ({
            id: candidate.id,
            name: candidate.pocName ?? null,
            businessName: candidate.businessName ?? null,
            type: candidate.type ?? null,
            active: candidate.active ?? null,
          })),
          matchedCustomers: ebayCustomers.length,
          matchedJobs: ebayJobs.length,
          jobs: ebayJobs.map(summarizeJob),
        },
        onlineEstimateAdditionalInformationLookup: {
          searchTag: "Online",
          scannedEstimates: allEstimates.length,
          matchedEstimates: onlineEstimateMatches.length,
          matchedEstimatesInAdditionalInformation: onlineEstimateMatches.filter(
            ({ matchingFields }) =>
              matchingFields.some((path) =>
                /additional.?information|additional.?info|\.tag\b/i.test(path),
              ),
          ).length,
          linkedJobs: jobsLinkedToOnlineEstimates.length,
          estimates: onlineEstimateMatches.map(({ estimate, matchingFields }) =>
            summarizeEstimate(estimate, matchingFields),
          ),
          jobs: jobsLinkedToOnlineEstimates.map(summarizeJob),
        },
        sampleEstimateDetailLookup: {
          sourceJobId: SAMPLE_ESTIMATE_JOB_ID,
          linkedEstimatesFound: sampleJobEstimates.length,
          details: sampleEstimateDetails,
        },
      },
      { headers: { "Cache-Control": "private, no-store" } },
    );
  } catch (error) {
    console.error("ServiceTitan Shopify customer jobs test API error:", error);

    return Response.json(
      {
        success: false,
        message:
          error instanceof Error
            ? error.message
            : "Unable to fetch jobs for the Shopify customer.",
      },
      { status: 502, headers: { "Cache-Control": "private, no-store" } },
    );
  }
}
