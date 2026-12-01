"use client";

import { useState } from "react";
import { formatCurrency } from "@/lib/format/currency";
import EstimateAssignmentModal from "./estimate-assignment-modal";

function sourceLabel(source) {
  if (source === "SELF_GENERATED") return "Self Generated";
  if (source === "COMPANY") return "Company";
  return "Not Assigned";
}

function InfoItem({ label, value, prominent = false }) {
  return <div className="min-w-0"><p className="text-[10px] font-bold uppercase tracking-[0.08em] text-[#929292]">{label}</p><p className={`mt-1 truncate ${prominent ? "text-[13px] font-bold text-[#171717]" : "text-[13px] font-semibold text-[#404040]"}`}>{value || "—"}</p></div>;
}

export default function EstimateCard({ estimate, salesmen = [] }) {
  const [isOpen, setIsOpen] = useState(false);
  const [assignment, setAssignment] = useState({
    source: estimate.source || null,
    salesmanId: estimate.salesmanId || null,
    salesmanName: estimate.salesmanName || null,
    commissionEstimate: Number(estimate.commissionEstimate || 0),
  });

  return <>
    <button type="button" onClick={() => setIsOpen(true)} className="group flex w-full flex-col border border-[#d5d5d5] bg-white p-4 text-left transition-all duration-200 hover:border-[#777] sm:p-[18px]">
      <div className="min-w-0"><h3 className="text-[15px] font-bold leading-snug text-[#171717] sm:text-[16px]">Estimate #{estimate.serviceTitanEstimateId}</h3><p className="mt-1.5 text-[12px] text-[#737373]">{estimate.status || "ServiceTitan Estimate"}</p></div>
      <div className="mt-5"><p className="text-[10px] font-bold uppercase tracking-[0.08em] text-[#929292]">Estimate Value</p><p className="mt-1 text-[24px] font-extrabold tracking-tight text-[#171717]">{formatCurrency(estimate.value)}</p></div>
      <div className="mt-4 grid grid-cols-2 gap-x-4 gap-y-4 border-t border-[#ededed] pt-4">
        <InfoItem label="Customer" value={estimate.customerName} />
        <InfoItem label="Source" value={sourceLabel(assignment.source)} />
        <InfoItem label="Salesman" value={assignment.salesmanName || "Unassigned"} />
        <InfoItem label="Commission Estimate" value={formatCurrency(assignment.commissionEstimate)} prominent />
      </div>
      <div className="mt-4 flex items-center justify-between border-t border-[#ededed] pt-3"><span className="text-[11px] font-medium text-[#737373] transition-colors group-hover:text-[#171717]">Configure Assignment</span><span className="flex items-center justify-center text-[#737373] transition-all duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#171717]"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M7 17 17 7M7 7h10v10" /></svg></span></div>
    </button>
    <EstimateAssignmentModal isOpen={isOpen} onClose={() => setIsOpen(false)} estimate={estimate} salesmen={salesmen} onSaved={(result) => setAssignment(result)} />
  </>;
}
