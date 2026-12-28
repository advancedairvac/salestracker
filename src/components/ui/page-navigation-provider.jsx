"use client";

import { createContext, useContext, useTransition } from "react";
import { useRouter } from "next/navigation";
import LoadingOverlay from "@/components/ui/loading-overlay";

const PageNavigationContext = createContext(null);

export function PageNavigationProvider({ children }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  function push(href, options) {
    startTransition(() => {
      router.push(href, options);
    });
  }

  return (
    <PageNavigationContext.Provider value={{ push }}>
      {children}
      {pending && <LoadingOverlay label="Loading results" />}
    </PageNavigationContext.Provider>
  );
}

export function usePageNavigation() {
  const navigation = useContext(PageNavigationContext);
  if (!navigation) throw new Error("PageNavigationProvider is required");
  return navigation;
}
