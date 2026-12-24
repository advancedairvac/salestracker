



import { getSalesConfigurationData } from "@/lib/dashboard/sales-configuration-data";
import JobCardsList from "@/components/settings/sales-configuration/job-cards-list";
import Breadcrumbs from "@/components/ui/breadcrumbs";

export const dynamic = "force-dynamic";

// ============================================
// JOB CARD SKELETON
// ============================================



// ============================================
// JOB CARDS SKELETON
// ============================================



// ============================================
// SALES CONFIGURATION DATA SECTION
// ============================================

async function SalesConfigurationSection({ searchParams }) {
  try {
    const { jobs, salesmen, activeTab, tabCounts, pagination } =
      await getSalesConfigurationData(searchParams);

    return (
      <section className="space-y-5">
        {/* Job Cards */}
        {jobs.length > 0 ? (
          <JobCardsList
            jobs={jobs}
            salesmen={salesmen}
            activeTab={activeTab}
            tabCounts={tabCounts}
            currentPage={pagination.currentPage}
            pageSize={pagination.pageSize}
            totalItems={pagination.totalItems}
          />
        ) : (
          <div className="border border-[#d5d5d5] bg-white px-5 py-12 text-center">
            <h2 className="text-[15px] font-bold text-[#171717]">
              No Jobs Found
            </h2>

            <p className="mt-2 text-[13px] text-[#737373]">
              No ServiceTitan Jobs are currently available.
            </p>
          </div>
        )}
      </section>
    );
  } catch (error) {
    console.error("Sales Configuration Page Error:", error);

    return (
      <div className="border border-red-200 bg-red-50 p-4 text-[13px] text-red-700">
        Unable to load ServiceTitan Jobs. Please try again later.
      </div>
    );
  }
}

// ============================================
// SALES CONFIGURATION PAGE
// ============================================

export default async function SalesConfigurationPage({ searchParams }) {
  const params = await searchParams;



  return (
    <div className="w-full space-y-6">
      {/* Breadcrumbs */}
      <Breadcrumbs
        items={[
          { label: "Sales Tracker", href: "/admin" },
          { label: "Settings", href: "/admin/settings" },
        ]}
        currentPage="Sales Configuration"
      />
      {/* JOB CARDS */}

        <SalesConfigurationSection searchParams={params} />

    </div>
  );
}
