"use client";

import { createContext, useContext, useEffect, useState } from "react";
import LoadingOverlay from "@/components/ui/loading-overlay";

const LoginPendingContext = createContext(false);

export default function LoginForm({ children, className }) {
  const [pending, setPending] = useState(false);

  useEffect(() => {
    function resetPending() {
      setPending(false);
    }
    window.addEventListener("pageshow", resetPending);
    return () => window.removeEventListener("pageshow", resetPending);
  }, []);

  return (
    <LoginPendingContext.Provider value={pending}>
      <form action="/api/auth/login" method="post" onSubmit={() => setPending(true)} className={className}>
        {children}
      </form>
    </LoginPendingContext.Provider>
  );
}

export function LoginSubmit({ className }) {
  const pending = useContext(LoginPendingContext);
  return (
    <button type="submit" disabled={pending} className={className}>
      {pending && <LoadingOverlay label="Logging in" />}
      {pending ? "Logging in…" : "Log In"}
    </button>
  );
}
