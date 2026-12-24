"use client";

import { useState, useTransition } from "react";
import Input from "@/components/ui/input";
import { DiamondProgress } from "@/components/ui/diamond-progress";
import { requestPasswordReset } from "@/app/forgot-password/actions";

export default function ForgotPasswordForm() {
  const [identifier, setIdentifier] = useState("");
  const [feedback, setFeedback] = useState(null);
  const [isPending, startTransition] = useTransition();

  function handleSubmit(event) {
    event.preventDefault();
    setFeedback(null);

    startTransition(async () => {
      try {
        const result = await requestPasswordReset({ identifier });
        setFeedback({ type: "success", message: result.message });
      } catch (error) {
        console.error("Password reset request submission failed:", error);
        setFeedback({
          type: "error",
          message: "Unable to process your request right now. Please try again.",
        });
      }
    });
  }

  return (
    <form onSubmit={handleSubmit} className="mt-6 flex w-full flex-col gap-[7px]">
      {feedback && (
        <p
          role={feedback.type === "error" ? "alert" : "status"}
          aria-live="polite"
          className={`mb-3 text-sm leading-6 ${
            feedback.type === "success" ? "text-neutral-700" : "text-red-600"
          }`}
        >
          {feedback.message}
        </p>
      )}

      <Input
        variant="plain"
        id="identifier"
        name="identifier"
        type="text"
        placeholder="email address or username"
        autoComplete="username"
        aria-label="Email address or username"
        value={identifier}
        onChange={(event) => setIdentifier(event.target.value)}
        maxLength={254}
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
        {isPending ? "Sending..." : "Send Reset Link"}
      </button>
    </form>
  );
}
