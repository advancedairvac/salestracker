"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { usePageNavigation } from "@/components/ui/page-navigation-provider";
import TablePagination from "@/components/dashboard/table-pagination";
import Tabs from "@/components/ui/tabs";
import EstimateCard from "./estimate-card";

export default function EstimateCardsList({ estimates = [], salesmen = [], activeTab = "all", tabCounts = {}, currentPage = 1, pageSize = 9, totalItems = 0 }) {
  const router = usePageNavigation();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  function updateQuery(values) {
    const params = new URLSearchParams(searchParams.toString());
    Object.entries(values).forEach(([key, value]) => params.set(key, String(value)));
    router.push(`${pathname}?${params.toString()}`, { scroll: false });
  }

  const cards = estimates.length ? <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">{estimates.map((estimate) => <EstimateCard key={estimate.id} estimate={estimate} salesmen={salesmen} />)}</div> : <div className="border border-[#d5d5d5] bg-white px-5 py-12 text-center"><h2 className="text-[15px] font-bold text-[#171717]">No Estimates Found</h2><p className="mt-2 text-[13px] text-[#737373]">No estimates match this assignment filter.</p></div>;
  const tabs = [
    { id: "source-assigned", label: "Source Assigned", count: tabCounts["source-assigned"] ?? 0 },
    { id: "salesman-assigned", label: "Salesman Assigned", count: tabCounts["salesman-assigned"] ?? 0 },
    { id: "unassigned", label: "Unassigned", count: tabCounts.unassigned ?? 0 },
    { id: "all", label: "All", count: tabCounts.all ?? 0 },
  ];

  return <div className="space-y-5">
    <Tabs tabs={tabs} defaultTab="all" selectedTab={activeTab} onTabChange={(tab) => updateQuery({ tab, page: 1 })} countLabel="Estimates" panels={{ "source-assigned": cards, "salesman-assigned": cards, unassigned: cards, all: cards }} />
    <TablePagination currentPage={currentPage} pageSize={pageSize} totalItems={totalItems} onPageChange={(page) => updateQuery({ page })} onPageSizeChange={(size) => updateQuery({ page: 1, pageSize: size })} />
  </div>;
}
