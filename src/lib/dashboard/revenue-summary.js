import { getRevenueJobsForRange } from "@/lib/dashboard/servicetitan-jobs";
import { getRevenueMetrics } from "@/lib/dashboard/dashboard-metrics";
import { getRevenueDateRanges } from "@/lib/date/date-utils";

export async function getRevenueSummary() {
  const dateRanges = getRevenueDateRanges();
  const jobs = await getRevenueJobsForRange({
    start: dateRanges.yearStart,
    endExclusive: dateRanges.nextYearStart,
    waitForFresh: true,
  });
  const { todayRevenue, monthRevenue, yearRevenue } = getRevenueMetrics({ jobs, dateRanges });

  return {
    year: dateRanges.yearStart.getFullYear(),
    todayRevenue,
    monthRevenue,
    yearRevenue,
    refreshedAt: new Date().toISOString(),
  };
}
