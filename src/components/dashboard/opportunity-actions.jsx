
"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Input from "@/components/ui/input";
import TimePicker from "@/components/ui/time-picker";
import { getFollowUpDateTime } from "@/lib/date/follow-up-time";
import DatePicker from "@/components/ui/date-picker";
import Toggle from "@/components/ui/toggle";
import {
  getDateValueInTimeZone,
  getZonedDateTimeUtc,
  PACIFIC_TIME_ZONE,
} from "@/lib/date/pacific-time";

// ============================================
// HELPERS
// ============================================

function formatDate(date) {
  if (!date) return "Not scheduled";

  return new Date(date).toLocaleDateString("en-US", {
    weekday: "long",
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: PACIFIC_TIME_ZONE,
  });
}

function formatTime(date) {
  if (!date) return "";

  return new Date(date).toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
    timeZone: PACIFIC_TIME_ZONE,
  });
}

const getLocalDateValue = (date = new Date()) => getDateValueInTimeZone(date);

const getPacificDateTimeAt730 = (date) =>
  date ? getZonedDateTimeUtc(date, 7, 30) : null;

function addOneCalendarDay(dateValue) {
  const [year, month, day] = dateValue.split("-").map(Number);
  return getDateValueInTimeZone(
    new Date(Date.UTC(year, month - 1, day + 1)),
    "UTC",
  );
}

function getEarliestFollowUpDate() {
  return getDateValueInTimeZone(new Date());
}

function isOverdue(date) {
  return Boolean(date && new Date(date).getTime() < Date.now());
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

// ============================================
// SPINNER
// ============================================

function Spinner() {
  return (
    <span
      aria-hidden="true"
      className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-current border-r-transparent"
    />
  );
}

// ============================================
// OPPORTUNITY ACTIONS
// ============================================

export default function OpportunityActions({
  opportunity,
  schedule,
  role = "ADMIN",
  canManage: canManageProp,
  updateFollowUpModeAction,
  updateOpportunityStatusAction,
}) {
  const router = useRouter();

  const isAdmin = role === "ADMIN";

  const canManage =
    canManageProp !== undefined ? canManageProp : isAdmin;

  // ============================================
  // INITIAL FOLLOW-UP DATA
  // ============================================

  const initialManualFollowUp = useMemo(() => {
    return [...(opportunity.followUps || [])]
      .filter(
        (item) =>
          item.scheduleType === "MANUAL" &&
          item.status === "PENDING" &&
          item.dueAt,
      )
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() -
          new Date(a.createdAt).getTime(),
      )[0];
  }, [opportunity.followUps]);

  const initialNextFollowUp = useMemo(() => {
    return [...(opportunity.followUps || [])]
      .filter(
        (item) => item.isActive && item.status === "PENDING" && item.dueAt,
      )
      .sort(
        (a, b) =>
          new Date(a.dueAt).getTime() -
          new Date(b.dueAt).getTime(),
      )[0];
  }, [opportunity.followUps]);

  // ============================================
  // FOLLOW-UP STATE
  // ============================================

  const [mode, setMode] = useState(schedule?.mode || "STANDARD");
  const [notificationTime, setNotificationTime] = useState(schedule?.notificationTime || "07:30");

  const [savedManualDateTime, setSavedManualDateTime] = useState(
    initialManualFollowUp?.dueAt || null,
  );

  const [manualDate, setManualDate] = useState(() =>
    getLocalDateValue(initialManualFollowUp?.dueAt || new Date()),
  );

  const [nextFollowUpAt, setNextFollowUpAt] = useState(
    initialNextFollowUp?.dueAt || null,
  );

  const [showEditor, setShowEditor] = useState(
    schedule?.mode === "MANUAL" && !initialManualFollowUp?.dueAt,
  );

  // ============================================
  // CLOSING STATE
  // ============================================

  const [currentStatus, setCurrentStatus] = useState(opportunity.status);

  const [showCloseForm, setShowCloseForm] = useState(false);
  const [closeType, setCloseType] = useState("");
  const [note, setNote] = useState("");
  const [titanJobId, setTitanJobId] = useState(
    opportunity.titanJobId || "",
  );
  const [reopenDate, setReopenDate] = useState("");
  const [statusError, setStatusError] = useState("");
  const [statusSuccess, setStatusSuccess] = useState("");

  // ============================================
  // GENERAL STATE
  // ============================================

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [pending, startTransition] = useTransition();
  const [statusPending, startStatusTransition] = useTransition();

  const isStandard = mode === "STANDARD";
  const isManual = mode === "MANUAL";
  const isOpen = currentStatus === "OPEN";

  const manualIsOverdue = isManual && isOverdue(savedManualDateTime);

  // ============================================
  // FOLLOW-UP MODE
  // ============================================

  function handleToggle() {
    if (pending || !isOpen || !canManage) return;

    setError("");
    setSuccess("");

    const nextMode = isStandard ? "MANUAL" : "STANDARD";

    startTransition(async () => {
      try {
        const result = await updateFollowUpModeAction(
          opportunity.id,
          nextMode,
          "",
          notificationTime,
        );

        if (!result?.success) {
          setError(
            result?.error || "Unable to update the follow-up schedule.",
          );
          return;
        }

        if (nextMode === "STANDARD") {
          setMode("STANDARD");
          setShowEditor(false);
          setSavedManualDateTime(null);
          setNextFollowUpAt(result.nextFollowUpAt || null);
          setSuccess("Standard follow-up intervals activated.");

          router.refresh();
          return;
        }

        setMode("MANUAL");

        if (result.needsDate) {
          setSavedManualDateTime(null);
          setManualDate(getLocalDateValue());
          setNextFollowUpAt(null);
          setShowEditor(true);
          return;
        }

        const savedDateTime =
          result.manualDateTime || result.nextFollowUpAt;

        setSavedManualDateTime(savedDateTime);
        setManualDate(getLocalDateValue(savedDateTime));
        setNextFollowUpAt(result.nextFollowUpAt || null);
        setShowEditor(false);
        setSuccess("Saved manual follow-up activated.");

        router.refresh();
      } catch (err) {
        console.error("Follow-up toggle failed:", err);
        setError("Something went wrong. Please try again.");
      }
    });
  }

  // ============================================
  // EDIT MANUAL FOLLOW-UP DATE
  // ============================================

  function handleEditDate() {
    if (!canManage || !isOpen) return;

    setError("");
    setSuccess("");

    setManualDate(
      savedManualDateTime
        ? getLocalDateValue(savedManualDateTime)
        : getLocalDateValue(),
    );

    setShowEditor(true);
  }

  // ============================================
  // SAVE MANUAL FOLLOW-UP DATE
  // ============================================

  function handleManualSave() {
    if (!canManage || !isOpen) return;

    if (!manualDate) {
      setError("Please select a follow-up date.");
      return;
    }

    const selectedDate = getFollowUpDateTime(manualDate, notificationTime);

    if (!selectedDate) {
      setError("Please select a valid follow-up date.");
      return;
    }

    if (selectedDate <= new Date()) {
      setError(
        "Please select a future follow-up date and time.",
      );
      return;
    }

    setError("");
    setSuccess("");

    startTransition(async () => {
      try {
        const result = await updateFollowUpModeAction(
          opportunity.id,
          "MANUAL",
          manualDate,
          notificationTime,
        );

        if (!result?.success) {
          setError(
            result?.error || "Unable to save the manual follow-up.",
          );
          return;
        }

        setMode("MANUAL");

        const savedDateTime = result.manualDateTime;

        setSavedManualDateTime(savedDateTime);
        setManualDate(getLocalDateValue(savedDateTime));
        setNextFollowUpAt(result.nextFollowUpAt || savedDateTime);

        setShowEditor(false);
        setSuccess("Manual follow-up date and time saved.");

        router.refresh();
      } catch (err) {
        console.error("Manual follow-up save failed:", err);
        setError("Something went wrong. Please try again.");
      }
    });
  }

  // ============================================
  // CANCEL MANUAL DATE EDIT
  // ============================================

  function handleCancelEdit() {
    if (!canManage) return;

    setError("");
    setSuccess("");

    if (!savedManualDateTime) {
      setShowEditor(true);
      return;
    }

    setManualDate(getLocalDateValue(savedManualDateTime));
    setNotificationTime(schedule?.notificationTime || "07:30");
    setShowEditor(false);
  }

  // ============================================
  // CLOSE OPPORTUNITY
  // ============================================

  function handleOpenCloseForm() {
    if (!canManage || !isOpen) return;

    setCloseType("");
    setNote("");
    setTitanJobId(opportunity.titanJobId || "");
    setReopenDate("");
    setStatusError("");
    setStatusSuccess("");
    setShowCloseForm(true);
  }

  function handleCancelCloseForm() {
    setShowCloseForm(false);
    setCloseType("");
    setNote("");
    setTitanJobId(opportunity.titanJobId || "");
    setReopenDate("");
    setStatusError("");
  }

  function handleStatusSubmit(event) {
    event.preventDefault();

    if (statusPending || !showCloseForm || !canManage || !isOpen) {
      return;
    }

    setStatusError("");
    setStatusSuccess("");

    if (!["WON", "LOST", "SCHEDULE_REOPEN"].includes(closeType)) {
      setStatusError("Please select a valid closing type.");
      return;
    }

    const payload = {
      closeType,
      note: note.trim(),
    };

    if (closeType === "WON") {
      payload.titanJobId = titanJobId.trim();
    }

    if (closeType === "SCHEDULE_REOPEN") {
      if (!reopenDate) {
        setStatusError("Please select a reopening date.");
        return;
      }

      const selectedDate = getPacificDateTimeAt730(reopenDate);

      if (!selectedDate) {
        setStatusError("Please select a valid reopening date.");
        return;
      }

      if (selectedDate <= new Date()) {
        setStatusError(
          "Please select a future date. The opportunity will reopen at 7:30 AM.",
        );
        return;
      }

      payload.reopenAt = selectedDate.toISOString();
    }

    startStatusTransition(async () => {
      try {
        const result = await updateOpportunityStatusAction(
          opportunity.id,
          "CLOSE",
          payload,
        );

        if (!result?.success) {
          setStatusError(
            result?.error || "Unable to update the opportunity status.",
          );
          return;
        }

        setCurrentStatus(result.status || closeType);
        setShowCloseForm(false);
        setCloseType("");

        setStatusSuccess(
          result.message || "Opportunity status updated successfully.",
        );

        router.refresh();
      } catch (err) {
        console.error("Close opportunity failed:", err);
        setStatusError("Something went wrong. Please try again.");
      }
    });
  }

  // ============================================
  // RENDER
  // ============================================

  return (
    <div className="mt-8 space-y-8">
      {/* FOLLOW-UP SECTION */}

      {isOpen && canManage ? (
        <section>
          <div className="flex flex-col items-start gap-2">
            <Toggle
              checked={isStandard}
              disabled={pending || statusPending}
              onChange={handleToggle}
            />

            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <span className="text-sm font-medium leading-5 text-neutral-800">
                {isStandard
                  ? "Standard Follow-up intervals"
                  : "Manual Follow-up date input"}
              </span>

              {pending && (
                <span className="flex items-center gap-2 text-xs text-neutral-500">
                  <Spinner />
                  Saving...
                </span>
              )}
            </div>
          </div>

          {isStandard && (
            <div className="mt-2 max-w-sm space-y-3">
              <p className="text-xs font-medium uppercase tracking-wide text-neutral-500">[24HRS / 36HRS / 1WK / 2WKS / 1MNTH]</p>
              <TimePicker name="standardNotificationTime" label="Notification time (Pacific)" value={notificationTime} onChange={e => setNotificationTime(e.target.value)} disabled={pending} />
              <button type="button" disabled={pending || !notificationTime} className="text-sm underline" onClick={() => { setError(""); setSuccess(""); startTransition(async () => { try { const result = await updateFollowUpModeAction(opportunity.id, "STANDARD", "", notificationTime); if (!result?.success) { setError(result?.error || "Unable to save notification time."); return; } setNextFollowUpAt(result.nextFollowUpAt || null); setSuccess("Notification time saved."); router.refresh(); } catch { setError("Unable to save notification time."); } }); }}>Save notification time</button>
            </div>
          )}

          {isManual && savedManualDateTime && !showEditor && (
            <div className="mt-4 max-w-sm">
              <div className="space-y-1 text-sm leading-5 text-neutral-700">
                <p>{formatDate(savedManualDateTime)}</p>
                <p>{formatTime(savedManualDateTime)}</p>
              </div>

              {manualIsOverdue && (
                <p className="mt-2 text-xs font-medium leading-5 text-red-600">
                  Follow-up overdue. Please update the follow-up date.
                </p>
              )}

              <button
                type="button"
                disabled={pending}
                onClick={handleEditDate}
                className="mt-3 text-sm font-medium text-neutral-900 underline underline-offset-4 transition-colors hover:text-neutral-500 disabled:opacity-50"
              >
                Edit Date
              </button>
            </div>
          )}

          {/* MANUAL FOLLOW-UP DATE */}

          {isManual && showEditor && (
            <div className="mt-4 w-full max-w-sm space-y-4">
              <DatePicker
                id="manualFollowUpDate"
                name="manualFollowUpDate"
                label="Select Follow-up Date"
                value={manualDate}
                min={getEarliestFollowUpDate()}
                onChange={(event) => {
                  setManualDate(event.target.value);
                  setError("");
                  setSuccess("");
                }}
                disabled={pending}

              />

              <TimePicker name="notificationTime" label="Notification time (Pacific)" value={notificationTime} onChange={e => setNotificationTime(e.target.value)} disabled={pending} required />

              <button
                type="button"
                disabled={pending || !manualDate || !notificationTime}
                onClick={handleManualSave}
                className="flex h-10 w-full items-center justify-center gap-2 rounded-md bg-black px-4 text-sm font-semibold text-white transition-colors hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {pending ? (
                  <>
                    <Spinner />
                    Saving...
                  </>
                ) : (
                  "Save Follow-up"
                )}
              </button>

              {savedManualDateTime && (
                <button
                  type="button"
                  disabled={pending}
                  onClick={handleCancelEdit}
                  className="w-full py-1 text-left text-sm text-neutral-500 underline underline-offset-4 transition-colors hover:text-neutral-900 disabled:opacity-50"
                >
                  Cancel
                </button>
              )}
            </div>
          )}
        </section>
      ) : (
        <p className="text-sm text-neutral-500">
          {isOpen
            ? "Follow-up management is available only to the assigned salesperson and Admin."
            : "Follow-up is disabled for this opportunity."}
        </p>
      )}

      {canManage && error && (
        <p role="alert" className="text-sm leading-5 text-red-600">
          {error}
        </p>
      )}

      {canManage && success && (
        <p role="status" className="text-sm leading-5 text-green-700">
          {success}
        </p>
      )}

      {/* OPPORTUNITY STARTED DATE */}

      <div className="mt-10 space-y-1 text-sm leading-5 text-neutral-500">
        <p className="font-medium text-neutral-600">
          Date Opportunity was started:
        </p>
        <p>{formatDate(opportunity.opportunityDate)}</p>
      </div>

      {/* OPPORTUNITY STATUS + TITAN JOB ID */}

      <section className="border-y border-neutral-200 py-5">
        <div className="grid grid-cols-2 items-center gap-6">
          {/* LEFT: OPPORTUNITY STATUS */}

          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
              Opportunity Status
            </p>

            <p className="mt-1 text-sm font-semibold text-neutral-900">
              {getStatusLabel(currentStatus)}
            </p>
          </div>

          {/* RIGHT: TITAN JOB ID */}

          <div className="flex justify-end">
            {opportunity.titanJobId && (
              <div className="w-full">
                <p className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
                  Titan Job ID
                </p>

                <p className="mt-1 text-sm font-semibold text-neutral-900">
                  {opportunity.titanJobId}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* CLOSE OPPORTUNITY BUTTON */}

        {canManage && isOpen && !showCloseForm && (
          <button
            type="button"
            disabled={statusPending}
            onClick={handleOpenCloseForm}
            className="mt-5 flex h-10 items-center justify-center border border-black bg-black px-5 text-sm font-semibold text-white transition-colors hover:bg-[#333] disabled:cursor-not-allowed disabled:opacity-50"
          >
            Close Opportunity
          </button>
        )}

        {/* CLOSE OPPORTUNITY FORM */}

        {canManage && showCloseForm && isOpen && (
          <form
            onSubmit={handleStatusSubmit}
            className="mt-5 w-full max-w-[520px] space-y-5 border border-[#d5d5d5] bg-white p-5 sm:p-6"
          >
            <div>
              <h3 className="text-sm font-bold uppercase tracking-wide text-[#171717]">
                Close Opportunity
              </h3>

              <p className="mt-1 text-xs leading-5 text-[#737373]">
                Choose how you want to close this opportunity.
              </p>
            </div>

            {/* CLOSING TYPE */}

            <div className="space-y-3">
              <p className="text-xs font-semibold uppercase tracking-wide text-[#555]">
                Select closing type
              </p>

              <div className="space-y-2">
                {[
                  {
                    value: "WON",
                    label: "Won",
                    description: "Mark this opportunity as won.",
                  },
                  {
                    value: "LOST",
                    label: "Lost",
                    description: "Mark this opportunity as lost.",
                  },
                  {
                    value: "SCHEDULE_REOPEN",
                    label: "Schedule Reopen",
                    description:
                      "Close now and automatically reopen on a selected date.",
                  },
                ].map((option) => (
                  <label
                    key={option.value}
                    className={`flex cursor-pointer gap-3 border px-4 py-3 transition-colors ${
                      closeType === option.value
                        ? "border-black bg-[#f8f8f8]"
                        : "border-[#d5d5d5] bg-white hover:border-[#777]"
                    }`}
                  >
                    <input
                      type="radio"
                      name="closeType"
                      value={option.value}
                      checked={closeType === option.value}
                      onChange={() => {
                        setCloseType(option.value);
                        setStatusError("");
                        setReopenDate("");
                      }}
                      disabled={statusPending}
                      className="mt-1 h-4 w-4 shrink-0 accent-black"
                    />

                    <span>
                      <span className="block text-sm font-semibold text-[#171717]">
                        {option.label}
                      </span>

                      <span className="mt-0.5 block text-xs text-[#737373]">
                        {option.description}
                      </span>
                    </span>
                  </label>
                ))}
              </div>

              {/* TITAN JOB ID */}

              {closeType === "WON" && (
                <Input
                  id="titanJobId"
                  name="titanJobId"
                  type="text"
                  label="Titan Job ID (Optional)"
                  value={titanJobId}
                  onChange={(event) => setTitanJobId(event.target.value)}
                  disabled={statusPending}
                />
              )}

              {/* REOPEN DATE */}

              {closeType === "SCHEDULE_REOPEN" && (
                <DatePicker
                  id="reopenDate"
                  name="reopenDate"
                  label="Reopen Date"
                  required
                  min={getEarliestFollowUpDate()}
                  value={reopenDate}
                  onChange={(event) => {
                    setReopenDate(event.target.value);
                    setStatusError("");
                  }}
                  disabled={statusPending}
                  hint="Reopening time: 7:30 AM (Automatically set)"
                />
              )}
            </div>

            {/* OPTIONAL NOTE */}

            <div>
              <Input
                as="textarea"
                id="statusNote"
                name="statusNote"
                label="Note (Optional)"
                rows={3}
                value={note}
                onChange={(event) => setNote(event.target.value)}
                disabled={statusPending}
              />
            </div>

            {statusError && (
              <p role="alert" className="text-sm text-red-600">
                {statusError}
              </p>
            )}

            {/* ACTION BUTTONS */}

            <div className="flex flex-wrap gap-3 border-t border-[#e5e5e5] pt-4">
              <button
                type="submit"
                disabled={statusPending || !closeType}
                className="flex h-10 min-w-28 items-center justify-center gap-2 border border-black bg-black px-4 text-xs font-semibold uppercase tracking-wide text-white transition-colors hover:bg-[#333] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {statusPending ? (
                  <>
                    <Spinner />
                    Saving...
                  </>
                ) : (
                  "Confirm"
                )}
              </button>

              <button
                type="button"
                disabled={statusPending}
                onClick={handleCancelCloseForm}
                className="h-10 border border-[#d5d5d5] bg-white px-4 text-xs font-semibold uppercase tracking-wide text-[#171717] transition-colors hover:border-black disabled:opacity-50"
              >
                Cancel
              </button>
            </div>
          </form>
        )}

        {canManage && statusSuccess && (
          <p role="status" className="mt-3 text-sm text-green-700">
            {statusSuccess}
          </p>
        )}
      </section>
    </div>
  );
}
