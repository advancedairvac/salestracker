import { getAuthenticatedUser } from "@/lib/auth";
import { getEstimateById } from "@/lib/integrations/servicetitan";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Estimate ID shown in the demo account's saved TAGS dropdown screenshot.
const DEFAULT_ESTIMATE_ID = "53251";

function collectExactTextMatches(value, expected, path = "", matches = []) {
  if (typeof value === "string") {
    if (value.trim().toLowerCase() === expected.toLowerCase()) {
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
    Object.entries(value).forEach(([key, nested]) =>
      collectExactTextMatches(
        nested,
        expected,
        path ? `${path}.${key}` : key,
        matches,
      ),
    );
  }

  return matches;
}

function collectRelevantFields(record) {
  if (!record || typeof record !== "object") return {};

  const keys = [
    "customFields",
    "additionalInformation",
    "additionalInfo",
    "tags",
    "tagTypeIds",
    "proposalTagName",
    "externalData",
  ];

  return Object.fromEntries(
    keys.filter((key) => key in record).map((key) => [key, record[key]]),
  );
}

function describeError(error) {
  const message = error instanceof Error ? error.message : String(error);
  const status = message.match(/\((\d{3})\)/)?.[1];

  return { success: false, status: status ? Number(status) : null, message };
}

export async function GET(request) {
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

  const estimateId =
    new URL(request.url).searchParams.get("estimateId") || DEFAULT_ESTIMATE_ID;

  try {
    const estimate = await getEstimateById(estimateId);

    return Response.json(
      {
        success: true,
        purpose:
          "Read-only inspection of the Estimate record for Additional Information / TAGS visibility.",
        sourceEstimateId: String(estimateId),
        estimateEndpoint: {
          success: true,
          recordId: estimate.id ?? null,
          recordFields: Object.keys(estimate),
          onlinePaths: collectExactTextMatches(estimate, "Online"),
          relevantFields: collectRelevantFields(estimate),
        },
        scopeHints: {
          estimate: "Sales & Estimates → Estimates (Read)",
          note:
            "If this request succeeds but the saved TAGS value is absent, the read scope works; the Estimate API response may not expose that UI field.",
        },
      },
      { headers: { "Cache-Control": "private, no-store" } },
    );
  } catch (error) {
    console.error("ServiceTitan estimate custom-field test failed:", error);

    return Response.json(
      {
        success: false,
        sourceEstimateId: String(estimateId),
        estimateEndpoint: describeError(error),
        scopeHint: "Sales & Estimates → Estimates (Read)",
      },
      { status: 502, headers: { "Cache-Control": "private, no-store" } },
    );
  }
}
