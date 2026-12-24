

import Breadcrumbs from "@/components/ui/breadcrumbs";
import EstimateCardsList from "@/components/settings/estimate-configuration/estimate-cards-list";
import { getEstimateConfigurationData } from "@/lib/dashboard/estimate-configuration-data";

export const dynamic = "force-dynamic";
export const metadata = { title: "Estimate Configuration" };

async function EstimateConfigurationSection({ searchParams }) {
  try {
    const { estimates, salesmen, activeTab, tabCounts, pagination } = await getEstimateConfigurationData(searchParams);
    return <EstimateCardsList estimates={estimates} salesmen={salesmen} activeTab={activeTab} tabCounts={tabCounts} currentPage={pagination.currentPage} pageSize={pagination.pageSize} totalItems={pagination.totalItems} />;
  } catch (error) {
    console.error("Estimate Configuration Page Error:", error);
    return <div className="border border-red-200 bg-red-50 p-4 text-[13px] text-red-700">Unable to load ServiceTitan estimates. Please try again later.</div>;
  }
}



export default async function EstimateConfigurationPage({ searchParams }) {
  const params = await searchParams;

  return <div className="w-full space-y-6">
    <Breadcrumbs items={[{ label: "Sales Tracker", href: "/admin" }, { label: "Settings", href: "/admin/settings" }]} currentPage="Estimate Configuration" />
    <EstimateConfigurationSection searchParams={params} />
  </div>;
}
