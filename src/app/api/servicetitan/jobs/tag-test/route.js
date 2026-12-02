import { getAuthenticatedUser } from "@/lib/auth";
import {
  getAllJobs,
  getAllTagTypes,
} from "@/lib/integrations/servicetitan";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const DEFAULT_TAG_NAMES = ["Online", "Shopify", "Ebay"];
const PAGE_SIZE = 500;
const MAX_PAGES = 1000;

function normalizeTagName(value) {
  return String(value || "").trim().toLocaleLowerCase();
}

function summarizeJob(job, tagTypesById) {
  const tagTypeIds = Array.isArray(job.tagTypeIds) ? job.tagTypeIds : [];

  return {
    id: job.id,
    jobNumber: job.jobNumber ?? null,
    customerId: job.customerId ?? null,
    locationId: job.locationId ?? null,
    jobStatus: job.jobStatus ?? null,
    createdOn: job.createdOn ?? null,
    completedOn: job.completedOn ?? null,
    total: job.total ?? null,
    tagTypeIds,
    tags: tagTypeIds.map((id) => tagTypesById.get(String(id))?.name || null),
  };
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

  const searchParams = new URL(request.url).searchParams;
  const customTags = searchParams
    .get("tags")
    ?.split(",")
    .map((tag) => tag.trim())
    .filter(Boolean);
  const requestedTags = [...new Set(customTags?.length ? customTags : DEFAULT_TAG_NAMES)];

  try {
    const rawTagTypes = await getAllTagTypes({ pageSize: 100, maxPages: 100 });
    const tagTypes = rawTagTypes.map((tagType) => ({
      id: tagType.id,
      name: tagType.name,
      active: tagType.active ?? null,
    }));
    const tagTypesById = new Map(
      tagTypes.map((tagType) => [String(tagType.id), tagType]),
    );
    const tagTypeByName = new Map(
      tagTypes.map((tagType) => [normalizeTagName(tagType.name), tagType]),
    );
    const matchedTagTypes = requestedTags
      .map((name) => tagTypeByName.get(normalizeTagName(name)))
      .filter(Boolean);
    const missingTags = requestedTags.filter(
      (name) => !tagTypeByName.has(normalizeTagName(name)),
    );

    if (!matchedTagTypes.length) {
      return Response.json(
        {
          success: true,
          requestedTags,
          tagTypes,
          matchedTagTypes: [],
          missingTags,
          scannedJobs: 0,
          matchedJobs: 0,
          jobs: [],
        },
        { headers: { "Cache-Control": "private, no-store" } },
      );
    }

    const targetTagIds = new Set(matchedTagTypes.map(({ id }) => String(id)));
    const allJobs = await getAllJobs({
      pageSize: PAGE_SIZE,
      maxPages: MAX_PAGES,
    });
    const jobs = allJobs
      .filter((job) =>
        (Array.isArray(job.tagTypeIds) ? job.tagTypeIds : []).some((id) =>
          targetTagIds.has(String(id)),
        ),
      )
      .map((job) => summarizeJob(job, tagTypesById));

    return Response.json(
      {
        success: true,
        requestedTags,
        tagTypes,
        matchedTagTypes,
        missingTags,
        scannedJobs: allJobs.length,
        matchedJobs: jobs.length,
        jobs,
      },
      { headers: { "Cache-Control": "private, no-store" } },
    );
  } catch (error) {
    console.error("ServiceTitan job tag test API error:", error);

    return Response.json(
      {
        success: false,
        message:
          error instanceof Error
            ? error.message
            : "Unable to inspect ServiceTitan job tags.",
      },
      { status: 502, headers: { "Cache-Control": "private, no-store" } },
    );
  }
}
