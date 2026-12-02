"use client";

import { useState } from "react";

import OpportunityCard from "@/components/dashboard/opportunity-card";

const CURRENT_STATUSES = new Set(["OPEN"]);
const PAST_STATUSES = new Set(["WON", "LOST", "SCHEDULED_TO_REOPEN"]);

function EmptyState() {
  return (
    <div className="border border-[#d5d5d5] bg-white px-4 py-10 text-center">
      <p className="text-sm font-medium text-[#555]">No opportunities found.</p>
      <p className="mt-1 text-xs text-[#888]">
        Your opportunities will appear here once they are available.
      </p>
    </div>
  );
}

function Cards({ items, role }) {
  if (!items.length) return <EmptyState />;

  return (
    <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3 md:gap-4">
      {items.map((opportunity) => (
        <OpportunityCard
          key={opportunity.id}
          opportunity={opportunity}
          role={role}
          compact
        />
      ))}
    </div>
  );
}

export default function MyOpportunitiesList({ opportunities, role }) {
  const [period, setPeriod] = useState("CURRENT");
  const visibleOpportunities = opportunities.filter((item) =>
    (period === "CURRENT" ? CURRENT_STATUSES : PAST_STATUSES).has(item.status),
  );

  return (
    <section className="space-y-3">
      <label htmlFor="my-opportunities-filter" className="sr-only">
        Opportunity period
      </label>
      <div className="relative w-full md:max-w-[420px]">
        <svg
          viewBox="0 0 24 24"
          fill="none"
          className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-[#555]"
          aria-hidden="true"
        >
          <path d="M7 3v3m10-3v3M4 9h16M5 5h14a1 1 0 0 1 1 1v13H4V6a1 1 0 0 1 1-1Z" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M15.5 15.5h2m-1-1v2" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" />
        </svg>
        <select
          id="my-opportunities-filter"
          value={period}
          onChange={(event) => setPeriod(event.target.value)}
          className="h-12 w-full appearance-none border border-[#d5d5d5] bg-white py-2 pl-11 pr-10 text-sm text-[#222] outline-none focus:border-[#777]"
          style={{
            backgroundImage:
              "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='8' viewBox='0 0 12 8' fill='none'%3E%3Cpath d='m1 1 5 5 5-5' stroke='%23555' stroke-width='1.2'/%3E%3C/svg%3E\")",
            backgroundRepeat: "no-repeat",
            backgroundPosition: "right 16px center",
          }}
        >
          <option value="CURRENT">Current</option>
          <option value="PAST">Past</option>
        </select>
      </div>

      <Cards items={visibleOpportunities} role={role} />
    </section>
  );
}
