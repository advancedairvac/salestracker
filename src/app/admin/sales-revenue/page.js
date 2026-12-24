


import {
  getSalesRevenueDateRange,
  getSalesRevenueSummaryData,
  getSalesRevenueTableData,
} from "@/lib/dashboard/revenue-data";

import RevenueDateFilter from "@/components/dashboard/revenue-date-filter";
import RevenueSummary from "@/components/dashboard/revenue-summary";
import RevenueTable from "@/components/dashboard/revenue-table";

import Breadcrumbs from "@/components/ui/breadcrumbs";
import PageTagline from "@/components/ui/page-tagline";




export const metadata = {
  title: "Sales Revenue",
};

export const dynamic = "force-dynamic";

// ============================================
// REVENUE SUMMARY SECTION
// ============================================

async function RevenueSummarySection({ dateRange }) {
  const { totalRevenue, totalCommission, teamGoal, goalConfiguration } =
    await getSalesRevenueSummaryData({
      dateRange,
    });

  return (
    <RevenueSummary
      revenue={totalRevenue}
      goal={teamGoal}
      goalLabel={goalConfiguration.label}
      commissionAmount={totalCommission}
    />
  );
}

// ============================================
// REVENUE TABLE SECTION
// ============================================

async function RevenueTableSection({ dateRange, searchParams }) {
  const { revenueData, pagination } = await getSalesRevenueTableData({
    dateRange,
    searchParams,
  });

  return (
    <section>
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-base font-semibold text-black">Revenue Details</h2>

        <span className="text-sm text-[#777]">
          {pagination.totalItems} Jobs
        </span>
      </div>

      <RevenueTable
        sales={revenueData}
        currentPage={pagination.currentPage}
        pageSize={pagination.pageSize}
        totalItems={pagination.totalItems}
      />
    </section>
  );
}

// ============================================
// SALES REVENUE PAGE
// ============================================

export default async function SalesRevenuePage({ searchParams }) {
  const params = (await searchParams) || {};

  const dateRange = getSalesRevenueDateRange(params);





  return (
    <div className="space-y-4 sm:space-y-5">
      <Breadcrumbs
        items={[
          {
            label: "Sales Tracker",
            href: "/admin",
          },
        ]}
        currentPage="Sales Revenue"
      />

      <RevenueDateFilter
        value={{
          startDate: dateRange.startDate,
          endDate: dateRange.endDate,
        }}
        preset={dateRange.preset}
      />


        <RevenueSummarySection dateRange={dateRange} />



        <RevenueTableSection dateRange={dateRange} searchParams={params} />


      <PageTagline>
        There's many witty men whose brains can't fill their bellies.
      </PageTagline>
    </div>
  );
}
