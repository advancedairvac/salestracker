"use client";

import { useEffect, useState, useTransition } from "react";
import { saveJobAssignment } from "@/app/admin/settings/sales-configuration/actions";
import Input from "@/components/ui/input";
import { formatCurrency } from "@/lib/format/currency";

const SOURCE_OPTIONS = [
  {
    value: "SELF_GENERATED",
    label: "Self Generated",
  },
  {
    value: "COMPANY",
    label: "Company",
  },
];

export default function JobAssignmentModal({
  isOpen,
  onClose,
  job,
  salesmen = [],
  onSaved,
}) {
  const [source, setSource] = useState("");
  const [salesmanId, setSalesmanId] = useState("");
  const [commissionEstimate, setCommissionEstimate] = useState("0");
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    if (!isOpen || !job) return;

    setSource(job.source || "");
    setSalesmanId(job.salesmanId || "");
    setCommissionEstimate(String(job.commissionEstimate ?? 0));
    setError("");
    setSuccessMessage("");
  }, [isOpen, job]);

  if (!isOpen || !job) return null;

  const handleSubmit = (event) => {
    event.preventDefault();

    setError("");
    setSuccessMessage("");

    if (!source) {
      setError("Please select a Source.");
      return;
    }

    const parsedCommission = Number(commissionEstimate);

    if (!Number.isFinite(parsedCommission) || parsedCommission < 0) {
      setError("Please enter a valid commission estimate.");
      return;
    }

    startTransition(async () => {
      const result = await saveJobAssignment({
        serviceTitanJobId: job.serviceTitanJobId,
        source,
        salesmanId: salesmanId || null,
        commissionEstimate: parsedCommission,
      });

      if (!result.success) {
        setError(result.message);
        return;
      }

      setSuccessMessage(result.message);

      onSaved?.({
        source: result.data.source,
        salesmanId: result.data.salesmanId,
        salesmanName: result.data.salesmanName,
        commissionEstimate: result.data.commissionEstimate,
      });

      setTimeout(() => {
        onClose();
      }, 500);
    });
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !isPending) {
          onClose();
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="job-assignment-title"
        className="max-h-[90vh] w-full max-w-[480px] overflow-y-auto border border-[#dedede] bg-white shadow-xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b border-[#e5e5e5] px-5 py-4">
          <div>
            <h2
              id="job-assignment-title"
              className="text-sm font-bold uppercase tracking-wide text-black"
            >
              Assign Job
            </h2>

            <p className="mt-1 text-xs text-[#777]">
              Job #{job.jobNumber || job.serviceTitanJobId}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isPending}
            className="flex h-8 w-8 items-center justify-center text-xl text-[#777] transition-colors hover:bg-[#f5f5f5] hover:text-black disabled:opacity-50"
            aria-label="Close modal"
          >
            ×
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4 p-5">
          {/* Job Information */}
          <div className="border border-[#e5e5e5] bg-[#f8f8f8] p-4">
            <p className="text-sm font-bold leading-relaxed text-neutral-950">
              {job.title}
            </p>

            <div className="mt-3 flex items-center justify-between gap-3">
              <span className="text-xs text-[#777]">Customer</span>

              <span className="text-right text-xs font-semibold text-[#404040]">
                {job.customerName || "—"}
              </span>
            </div>

            <div className="mt-2 flex items-center justify-between">
              <span className="text-xs text-[#777]">Job Value</span>

              <span className="text-sm font-bold text-neutral-950">
                {formatCurrency(job.saleValue)}
              </span>
            </div>
          </div>

          {/* Source */}
          <Input
            as="select"
            variant="plain"
            id="job-source"
            name="source"
            label="Source"
            value={source}
            onChange={(event) => setSource(event.target.value)}
            required
            disabled={isPending}
            hideEmptyOption
            className="!h-11 !min-h-[44px] !px-3 !py-0 !text-sm"
          >
            <option value="">Select Source</option>
            {SOURCE_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </Input>

          {/* Salesman */}
          <Input
            as="select"
            variant="plain"
            id="job-salesman"
            name="salesmanId"
            label="Salesman"
            value={salesmanId}
            onChange={(event) => setSalesmanId(event.target.value)}
            disabled={isPending}
            hideEmptyOption
            className="!h-11 !min-h-[44px] !px-3 !py-0 !text-sm"
          >
            <option value="">Unassigned</option>
            {salesmen.map((salesman) => (
              <option key={salesman.id} value={salesman.id}>
                {salesman.name}
              </option>
            ))}
          </Input>

          {/* Commission Estimate */}
          <div>
            <label
              htmlFor="job-commission"
              className="mb-2 block text-xs font-semibold uppercase tracking-wide text-[#555]"
            >
              Commission Estimate ($)
            </label>

            <Input
              variant="plain"
              id="job-commission"
              type="number"
              min="0"
              step="0.01"
              value={commissionEstimate}
              onChange={(event) => setCommissionEstimate(event.target.value)}
              disabled={isPending}
              placeholder="0.00"
              className="!h-11 !min-h-[44px] !px-3 !py-0 !text-sm focus:!border-black"
            />
          </div>

          {/* Feedback */}
          {error && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-[12px] text-red-700">
              {error}
            </div>
          )}

          {successMessage && (
            <div className="rounded-lg border border-green-200 bg-green-50 px-3 py-2 text-[12px] text-green-700">
              {successMessage}
            </div>
          )}

          {/* Actions */}
          <div className="flex flex-col-reverse justify-end gap-2 border-t border-[#e5e5e5] pt-4 sm:flex-row sm:gap-3">
            <button
              type="button"
              onClick={onClose}
              disabled={isPending}
              className="inline-flex min-h-10 items-center justify-center border border-[#d5d5d5] bg-white px-5 py-2 text-xs font-semibold uppercase tracking-wide text-black transition-colors hover:border-black disabled:cursor-not-allowed disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={isPending}
              className="inline-flex min-h-10 items-center justify-center border border-black bg-black px-5 py-2 text-xs font-semibold uppercase tracking-wide text-white transition-colors hover:bg-[#333] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isPending ? "Saving..." : "Save Assignment"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
