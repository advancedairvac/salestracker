"use client";

import Link from "@/components/ui/navigation-link";
import { formatCurrency } from "@/lib/format/currency";
import { getCustomerDisplayName } from "@/lib/format/customer-name";
import { getOpportunityCustomer } from "@/lib/opportunities/opportunity-customer";

function formatDate(date) {
  if (!date) return "—";

  return new Date(date).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function formatCompactDate(date) {
  if (!date) return "—";

  return new Date(date).toLocaleDateString("en-US", {
    month: "numeric",
    day: "numeric",
    year: "numeric",
  });
}

function getStatusStyle(status) {
  const styles = {
    OPEN: "bg-neutral-100 text-neutral-800",
    WON: "bg-green-100 text-green-700",
    LOST: "bg-red-100 text-red-700",
    SCHEDULED_TO_REOPEN: "bg-blue-100 text-blue-700",
  };

  return styles[status] || "bg-neutral-100 text-neutral-700";
}

function getStatusLabel(status) {
  const labels = {
    OPEN: "Open",
    WON: "Won",
    LOST: "Lost",
    SCHEDULED_TO_REOPEN: "Scheduled to Reopen",
  };

  return labels[status] || status;
}

function getSourceLabel(source) {
  const labels = {
    SELF_GENERATED: "Self Generated",
    COMPANY: "Company Generated",
  };

  return labels[source] || source || "—";
}

function Chevron() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className="h-5 w-5 shrink-0 text-[#555]"
      aria-hidden="true"
    >
      <path
        d="M9 5L16 12L9 19"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function OpportunityCard({
  opportunity,
  role = "ADMIN",
  compact = false,
}) {
  const customer = getOpportunityCustomer(opportunity);
  const assignedTo = opportunity.assignedTo;
  const value = Number(opportunity.value || 0);
  const compactValue = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    notation: value >= 1000 ? "compact" : "standard",
    maximumFractionDigits: 0,
  }).format(value);
  const contactMethod = opportunity.textMessage?.trim()
    ? "Text"
    : customer?.email
      ? "Email"
      : "—";

  const basePath =
    role === "SALESPERSON"
      ? "/salesperson/opportunities"
      : "/admin/opportunities";
  const detailsHref = `${basePath}/${opportunity.id}`;
  const cardClass = `group block w-full border border-[#d5d5d5] bg-white text-left transition-colors hover:border-[#777] ${compact ? "p-3 md:p-4 lg:p-[18px]" : "p-4 sm:p-[18px]"}`;

  if (compact) {
    return (
      <Link href={detailsHref} className={cardClass}>
        <div className="flex min-w-0 items-center justify-between gap-3">
          <h3 className="truncate text-[19px] font-extrabold uppercase leading-tight tracking-[-0.4px] text-black sm:text-xl">
            {getCustomerDisplayName(customer)}
          </h3>
          <Chevron />
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs uppercase text-[#333] sm:text-sm">
          <span className="text-sm font-extrabold text-black sm:text-[15px]">{compactValue}</span>
          <span className="max-w-[30%] truncate">
            {opportunity.jobType || "—"}
          </span>
          <span>{formatCompactDate(opportunity.opportunityDate)}</span>
          <span>{contactMethod}</span>
        </div>
      </Link>
    );
  }

  return (
    <Link href={detailsHref} className={cardClass}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="truncate text-[19px] font-extrabold uppercase leading-tight tracking-[-0.4px] text-black sm:text-xl">
            {opportunity.jobType || opportunity.title || "Untitled Opportunity"}
          </h3>
        </div>
        <span
          className={`shrink-0 rounded-sm px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide ${getStatusStyle(opportunity.status)}`}
        >
          {getStatusLabel(opportunity.status)}
        </span>
      </div>

      <div className="mt-4">
        <strong className="text-xl font-extrabold tracking-tight text-black sm:text-2xl">
          {formatCurrency(opportunity.value, { maximumFractionDigits: 0 })}
        </strong>
        <p className="mt-0.5 text-xs uppercase tracking-wide text-[#777]">
          Estimated Value
        </p>
      </div>

      <div className="my-4 border-t border-[#e5e5e5]" />

      <div className="grid grid-cols-2 gap-x-4 gap-y-3">
        <div className="min-w-0">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-[#888]">
            Customer
          </p>
          <p className="mt-1 truncate text-sm font-semibold text-black">
            {getCustomerDisplayName(customer)}
          </p>
        </div>
        <div className="min-w-0">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-[#888]">
            Assigned To
          </p>
          <p className="mt-1 truncate text-sm font-semibold text-black">
            {assignedTo?.name || "Unassigned"}
          </p>
        </div>
        <div className="min-w-0">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-[#888]">
            Lead Source
          </p>
          <p className="mt-1 truncate text-sm font-medium text-[#333]">
            {getSourceLabel(opportunity.source)}
          </p>
        </div>
        <div className="min-w-0">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-[#888]">
            Opportunity Date
          </p>
          <p className="mt-1 text-sm font-medium text-[#333]">
            {formatDate(opportunity.opportunityDate)}
          </p>
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-[#e5e5e5] pt-3">
        <span className="text-xs font-medium text-[#777] transition-colors group-hover:text-black">
          View Opportunity
        </span>
        <Chevron />
      </div>
    </Link>
  );
}
