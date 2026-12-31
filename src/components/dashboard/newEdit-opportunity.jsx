"use client";

import { useActionState, useEffect, useState } from "react";

import Input from "@/components/ui/input";
import TimePicker from "@/components/ui/time-picker";
import DatePicker from "@/components/ui/date-picker";
import Toggle from "@/components/ui/toggle";
import CustomerSearch from "@/components/ui/customer-search";
import { LEAD_SOURCE_OPTIONS } from "@/lib/opportunities/lead-source";
import { getCustomerDisplayName } from "@/lib/format/customer-name";
import {
  getDateValueInTimeZone,
  getZonedDateTimeUtc,
} from "@/lib/date/pacific-time";
import {
  CUSTOMER_CACHE_TTL_MS,
  getCustomersCache,
  subscribeToCustomerCache,
} from "@/lib/cache/servicetitan/customer-cache";

const initialState = {
  error: null,
  values: {},
};

const JOB_TYPE_OPTIONS = [
  "EQUIPMENT ONLY",
  "INSTALL",
  "SERVICE",
  "PREVENTATIVE MAINTENANCE",
  "AUTOMOTIVE",
  "HVACR",
  "OTHER",
];

/* -------------------------------------------------------
   HELPERS
------------------------------------------------------- */

function formatDateInput(value) {
  if (!value) return "";

  if (typeof value === "string") {
    const match = value.match(/^(\d{4}-\d{2}-\d{2})/);
    if (match) return match[1];
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "";

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function getEarliestManualFollowUpDate() {
  const now = new Date();
  const today = getDateValueInTimeZone(now);
  const todayAt730 = getZonedDateTimeUtc(today, 23, 59);

  if (todayAt730 <= now) {
    const [year, month, day] = today.split("-").map(Number);
    const tomorrow = new Date(Date.UTC(year, month - 1, day + 1));
    return getDateValueInTimeZone(tomorrow, "UTC");
  }

  return today;
}

function formatPacificDateInput(value) {
  if (!value) return "";
  if (typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return value;
  }

  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "" : getDateValueInTimeZone(date);
}

function prepareInitialValues(today, initialValues, user) {
  const initialJobType = String(initialValues?.jobType || "").trim();
  const isKnownJobType = JOB_TYPE_OPTIONS.includes(initialJobType);

  return {
    opportunityDate: formatDateInput(initialValues?.opportunityDate || today),
    pocName: "",
    customerId: "",
    stCustomerId: "",
    businessName: "",
    email: "",
    textMessage: "",
    note: "",
    noteToSelf: "",
    phone: "",
    location: "",
    value: "",
    source: "",
    followUpMode: "STANDARD",
    followUpTime: user?.followUpNotificationTime || "07:30",
    assignedToId: user?.id || "",
    ...initialValues,
    opportunityDate: formatDateInput(initialValues?.opportunityDate || today),
    jobType: isKnownJobType ? initialJobType : initialJobType ? "OTHER" : "",
    customJobType:
      initialValues?.customJobType ||
      (initialJobType && !isKnownJobType && initialJobType !== "OTHER"
        ? initialJobType
        : ""),
    assignedToId: initialValues?.assignedToId || user?.id || "",
    followUpMode: initialValues?.followUpMode || "STANDARD",
    followUpDate: formatPacificDateInput(initialValues?.followUpDate),
  };
}

/* -------------------------------------------------------
   FORMAT DOLLAR VALUE
------------------------------------------------------- */

function formatDollarValue(value) {
  if (value === null || value === undefined || value === "") return "";

  const stringValue = String(value).replace(/,/g, "");
  const [integerPart, decimalPart] = stringValue.split(".");

  const formattedInteger = integerPart.replace(/\B(?=(\d{3})+(?!\d))/g, ",");

  return decimalPart !== undefined
    ? `${formattedInteger}.${decimalPart}`
    : formattedInteger;
}

function formatUsPhoneNumber(value) {
  const rawValue = String(value || "");
  let digits = rawValue.replace(/\D/g, "");

  if (digits.length === 11 && digits.startsWith("1")) {
    digits = digits.slice(1);
  }

  if (digits.length > 10) {
    return rawValue;
  }

  if (digits.length <= 3) {
    return digits ? `(${digits}` : "";
  }

  const areaCode = digits.slice(0, 3);
  const exchange = digits.slice(3, 6);
  const lineNumber = digits.slice(6);

  if (digits.length <= 6) {
    return `(${areaCode}) ${exchange}`;
  }

  return `(${areaCode}) ${exchange}-${lineNumber}`;
}

/* -------------------------------------------------------
   NEW / EDIT OPPORTUNITY FORM
------------------------------------------------------- */

export default function NewEditOpportunity({
  user,
  users = [],
  today,
  createAction,
  updateAction,
  mode = "new",
  opportunityId = "",
  initialValues = {},
}) {
  const isEdit = mode === "edit";
  const isAdmin = user?.role === "ADMIN";

  const action = isEdit ? updateAction : createAction;

  const [state, formAction, pending] = useActionState(
    action || (() => Promise.resolve(initialState)),
    initialState,
  );

  const [values, setValues] = useState(() =>
    prepareInitialValues(today, initialValues, { ...user, followUpNotificationTime: users.find(item => item.id === user?.id)?.followUpNotificationTime || user?.followUpNotificationTime }),
  );
  const [cachedTitanCustomers, setCachedTitanCustomers] = useState([]);
  const [titanCustomerCacheVerified, setTitanCustomerCacheVerified] =
    useState(false);
  const [cachedDuplicateCustomer, setCachedDuplicateCustomer] = useState(null);

  useEffect(() => {
    let active = true;

    function applyCache(cache) {
      if (!active) return;

      if (!Array.isArray(cache?.customers)) {
        setCachedTitanCustomers([]);
        setTitanCustomerCacheVerified(false);
        return;
      }

      const numericTimestamp = Number(cache.syncedAt);
      const syncedAt = Number.isFinite(numericTimestamp)
        ? numericTimestamp
        : Date.parse(cache.syncedAt || "");

      setCachedTitanCustomers(cache.customers);
      setTitanCustomerCacheVerified(
        Number.isFinite(syncedAt) &&
          syncedAt > 0 &&
          Date.now() - syncedAt <= CUSTOMER_CACHE_TTL_MS,
      );
    }

    const unsubscribe = subscribeToCustomerCache(applyCache);
    getCustomersCache().then(applyCache).catch((error) => {
      console.error("Opportunity customer cache read failed:", error);
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  /* -------------------------------------------------------
     ASSIGNMENT OPTIONS
  ------------------------------------------------------- */

  const assignmentUsers = isAdmin
    ? users.filter(
        (item) =>
          item.status === "ACTIVE" &&
          ["ADMIN", "SALESPERSON"].includes(item.role),
      )
    : [];

  /* -------------------------------------------------------
     RESTORE FORM VALUES AFTER VALIDATION ERRORS
  ------------------------------------------------------- */

  useEffect(() => {
    if (state.values) {
      setValues((previous) => ({
        ...previous,
        ...state.values,
        opportunityDate: formatDateInput(
          state.values.opportunityDate || previous.opportunityDate,
        ),
        assignedToId: state.values.assignedToId || previous.assignedToId,
      }));
    }
  }, [state.values]);

  /* -------------------------------------------------------
     HANDLE INPUT CHANGES
  ------------------------------------------------------- */

  function handleChange(event) {
    const { name, value } = event.target;
    setCachedDuplicateCustomer(null);

    setValues((previous) => ({
      ...previous,
      ...(name === 'assignedToId' && !isEdit ? { followUpTime: users.find(item => item.id === value)?.followUpNotificationTime || '07:30' } : {}),
      [name]: value,
    }));
  }

  /* -------------------------------------------------------
     HANDLE BUSINESS NAME SEARCH INPUT
  ------------------------------------------------------- */

  function handleBusinessNameChange(event) {
    const value = event.target.value;
    setCachedDuplicateCustomer(null);

    setValues((previous) => ({
      ...previous,
      businessName: value,
      customerId: "",
      stCustomerId: "",
    }));
  }

  /* -------------------------------------------------------
     HANDLE SERVICETITAN CUSTOMER SELECTION
  ------------------------------------------------------- */

  function handleCustomerSelect(customer) {
    setCachedDuplicateCustomer(null);

    const hasBusinessName = Boolean(String(customer.businessName || "").trim());
    const businessName = getCustomerDisplayName(customer, "");
    const pocName = hasBusinessName
      ? String(customer.pocName || "").trim()
      : "";

    setValues((previous) => ({
      ...previous,
      customerId: "",
      stCustomerId: customer.stCustomerId || "",
      businessName,
      pocName,
      email: customer.email || "",
      phone: customer.phone || "",
      location: customer.location || "",
    }));
  }

  /* -------------------------------------------------------
     HANDLE PHONE NUMBER
  ------------------------------------------------------- */

  function handlePhoneChange(event) {
    const numericValue = event.target.value.replace(/\D/g, "");
    setCachedDuplicateCustomer(null);

    setValues((previous) => ({
      ...previous,
      phone: numericValue,
    }));
  }

  function handleFollowUpModeChange() {
    setValues((previous) => ({
      ...previous,
      followUpMode:
        previous.followUpMode === "STANDARD" ? "MANUAL" : "STANDARD",
    }));
  }

  function handleSubmit(event) {
    if (cachedTitanCustomers.length === 0) return;

    const email = String(values.email || "").trim().toLowerCase();
    const phone = String(values.phone || "").replace(/\D/g, "");

    if (!email && phone.length < 7) return;

    const duplicate = cachedTitanCustomers.find((customer) => {
      const customerId = String(customer.stCustomerId || customer.id || "");
      if (values.stCustomerId && customerId === String(values.stCustomerId)) {
        return false;
      }

      const sameEmail =
        email && String(customer.email || "").trim().toLowerCase() === email;
      const candidatePhone = String(customer.phone || "").replace(/\D/g, "");
      const samePhone =
        phone.length >= 7 &&
        candidatePhone.length >= 7 &&
        candidatePhone === phone;

      return Boolean(sameEmail || samePhone);
    });

    if (duplicate) {
      event.preventDefault();
      setCachedDuplicateCustomer(duplicate);
    }
  }

  /* -------------------------------------------------------
     ERROR MESSAGES
  ------------------------------------------------------- */

  const errorMessages = {
    required: "Please complete all required fields.",
    value: "Please enter a valid dollar value.",
    email: "Please enter a valid email address.",
    date: "Please select a valid opportunity date.",
    followUpDate: "Please select a valid follow-up date.",
    followUpDatePast: "Follow-up date and time must be in the future.",
    followUpTime: "Select a valid Pacific time that exists on the scheduled dates." ,
    source: "Please select who generated the opportunity.",
    jobType: "Please enter the other job type.",
    assignment: "Please select a valid team member.",
    create: "Unable to create opportunity. Please try again.",
    update: "Unable to update opportunity. Please try again.",
    opportunity: "Opportunity not found.",
    status: "This opportunity can no longer be edited.",
    permission: "You do not have permission to perform this action.",
    duplicateCustomer:
      "This customer appears to already exist in ServiceTitan. Search for the existing customer and select it before continuing.",
    customerLookup:
      "We could not verify the customer with ServiceTitan. Please try again.",
  };

  /* -------------------------------------------------------
     RENDER
  ------------------------------------------------------- */

  return (
    <section className="w-full min-w-0 max-w-[700px]">
      {state.error && (
        <div
          role="alert"
          className="mb-4 border border-[#f1caca] bg-[#fff5f5] px-3 py-2.5 text-xs font-normal text-[#b42318] lg:text-sm"
        >
          {errorMessages[state.error] ||
            "Something went wrong. Please try again."}
        </div>
      )}

      {cachedDuplicateCustomer && (
        <div
          role="alert"
          className="mb-4 flex flex-wrap items-center justify-between gap-3 border border-[#f1caca] bg-[#fff5f5] px-3 py-2.5 text-xs font-normal text-[#b42318] lg:text-sm"
        >
          <span>
            This customer appears to already exist in ServiceTitan. Select the
            existing customer to continue.
          </span>
          <button
            type="button"
            onClick={() => handleCustomerSelect(cachedDuplicateCustomer)}
            className="border border-[#b42318] px-3 py-1.5 font-semibold text-[#b42318] transition-colors hover:bg-[#b42318] hover:text-white"
          >
            Use existing customer
          </button>
        </div>
      )}

      <form
        action={formAction}
        onSubmit={handleSubmit}
        className="flex w-full min-w-0 flex-col gap-[9px]"
      >
        <input
          type="hidden"
          name="titanCustomerCacheVerified"
          value={titanCustomerCacheVerified ? "true" : "false"}
        />
        {/* OPPORTUNITY ID */}

        {isEdit && (
          <input type="hidden" name="opportunityId" value={opportunityId} />
        )}

        {/* LOCAL CUSTOMER ID */}

        <input
          type="hidden"
          name="customerId"
          value={values.customerId || ""}
        />

        {/* SERVICETITAN CUSTOMER ID */}

        <input
          type="hidden"
          name="stCustomerId"
          value={values.stCustomerId || ""}
        />

        {/* OPPORTUNITY DATE */}

        <DatePicker
          name="opportunityDate"
          label="Today's Date"
          value={values.opportunityDate}
          onChange={handleChange}
          required
          showRequiredIndicator={false}
        />

        {/* BUSINESS NAME / CUSTOMER SEARCH */}

        <CustomerSearch
          value={values.businessName}
          onChange={handleBusinessNameChange}
          onSelect={handleCustomerSelect}
        />

        {/* POC NAME */}

        <Input
          name="pocName"
          label="POC Name"
          value={values.pocName}
          onChange={handleChange}
        />

        {/* JOB TYPE */}

        <Input
          as="select"
          name="jobType"
          label="Job Type"
          value={values.jobType}
          onChange={handleChange}
        >
          {JOB_TYPE_OPTIONS.map((jobType) => (
            <option key={jobType} value={jobType}>
              {jobType}
            </option>
          ))}
        </Input>

        {values.jobType === "OTHER" && (
          <Input
            name="customJobType"
            label="Other Job Type"
            value={values.customJobType}
            onChange={handleChange}
            placeholder="Enter job type"
            required
            showRequiredIndicator={false}
          />
        )}

        <Input
          as="select"
          name="source"
          label="Who Generated?"
          value={values.source || ""}
          onChange={handleChange}
          required
          showRequiredIndicator={false}
          disabled={pending}
        >
          {LEAD_SOURCE_OPTIONS.map(({ value, label }) => (
            <option key={value} value={value}>{label}</option>
          ))}
        </Input>

        {/* EMAIL */}

        <Input
          name="email"
          label="Email"
          type="email"
          value={values.email}
          onChange={handleChange}
        />

        {/* TEXT MESSAGE NUMBER */}

        <Input
          name="textMessage"
          label="Text Message Number"
          value={values.textMessage}
          onChange={handleChange}
        />

        <Input
          as="textarea"
          name="note"
          label="Note"
          value={values.note}
          onChange={handleChange}
          rows={3}
        />

        <Input
          as="textarea"
          name="noteToSelf"
          label="Note to Self"
          value={values.noteToSelf}
          onChange={handleChange}
          rows={3}
        />

        {/* PHONE NUMBER */}

        <Input
          name="phone"
          label="Phone Number (If Different)"
          type="tel"
          inputMode="tel"
          value={formatUsPhoneNumber(values.phone)}
          onChange={(event) => {
            const value = event.target.value;

            const sanitizedValue = value.replace(/[^0-9+\-() ]/g, "");

            setValues((previous) => ({
              ...previous,
              phone: sanitizedValue,
            }));
          }}
        />

        {/* LOCATION */}

        <Input
          name="location"
          label="Location"
          value={values.location}
          onChange={handleChange}
        />

        {/* APPROXIMATE DOLLAR VALUE */}

        <Input
          label="Approximate Dollar Value"
          type="text"
          inputMode="decimal"
          value={formatDollarValue(values.value)}
          onChange={(event) => {
            const rawValue = event.target.value.replace(/,/g, "");

            // Allow numbers and a single decimal point.
            if (!/^\d*\.?\d*$/.test(rawValue)) return;

            setValues((previous) => ({
              ...previous,
              value: rawValue,
            }));
          }}
          required
          showRequiredIndicator={false}
        />

        {/* SUBMIT CLEAN DOLLAR VALUE */}

        <input type="hidden" name="value" value={values.value || ""} />

        {/* ASSIGNED TO */}

        {isAdmin ? (
          <Input
            as="select"
            name="assignedToId"
            label="Assigned To"
            value={values.assignedToId}
            onChange={handleChange}
            required
            showRequiredIndicator={false}
          >
            {assignmentUsers.map((item) => (
              <option key={item.id} value={item.id}>
                {item.id === user.id ? `${item.name} (You)` : item.name}
              </option>
            ))}
          </Input>
        ) : (
          <input type="hidden" name="assignedToId" value={user.id} />
        )}

        {/* FOLLOW-UP MODE */}

        <input
          type="hidden"
          name="followUpMode"
          value={values.followUpMode || "STANDARD"}
        />
        <div className="grid grid-cols-1 items-start gap-x-4 gap-y-2 py-1 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] sm:items-end">
          <div className="flex min-w-0 flex-col items-start gap-2">
          <Toggle
            checked={values.followUpMode === "STANDARD"}
            onChange={handleFollowUpModeChange}
            disabled={pending}
            label="Standard follow-up intervals"
          />
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-wide text-[#333]">
              {values.followUpMode === "STANDARD"
                ? "Standard Follow-up Intervals"
                : "Manual Follow-up"}
            </p>
            <p className="mt-1 text-xs leading-relaxed text-[#777]">
              {values.followUpMode === "STANDARD"
                ? "[24HRS / 36HRS / 1WK / 2WKS / 1MNTH]"
                : "Choose a date for the manual follow-up."}
            </p>
          </div>
          </div>
          <TimePicker name="followUpTime" label="Follow-up notification time (Pacific)" value={values.followUpTime || ""} onChange={handleChange} required disabled={pending} />
          {values.followUpMode === "MANUAL" && (
            <div className="sm:col-span-2">
            <DatePicker
              name="followUpDate"
              label="Select Follow-up Date"
              value={values.followUpDate || ""}
              min={
                [getEarliestManualFollowUpDate(), values.opportunityDate]
                  .filter(Boolean)
                  .sort()
                  .at(-1)
              }
              onChange={handleChange}
              required
              showRequiredIndicator={false}
              disabled={pending}
            />
            </div>
          )}
        </div>

        {/* SUBMIT BUTTON */}

        <button
          type="submit"
          disabled={pending}
          className="mt-0 flex h-[48px] w-full items-center justify-center rounded-none border border-[#111111] bg-[#111111] px-4 text-xs font-semibold uppercase tracking-[0.03em] text-white transition-colors hover:bg-[#333333] disabled:cursor-not-allowed disabled:opacity-60 lg:text-sm"
        >
          {pending
            ? isEdit
              ? "Updating..."
              : "Creating..."
            : isEdit
              ? "Update"
              : "Create"}
        </button>
      </form>
    </section>
  );
}
