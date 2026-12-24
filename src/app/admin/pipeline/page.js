


import {
  getPipelinePageData,
  getPipelineFollowUpsData,
  getPipelineEstimatesData,
} from "@/lib/dashboard/pipeline-data";

import PageTagline from "@/components/ui/page-tagline";
import Breadcrumbs from "@/components/ui/breadcrumbs";

import PipelineFilter from "@/components/dashboard/pipeline-filter";
import FollowUpsTable from "@/components/dashboard/followUps-table";
import EstimatesTable from "@/components/dashboard/estimates-table";



export const metadata = {
  title: "In The Pipeline",
};

export const dynamic = "force-dynamic";

// ============================================
// FOLLOW-UPS SECTION
// ============================================

async function PipelineFollowUpsSection({ selectedFilter }) {
  const followUpData = await getPipelineFollowUpsData({
    selectedFilter,
  });

  return (
    <section className="mt-7 w-full">
      <h2 className="mb-5 px-1 text-sm font-bold uppercase text-black sm:text-base">
        Follow-ups
      </h2>

      <FollowUpsTable followUps={followUpData} />
    </section>
  );
}

// ============================================
// ESTIMATES SECTION
// ============================================

async function PipelineEstimatesSection({ requestedPage, requestedPageSize }) {
  const { estimates, pagination, isServerPaginated } =
    await getPipelineEstimatesData({
      requestedPage,
      requestedPageSize,
    });

  return (
    <section className="mt-8 w-full">
      <h2 className="mb-5 px-1 text-sm font-bold uppercase text-black sm:text-base">
        Estimates
      </h2>

      <EstimatesTable
        estimates={estimates}
        currentPage={pagination.currentPage}
        pageSize={pagination.pageSize}
        totalItems={pagination.totalItems}
        serverPaginated={isServerPaginated}
      />
    </section>
  );
}

// ============================================
// PIPELINE PAGE
// ============================================

export default async function PipelinePage({ searchParams }) {
  const params = await searchParams;

  // ------------------------------------------
  // FILTER
  // ------------------------------------------

  const requestedFilter =
    typeof params?.filter === "string" ? params.filter : "ALL";

  // ------------------------------------------
  // PAGINATION
  // ------------------------------------------

  const requestedPage = typeof params?.page === "string" ? params.page : 1;

  const requestedPageSize =
    typeof params?.pageSize === "string" ? params.pageSize : 10;

  // ------------------------------------------
  // FETCH PAGE DATA
  // Users + Validated Filter
  // ------------------------------------------

  const { users, selectedFilter } = await getPipelinePageData({
    requestedFilter,
  });

  // ------------------------------------------
  // SUSPENSE KEYS
  // ------------------------------------------



  const estimatesKey = [requestedPage, requestedPageSize].join("-");

  // ------------------------------------------
  // RENDER
  // ------------------------------------------

  return (
    <div className="w-full">
      {/* STATIC CONTENT */}

      <Breadcrumbs
        items={[
          {
            label: "Sales Tracker",
            href: "/admin",
          },
        ]}
        currentPage="In The Pipeline"
      />

      <PipelineFilter users={users} selectedFilter={selectedFilter} />

      {/* FOLLOW-UPS */}


        <PipelineFollowUpsSection selectedFilter={selectedFilter} />


      {/* ESTIMATES */}


        <PipelineEstimatesSection
          requestedPage={requestedPage}
          requestedPageSize={requestedPageSize}
        />


      <PageTagline>Drive thy business, or it will drive thee.</PageTagline>
    </div>
  );
}
