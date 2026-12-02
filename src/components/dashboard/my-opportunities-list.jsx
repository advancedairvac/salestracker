"use client";

import { useState } from "react";

import OpportunityCard from "@/components/dashboard/opportunity-card";
import Input from "@/components/ui/input";
import SvgIcon from "@/components/icons/svg-icons";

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
      <div className="relative w-full max-w-[700px]">
        <SvgIcon
          name="calendar"
          className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-[#565656]"
          aria-hidden="true"
        />
        <Input
          as="select"
          variant="plain"
          id="my-opportunities-filter"
          name="opportunityPeriod"
          value={period}
          onChange={(event) => setPeriod(event.target.value)}
          hideEmptyOption
          wrapperClassName="!w-full"
          className="!h-[48px] !min-h-[48px] !py-0 !pl-11 !pr-10 !text-xs !text-[#555] focus:!border-[#777]"
        >
          <option value="CURRENT">Current</option>
          <option value="PAST">Past</option>
        </Input>
      </div>

      <Cards items={visibleOpportunities} role={role} />
    </section>
  );
}
