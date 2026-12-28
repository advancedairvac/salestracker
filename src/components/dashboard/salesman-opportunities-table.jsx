"use client";

import { useState } from "react";
import Link from "@/components/ui/navigation-link";
import ScrollableTable from "@/components/ui/scrollable-table";
import TablePagination from "@/components/dashboard/table-pagination";
import { formatCurrency } from "@/lib/format/currency";

const STATUS_LABELS = {
  OPEN: "Open",
  WON: "Won",
  LOST: "Lost",
  SCHEDULED_TO_REOPEN: "Scheduled to reopen",
};

const SOURCE_LABELS = {
  SELF_GENERATED: "Self generated",
  COMPANY: "Company generated",
};

export default function SalesmanOpportunitiesTable({ opportunities }) {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const currentPage = Math.min(page, Math.max(1, Math.ceil(opportunities.length / pageSize)));
  const rows = opportunities.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  return (
    <ScrollableTable footer={
      <TablePagination
        currentPage={currentPage}
        pageSize={pageSize}
        totalItems={opportunities.length}
        onPageChange={setPage}
        onPageSizeChange={(size) => { setPageSize(size); setPage(1); }}
      />
    }>
      <table className="w-full min-w-[700px] border-collapse text-left">
        <thead>
          <tr className="bg-[#d9d9d9]">
            {["Date", "Customer/Opp.", "Job Type", "Status", "Source", "Dollar Value"].map((label) => (
              <th key={label} scope="col" className="whitespace-nowrap px-4 py-2 text-[11px] font-bold uppercase tracking-wide text-black sm:text-xs">
                {label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.length ? rows.map((row) => (
            <tr key={row.id} className="border-b border-[#d9d9d9] transition-colors hover:bg-[#f8f8f8]">
              <td className="whitespace-nowrap px-4 py-2 text-xs text-black lg:text-sm">
                {new Date(row.date).toLocaleDateString("en-US", { timeZone: "UTC", month: "short", day: "numeric", year: "numeric" })}
              </td>
              <td className="px-4 py-2 text-xs text-black lg:text-sm">
                <Link href={`/admin/opportunities/${row.id}`} className="font-semibold underline underline-offset-2">
                  {row.customerName || "—"}
                </Link>
              </td>
              <td className="px-4 py-2 text-xs text-black lg:text-sm">{row.jobType || "—"}</td>
              <td className="whitespace-nowrap px-4 py-2 text-xs text-black lg:text-sm">{STATUS_LABELS[row.status] || row.status}</td>
              <td className="whitespace-nowrap px-4 py-2 text-xs text-black lg:text-sm">{SOURCE_LABELS[row.source] || row.source || "—"}</td>
              <td className="whitespace-nowrap px-4 py-2 text-xs text-black lg:text-sm">
                {formatCurrency(row.value, { currencySymbol: "$", emptyValue: "—" })}
              </td>
            </tr>
          )) : (
            <tr>
              <td colSpan={6} className="px-4 py-10 text-center text-sm text-[#777]">No opportunities found.</td>
            </tr>
          )}
        </tbody>
      </table>
    </ScrollableTable>
  );
}
