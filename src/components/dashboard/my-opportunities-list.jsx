"use client";

import { useEffect, useRef, useState } from "react";

import OpportunityCard from "@/components/dashboard/opportunity-card";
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
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const filterRef = useRef(null);

  useEffect(() => {
    function handleOutsideClick(event) {
      if (filterRef.current && !filterRef.current.contains(event.target)) {
        setIsFilterOpen(false);
      }
    }

    function handleEscape(event) {
      if (event.key === "Escape") setIsFilterOpen(false);
    }

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  const visibleOpportunities = opportunities.filter((item) =>
    (period === "CURRENT" ? CURRENT_STATUSES : PAST_STATUSES).has(item.status),
  );

  return (
    <section className="space-y-3">
      <div
        ref={filterRef}
        className="relative z-30 w-full md:w-[calc((100%_-_1rem)/2)] xl:w-[calc((100%_-_2rem)/3)]"
      >
        <div className="relative border border-[#d5d5d5] bg-white">
          <button
            type="button"
            onClick={() => setIsFilterOpen((open) => !open)}
            aria-expanded={isFilterOpen}
            aria-haspopup="true"
            aria-label="Filter opportunities by period"
            className="flex min-h-[72px] w-full items-center gap-5 px-5 text-left transition-colors hover:bg-[#fafafa] sm:px-6"
          >
            <SvgIcon
              name="calendar"
              className="h-[30px] w-[30px] shrink-0 text-[#565656]"
              aria-hidden="true"
            />
            <span className="min-w-0 flex-1 text-sm font-medium text-[#555] sm:text-base">
              {period === "CURRENT" ? "Current" : "Past"}
            </span>
            <SvgIcon
              name="chevronDown"
              className={`h-6 w-6 shrink-0 text-[#555] transition-transform duration-200 ${isFilterOpen ? "rotate-180" : ""}`}
              aria-hidden="true"
            />
          </button>
        </div>

        {isFilterOpen && (
          <div className="absolute left-0 right-0 top-full z-50 border border-t-0 border-[#d5d5d5] bg-white shadow-md">
            <div
              aria-label="Opportunity period options"
              className="flex max-h-[min(75vh,700px)] flex-col overflow-y-auto overscroll-contain px-5 pb-4 pt-1 sm:px-6"
            >
              {[
                { value: "CURRENT", label: "Current" },
                { value: "PAST", label: "Past" },
              ].map((option) => (
                <button
                  key={option.value}
                  type="button"
                  aria-pressed={period === option.value}
                  onClick={() => {
                    setPeriod(option.value);
                    setIsFilterOpen(false);
                  }}
                  className={`min-h-[40px] w-fit text-left text-sm font-medium text-[#555] transition-colors hover:text-black sm:text-base ${period === option.value ? "font-semibold text-black" : ""}`}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      <Cards items={visibleOpportunities} role={role} />
    </section>
  );
}
