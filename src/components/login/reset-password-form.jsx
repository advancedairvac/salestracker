"use client";

import Link from "@/components/ui/navigation-link";
import { useState, useTransition } from "react";
import Input from "@/components/ui/input";
import { DiamondProgress } from "@/components/ui/diamond-progress";
import { resetPassword } from "@/app/forgot-password/actions";

const ERROR_MESSAGES = {
  "invalid-token": "This reset link is invalid, expired, or has already been used.",
  "password-length": "Your password must be at least 4 characters long.",
  "password-match": "The passwords do not match.",
  server: "Unable to reset your password right now. Please try again.",
};

export default function ResetPasswordForm({ token }) {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [feedback, setFeedback] = useState(null);
  const [isPending, startTransition] = useTransition();

  function handleSubmit(event) {
    event.preventDefault();
    setFeedback(null);

    startTransition(async () => {
      try {
        const result = await resetPassword({ token, password, confirmPassword });

        if (result.error) {
          setFeedback({
            type: "error",
            message: ERROR_MESSAGES[result.error] || ERROR_MESSAGES.server,
          });
          return;
        }

        setFeedback({
          type: "success",
          message: "Your password has been updated. You can now log in.",
        });
        setPassword("");
        setConfirmPassword("");
      } catch (error) {
        console.error("Password reset form submission failed:", error);
        setFeedback({ type: "error", message: ERROR_MESSAGES.server });
      }
    });
  }

  if (feedback?.type === "success") {
    return (
      <div className="mt-6">
        <p role="status" className="text-sm leading-6 text-neutral-700">
          {feedback.message}
        </p>
        <Link
          href="/login"
          className="mt-5 flex min-h-[38px] w-full items-center justify-center border border-black bg-black px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-neutral-800"
        >
          Return to Login
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="mt-6 flex w-full flex-col gap-[7px]">
      {feedback && (
        <p role="alert" aria-live="polite" className="mb-3 text-sm text-red-600">
          {feedback.message}
        </p>
      )}

      <Input
        variant="plain"
        id="password"
        name="password"
        type="password"
        placeholder="new password"
        autoComplete="new-password"
        aria-label="New password"
        value={password}
        onChange={(event) => setPassword(event.target.value)}
        minLength={4}
        required
        disabled={isPending}
        className="!min-h-[42px] !border-black !px-3 !py-2 placeholder:text-black focus:outline-none focus:ring-0"
      />

      <Input
        variant="plain"
        id="confirm-password"
        name="confirmPassword"
        type="password"
        placeholder="confirm new password"
        autoComplete="new-password"
        aria-label="Confirm new password"
        value={confirmPassword}
        onChange={(event) => setConfirmPassword(event.target.value)}
        minLength={4}
        required
        disabled={isPending}
        className="!min-h-[42px] !border-black !px-3 !py-2 placeholder:text-black focus:outline-none focus:ring-0"
      />

      <button
        type="submit"
        disabled={isPending}
        className="mt-4 flex min-h-[38px] w-full items-center justify-center rounded-none border border-black bg-black px-4 py-2 text-sm font-semibold text-white transition-colors duration-200 hover:bg-neutral-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isPending && <DiamondProgress className="mr-2 h-4 w-7" />}
        {isPending ? "Updating Password..." : "Update Password"}
      </button>
    </form>
  );
}
