"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import Input from "@/components/ui/input";

const EMPTY_VALUES = {
  name: "",
  title: "",
  role: "SALESPERSON",
  email: "",
  monthlyGoal: "",
  quarterlyGoal: "",
  annualGoal: "",
};

function prepareInitialValues(initialValues = {}) {
  return {
    ...EMPTY_VALUES,
    ...initialValues,
    monthlyGoal: initialValues.monthlyGoal ?? "",
    quarterlyGoal: initialValues.quarterlyGoal ?? "",
    annualGoal: initialValues.annualGoal ?? "",
  };
}

/* -------------------------------------------------------
   NUMBER FORMATTING
------------------------------------------------------- */

function formatNumberWithCommas(value) {
  if (value === null || value === undefined || value === "") return "";

  const rawValue = String(value).replace(/,/g, "");
  const [integerPart, decimalPart] = rawValue.split(".");

  const formattedInteger = integerPart.replace(/\B(?=(\d{3})+(?!\d))/g, ",");

  return decimalPart !== undefined
    ? `${formattedInteger}.${decimalPart}`
    : formattedInteger;
}

function sanitizeGoalValue(value) {
  return value.replace(/,/g, "");
}

const ERROR_MESSAGES = {
  permission: "You do not have permission to perform this action.",
  required: "Please complete all required fields.",
  email: "Please enter a valid email address.",
  role: "Please select a valid account role.",
  "last-admin": "At least one active admin account must remain.",
  goal: "Please enter valid sales goals.",
  "duplicate-email": "A user with this email address already exists.",
  create: "Unable to create the account. Please try again.",
  update: "Unable to update the profile. Please try again.",
  "invitation-email":
    "The profile was saved, but the invitation email could not be sent. Please try again.",
  "credential-reset-email":
    "Unable to send the username and password reset email. Please try again.",
  "not-found": "The account could not be found.",
  "not-eligible": "This account is not eligible for this action.",
};

/* -------------------------------------------------------
   NEW / EDIT SALESMAN
------------------------------------------------------- */

export default function NewEditSalesman({
  mode = "new",
  salesmanId = "",
  initialValues = {},
  onSubmit,
  onResendInvitation,
  canResendInvitation = false,
  onSendCredentialReset,
  canSendCredentialReset = false,
  onTerminate,
  onReactivate,
  canTerminate = false,
  canReactivate = false,
}) {
  const router = useRouter();

  const isEdit = mode === "edit";

  const [values, setValues] = useState(() =>
    prepareInitialValues(initialValues),
  );

  const [pending, setPending] = useState(false);
  const [resending, setResending] = useState(false);
  const [sendingCredentialReset, setSendingCredentialReset] = useState(false);
  const [accountActionPending, setAccountActionPending] = useState(false);

  const [createdSalesmanId, setCreatedSalesmanId] = useState("");
  const [feedback, setFeedback] = useState(null);

  const shouldShowResend = isEdit
    ? canResendInvitation
    : Boolean(createdSalesmanId);

  const targetSalesmanId = isEdit ? salesmanId : createdSalesmanId;

  /* -------------------------------------------------------
     HANDLE INPUT
  ------------------------------------------------------- */

  function handleChange(event) {
    const { name, value } = event.target;

    setValues((previous) => ({
      ...previous,
      [name]: value,
    }));

    setFeedback(null);
  }

  function handleGoalChange(name, value) {
    const sanitizedValue = sanitizeGoalValue(value);

    // Allow digits and only one decimal point
    if (!/^\d*\.?\d*$/.test(sanitizedValue)) {
      return;
    }

    setValues((previous) => ({
      ...previous,
      [name]: sanitizedValue,
    }));

    setFeedback(null);
  }

  /* -------------------------------------------------------
     SUBMIT
  ------------------------------------------------------- */

  async function handleSubmit(event) {
    event.preventDefault();

    if (
      !onSubmit ||
      pending ||
      resending ||
      sendingCredentialReset ||
      accountActionPending
    ) {
      return;
    }

    setPending(true);
    setFeedback(null);

    try {
      const result = await onSubmit({
        ...values,
        // Ensure goals are sent without formatting commas
        monthlyGoal: sanitizeGoalValue(values.monthlyGoal),
        quarterlyGoal: sanitizeGoalValue(values.quarterlyGoal),
        annualGoal: sanitizeGoalValue(values.annualGoal),
        salesmanId: isEdit ? salesmanId : undefined,
      });

      if (result?.error) {
        if (result.salesmanId) {
          setCreatedSalesmanId(result.salesmanId);
        }

        setFeedback({
          type: "error",
          message:
            result.message ||
            ERROR_MESSAGES[result.error] ||
            "Something went wrong. Please try again.",
        });

        if (result.error === "invitation-email" && isEdit) {
          router.refresh();
        }

        return;
      }

      if (result?.redirectTo) {
        router.push(result.redirectTo);
        router.refresh();
        return;
      }

      if (result?.success) {
        setCreatedSalesmanId("");

        setFeedback({
          type: "success",
          message:
            result.message ||
            (isEdit
              ? "Profile updated successfully."
              : "Salesman created and invitation email sent successfully."),
        });

        if (!isEdit) {
          setValues(EMPTY_VALUES);
        }
      }
    } catch (error) {
      console.error("Salesman form submission failed:", error);

      setFeedback({
        type: "error",
        message: "Something went wrong. Please try again.",
      });
    } finally {
      setPending(false);
    }
  }

  /* -------------------------------------------------------
     RESEND INVITATION
  ------------------------------------------------------- */

  async function handleResendInvitation() {
    if (
      !targetSalesmanId ||
      !onResendInvitation ||
      pending ||
      resending ||
      sendingCredentialReset ||
      accountActionPending
    ) {
      return;
    }

    setResending(true);
    setFeedback(null);

    try {
      const result = await onResendInvitation(targetSalesmanId);

      if (result?.error) {
        setFeedback({
          type: "error",
          message:
            ERROR_MESSAGES[result.error] ||
            "Unable to resend the invitation. Please try again.",
        });

        return;
      }

      if (result?.success) {
        if (!isEdit) {
          setCreatedSalesmanId("");
        }

        setFeedback({
          type: "success",
          message: result.message || "Invitation email sent successfully.",
        });

        router.refresh();
      }
    } catch (error) {
      console.error("Resend invitation failed:", error);

      setFeedback({
        type: "error",
        message: "Unable to resend the invitation. Please try again.",
      });
    } finally {
      setResending(false);
    }
  }

  async function handleSendCredentialReset() {
    if (
      !targetSalesmanId ||
      !onSendCredentialReset ||
      pending ||
      resending ||
      sendingCredentialReset ||
      accountActionPending
    ) {
      return;
    }

    if (
      !window.confirm(
        "Send this user an email with their username and a one-time password reset link?",
      )
    ) {
      return;
    }

    setSendingCredentialReset(true);
    setFeedback(null);

    try {
      const result = await onSendCredentialReset(targetSalesmanId);

      if (result?.error) {
        setFeedback({
          type: "error",
          message:
            ERROR_MESSAGES[result.error] ||
            "Unable to send the reset email. Please try again.",
        });
        return;
      }

      if (result?.success) {
        setFeedback({
          type: "success",
          message: result.message || "Reset instructions sent successfully.",
        });
      }
    } catch (error) {
      console.error("Credential reset email failed:", error);
      setFeedback({
        type: "error",
        message: "Unable to send the reset email. Please try again.",
      });
    } finally {
      setSendingCredentialReset(false);
    }
  }

  /* -------------------------------------------------------
     TERMINATE / REACTIVATE
  ------------------------------------------------------- */

  async function handleAccountAction(action, actionType) {
    if (
      !salesmanId ||
      !action ||
      pending ||
      resending ||
      sendingCredentialReset ||
      accountActionPending
    ) {
      return;
    }

    const confirmationMessage =
      actionType === "terminate"
        ? "Are you sure you want to terminate this salesperson? Their account will be deactivated, but all existing data will be preserved."
        : "Are you sure you want to reactivate this salesperson's account?";

    if (!window.confirm(confirmationMessage)) {
      return;
    }

    setAccountActionPending(true);
    setFeedback(null);

    try {
      const result = await action(salesmanId);

      if (result?.error) {
        setFeedback({
          type: "error",
          message:
            ERROR_MESSAGES[result.error] ||
            "Unable to update the account status.",
        });

        return;
      }

      if (result?.success) {
        setFeedback({
          type: "success",
          message: result.message || "Account status updated successfully.",
        });

        router.refresh();
      }
    } catch (error) {
      console.error("Account status action failed:", error);

      setFeedback({
        type: "error",
        message: "Unable to update the account status.",
      });
    } finally {
      setAccountActionPending(false);
    }
  }

  /* -------------------------------------------------------
     RENDER
  ------------------------------------------------------- */

  return (
    <section className="w-full max-w-[700px]">
      <form onSubmit={handleSubmit} className="flex w-full flex-col gap-[9px]">
        {isEdit && <input type="hidden" name="salesmanId" value={salesmanId} />}

        {/* NAME */}

        <Input
          name="name"
          label="Name"
          type="text"
          value={values.name}
          onChange={handleChange}
          required
        />

        {/* TITLE */}

        <Input
          name="title"
          label="Title"
          type="text"
          value={values.title}
          onChange={handleChange}
        />

        {/* ROLE */}

        <Input
          as="select"
          name="role"
          label="Role"
          value={values.role}
          onChange={handleChange}
          required
        >
          <option value="SALESPERSON">Salesperson</option>
          <option value="ADMIN">Admin</option>
        </Input>

        {/* EMAIL */}

        <Input
          name="email"
          label="Email"
          type="email"
          value={values.email}
          onChange={handleChange}
          required
        />

        {/* MONTHLY GOAL */}

        <Input
          name="monthlyGoal"
          label="Monthly Goal"
          type="text"
          inputMode="decimal"
          value={formatNumberWithCommas(values.monthlyGoal)}
          onChange={(event) =>
            handleGoalChange("monthlyGoal", event.target.value)
          }
        />

        {/* QUARTERLY GOAL */}

        <Input
          name="quarterlyGoal"
          label="Quarterly Goal"
          type="text"
          inputMode="decimal"
          value={formatNumberWithCommas(values.quarterlyGoal)}
          onChange={(event) =>
            handleGoalChange("quarterlyGoal", event.target.value)
          }
        />

        {/* ANNUAL GOAL */}

        <Input
          name="annualGoal"
          label="Annual Goal"
          type="text"
          inputMode="decimal"
          value={formatNumberWithCommas(values.annualGoal)}
          onChange={(event) =>
            handleGoalChange("annualGoal", event.target.value)
          }
        />

        {/* FEEDBACK */}

        {feedback && (
          <p
            role={feedback.type === "error" ? "alert" : "status"}
            aria-live="polite"
            className={[
              "mt-2 text-sm leading-6",
              feedback.type === "success" ? "text-green-700" : "text-red-600",
            ].join(" ")}
          >
            {feedback.message}
          </p>
        )}

        {/* SUBMIT */}

        <button
          type="submit"
          disabled={pending || resending || sendingCredentialReset || accountActionPending}
          className={[
            "mt-0 flex h-[48px] w-full items-center justify-center",
            "rounded-none border border-[#111111] bg-[#111111] px-4",
            "text-xs font-semibold uppercase tracking-[0.03em] text-white",
            "transition-colors hover:bg-[#333333]",
            "disabled:cursor-not-allowed disabled:opacity-60",
            "lg:text-sm",
          ].join(" ")}
        >
          {pending
            ? isEdit
              ? "Updating..."
              : "Saving & Sending Invitation..."
            : isEdit
              ? "Update"
              : "Save & Invite"}
        </button>

        {/* RESEND INVITATION */}

        {shouldShowResend && (
          <button
            type="button"
            onClick={handleResendInvitation}
            disabled={pending || resending || sendingCredentialReset || accountActionPending}
            className={[
              "flex h-[48px] w-full items-center justify-center",
              "rounded-none border border-[#111111] bg-white px-4",
              "text-xs font-semibold uppercase tracking-[0.03em] text-black",
              "transition-colors hover:bg-neutral-100",
              "disabled:cursor-not-allowed disabled:opacity-60",
            ].join(" ")}
          >
            {resending ? "Resending Invitation..." : "Resend Invitation"}
          </button>
        )}

        {isEdit && canSendCredentialReset && (
          <button
            type="button"
            onClick={handleSendCredentialReset}
            disabled={pending || resending || sendingCredentialReset || accountActionPending}
            className={[
              "flex h-[48px] w-full items-center justify-center",
              "rounded-none border border-[#111111] bg-white px-4",
              "text-xs font-semibold uppercase tracking-[0.03em] text-black",
              "transition-colors hover:bg-neutral-100",
              "disabled:cursor-not-allowed disabled:opacity-60",
            ].join(" ")}
          >
            {sendingCredentialReset
              ? "Sending Reset Email..."
              : "Send Username & Password Reset Email"}
          </button>
        )}

        {/* TERMINATE */}

        {canTerminate && (
          <button
            type="button"
            onClick={() => handleAccountAction(onTerminate, "terminate")}
            disabled={pending || resending || sendingCredentialReset || accountActionPending}
            className={[
              "mt-3 flex h-[48px] w-full items-center justify-center",
              "rounded-none border border-red-600 bg-white px-4",
              "text-xs font-semibold uppercase tracking-[0.03em] text-red-600",
              "transition-colors hover:bg-red-50",
              "disabled:cursor-not-allowed disabled:opacity-60",
            ].join(" ")}
          >
            {accountActionPending ? "Processing..." : "Terminate Salesperson"}
          </button>
        )}

        {/* REACTIVATE */}

        {canReactivate && (
          <button
            type="button"
            onClick={() => handleAccountAction(onReactivate, "reactivate")}
            disabled={pending || resending || sendingCredentialReset || accountActionPending}
            className={[
              "mt-3 flex h-[48px] w-full items-center justify-center",
              "rounded-none border border-green-700 bg-white px-4",
              "text-xs font-semibold uppercase tracking-[0.03em] text-green-700",
              "transition-colors hover:bg-green-50",
              "disabled:cursor-not-allowed disabled:opacity-60",
            ].join(" ")}
          >
            {accountActionPending ? "Processing..." : "Reactivate Salesperson"}
          </button>
        )}
      </form>
    </section>
  );
}
