import { Suspense } from "react";
import Breadcrumbs from "@/components/ui/breadcrumbs";
import EstimateCardsList from "@/components/settings/estimate-configuration/estimate-cards-list";
import { getEstimateConfigurationData } from "@/lib/dashboard/estimate-configuration-data";

export const dynamic = "force-dynamic";
export const metadata = { title: "Estimate Configuration | Sales Tracker" };

async function EstimateConfigurationSection({ searchParams }) {
  try {
    const { estimates, salesmen, activeTab, tabCounts, pagination } = await getEstimateConfigurationData(searchParams);
    return <EstimateCardsList estimates={estimates} salesmen={salesmen} activeTab={activeTab} tabCounts={tabCounts} currentPage={pagination.currentPage} pageSize={pagination.pageSize} totalItems={pagination.totalItems} />;
  } catch (error) {
    console.error("Estimate Configuration Page Error:", error);
    return <div className="border border-red-200 bg-red-50 p-4 text-[13px] text-red-700">Unable to load ServiceTitan estimates. Please try again later.</div>;
  }
}

function EstimateCardsSkeleton() {
  return <div className="space-y-5"><div className="flex flex-wrap gap-2">{Array.from({ length: 4 }, (_, index) => <div key={index} className="h-9 w-28 animate-pulse border border-[#e5e5e5] bg-[#f5f5f5]" />)}</div><div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">{Array.from({ length: 9 }, (_, index) => <div key={index} className="h-[270px] animate-pulse border border-[#e5e5e5] bg-white" />)}</div></div>;
}

export default async function EstimateConfigurationPage({ searchParams }) {
  const params = await searchParams;
  const tableKey = [params.tab || "all", params.page || "1", params.pageSize || "9"].join("-");
  return <div className="w-full space-y-6">
    <Breadcrumbs items={[{ label: "Sales Tracker", href: "/admin" }, { label: "Settings", href: "/admin/settings" }]} currentPage="Estimate Configuration" />
    <Suspense key={tableKey} fallback={<EstimateCardsSkeleton />}><EstimateConfigurationSection searchParams={params} /></Suspense>
  </div>;
}
