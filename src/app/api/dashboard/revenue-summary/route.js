import { getAuthenticatedUser } from "@/lib/auth";
import { getRevenueSummary } from "@/lib/dashboard/revenue-summary";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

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
    return Response.json(
      { success: true, ...(await getRevenueSummary()) },
      { headers: { "Cache-Control": "private, no-store" } },
    );
  } catch (error) {
    console.error("Dashboard revenue summary failed:", error);

    return Response.json(
      { success: false, message: "Unable to load the revenue summary." },
      { status: 502, headers: { "Cache-Control": "private, no-store" } },
    );
  }
}
