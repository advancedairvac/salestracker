"use client";

import { useEffect, useState, useTransition } from "react";
import Input from "@/components/ui/input";
import { saveEstimateAssignment } from "@/app/admin/settings/estimate-configuration/actions";
import { formatCurrency } from "@/lib/format/currency";

const SOURCE_OPTIONS = [
  { value: "SELF_GENERATED", label: "Self Generated" },
  { value: "COMPANY", label: "Company" },
];

export default function EstimateAssignmentModal({ isOpen, onClose, estimate, salesmen = [], onSaved }) {
  const [source, setSource] = useState("");
  const [salesmanId, setSalesmanId] = useState("");
  const [commissionEstimate, setCommissionEstimate] = useState("0");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    if (!isOpen || !estimate) return;
    setSource(estimate.source || "");
    setSalesmanId(estimate.salesmanId || "");
    setCommissionEstimate(String(estimate.commissionEstimate ?? 0));
    setError("");
    setSuccess("");
  }, [isOpen, estimate]);

  if (!isOpen || !estimate) return null;

  function handleSubmit(event) {
    event.preventDefault();
    setError("");
    const amount = Number(commissionEstimate);
    if (!Number.isFinite(amount) || amount < 0) {
      setError("Please enter a valid commission estimate.");
      return;
    }
    startTransition(async () => {
      const result = await saveEstimateAssignment({
        serviceTitanEstimateId: estimate.id,
        source,
        salesmanId: salesmanId || null,
        commissionEstimate: amount,
      });
      if (!result.success) {
        setError(result.message);
        return;
      }
      setSuccess(result.message);
      onSaved?.(result.data);
      setTimeout(onClose, 450);
    });
  }

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 p-4" onMouseDown={(event) => event.target === event.currentTarget && !isPending && onClose()}>
      <div role="dialog" aria-modal="true" aria-labelledby="estimate-assignment-title" className="max-h-[90vh] w-full max-w-[480px] overflow-y-auto border border-[#dedede] bg-white shadow-xl">
        <div className="flex items-center justify-between gap-3 border-b border-[#e5e5e5] px-5 py-4">
          <div>
            <h2 id="estimate-assignment-title" className="text-sm font-bold uppercase tracking-wide text-black">Assign Estimate</h2>
            <p className="mt-1 text-xs text-[#777]">Estimate #{estimate.serviceTitanEstimateId}</p>
          </div>
          <button type="button" onClick={onClose} disabled={isPending} aria-label="Close modal" className="flex h-8 w-8 items-center justify-center text-xl text-[#777] transition-colors hover:bg-[#f5f5f5] hover:text-black disabled:opacity-50">×</button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-5">
          <div className="border border-[#e5e5e5] bg-[#f8f8f8] p-4">
            <p className="text-sm font-bold leading-relaxed text-neutral-950">Estimate #{estimate.serviceTitanEstimateId}</p>
            <div className="mt-3 flex items-center justify-between gap-3 text-xs"><span className="text-[#777]">Customer</span><span className="text-right font-semibold text-[#404040]">{estimate.customerName || "—"}</span></div>
            <div className="mt-2 flex items-center justify-between text-xs"><span className="text-[#777]">Estimate Value</span><span className="text-sm font-bold text-neutral-950">{formatCurrency(estimate.value)}</span></div>
            {estimate.status && <div className="mt-2 flex items-center justify-between text-xs"><span className="text-[#777]">Status</span><span className="font-semibold text-[#404040]">{estimate.status}</span></div>}
          </div>

          <Input as="select" variant="plain" id="estimate-source" name="source" label="Source" value={source} onChange={(event) => setSource(event.target.value)} disabled={isPending} hideEmptyOption className="!h-11 !min-h-[44px] !px-3 !py-0 !text-sm">
            <option value="">Unassigned</option>
            {SOURCE_OPTIONS.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
          </Input>
          <Input as="select" variant="plain" id="estimate-salesman" name="salesmanId" label="Salesman" value={salesmanId} onChange={(event) => setSalesmanId(event.target.value)} disabled={isPending} hideEmptyOption className="!h-11 !min-h-[44px] !px-3 !py-0 !text-sm">
            <option value="">Unassigned</option>
            {salesmen.map((salesman) => <option key={salesman.id} value={salesman.id}>{salesman.name}</option>)}
          </Input>
          <div>
            <label htmlFor="estimate-commission" className="mb-2 block text-xs font-semibold uppercase tracking-wide text-[#555]">Commission Estimate ($)</label>
            <Input variant="plain" id="estimate-commission" type="number" min="0" step="0.01" value={commissionEstimate} onChange={(event) => setCommissionEstimate(event.target.value)} disabled={isPending} placeholder="0.00" className="!h-11 !min-h-[44px] !px-3 !py-0 !text-sm focus:!border-black" />
          </div>
          {error && <div className="border border-red-200 bg-red-50 px-3 py-2 text-[12px] text-red-700">{error}</div>}
          {success && <div className="border border-green-200 bg-green-50 px-3 py-2 text-[12px] text-green-700">{success}</div>}
          <div className="flex flex-col-reverse justify-end gap-2 border-t border-[#e5e5e5] pt-4 sm:flex-row sm:gap-3">
            <button type="button" onClick={onClose} disabled={isPending} className="inline-flex min-h-10 items-center justify-center border border-[#d5d5d5] bg-white px-5 py-2 text-xs font-semibold uppercase tracking-wide text-black transition-colors hover:border-black disabled:opacity-50">Cancel</button>
            <button type="submit" disabled={isPending} className="inline-flex min-h-10 items-center justify-center border border-black bg-black px-5 py-2 text-xs font-semibold uppercase tracking-wide text-white transition-colors hover:bg-[#333] disabled:opacity-50">{isPending ? "Saving..." : "Save Assignment"}</button>
          </div>
        </form>
      </div>
    </div>
  );
}
