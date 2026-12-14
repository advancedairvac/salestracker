import { prisma, setSaleAutoAssignmentFlag } from "@/lib/prisma";

const MARKETPLACE_CUSTOMER_IDS = new Set(["148316600", "146894883"]);
const MARKETPLACE_ADMIN_EMAIL = "troy@advancedairvac.com";
const CREATE_BATCH_SIZE = 1000;

export async function ensureMarketplaceJobsAssigned(jobs = []) {
  if (!Array.isArray(jobs) || jobs.length === 0) return;

  const marketplaceJobIds = [
    ...new Set(
      jobs
        .filter((job) =>
          MARKETPLACE_CUSTOMER_IDS.has(String(job.customerId || "")),
        )
        .map((job) => String(job.id || ""))
        .filter(Boolean),
    ),
  ];

  if (marketplaceJobIds.length === 0) return;

  const admin = await prisma.user.findFirst({
    where: {
      email: { equals: MARKETPLACE_ADMIN_EMAIL, mode: "insensitive" },
      role: "ADMIN",
      status: "ACTIVE",
    },
    select: { id: true },
  });

  if (!admin) return;

  for (let start = 0; start < marketplaceJobIds.length; start += CREATE_BATCH_SIZE) {
    const batch = marketplaceJobIds.slice(start, start + CREATE_BATCH_SIZE);

    // Insert only missing jobs. Existing assignments, sources, and commissions
    // are preserved even if they belong to another admin or were set manually.
    const insertedSales = await prisma.sale.createManyAndReturn({
      data: batch.map((serviceTitanJobId) => ({
        serviceTitanJobId,
        salesmanId: admin.id,
      })),
      skipDuplicates: true,
      select: { id: true },
    });

    await Promise.all(
      insertedSales.map((sale) => setSaleAutoAssignmentFlag(sale.id, true)),
    );
  }
}
