"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";

const ADMIN_PAGES = [
  { label: "In The Pipeline", href: "/admin/pipeline" },
  { label: "Sales Revenue", href: "/admin/sales-revenue" },
  { label: "Salesman Management", href: "/admin/settings/salesman-management" },
  { label: "Opportunity Management", href: "/admin/settings/opportunity-management" },
  { label: "Sales Configuration", href: "/admin/settings/sales-configuration" },
  { label: "Estimate Configuration", href: "/admin/settings/estimate-configuration" },
  { label: "Email Templates", href: "/admin/settings/email-templates" },
  { label: "Scheduled Reports", href: "/admin/settings/scheduled-report" },
  { label: "Backup and Restore", href: "/admin/settings/backup-restore" },
  { label: "API Cache", href: "/admin/settings/api-cache" },
  { label: "Commission Rule", href: "/admin/settings/commission-rule" },
  { label: "Documentation", href: "/admin/settings/documentation" },
];

const SALESPERSON_PAGES = [
  { label: "In The Pipeline", href: "/salesperson/pipeline" },
  { label: "Sales Revenue", href: "/salesperson/sales-revenue" },
  { label: "Commission Rule", href: "/salesperson/settings/commission-rule" },
  { label: "API Cache", href: "/salesperson/settings/api-cache" },
  { label: "Documentation", href: "/salesperson/settings/documentation" },
];

export default function MobileSearchPanel({ open, role = "salesperson", user = null, onClose }) {
  const [query, setQuery] = useState("");
  const inputRef = useRef(null);
  const isAdmin = String(role).toLowerCase() === "admin";

  const pages = useMemo(
    () => [
      ...(isAdmin
        ? [
            { label: "Dashboard", href: "/admin" },
            { label: "Report", href: "/admin/reports" },
            { label: "My Profile", href: user?.id ? `/admin/salesmen/${user.id}` : "/admin/profile" },
            { label: "My Opportunities", href: "/admin/opportunities" },
            { label: "New Salesman", href: "/admin/salesmen/new" },
            { label: "New Opportunity", href: "/admin/opportunities/new" },
          ]
        : [
            { label: "Dashboard", href: "/salesperson" },
            { label: "Report", href: "/salesperson/reports" },
            { label: "My Profile", href: user?.id ? `/salesperson/salesmen/${user.id}` : "/salesperson/profile" },
            { label: "My Opportunities", href: "/salesperson/opportunities" },
            { label: "New Opportunity", href: "/salesperson/opportunities/new" },
          ]),
      ...(isAdmin ? ADMIN_PAGES : SALESPERSON_PAGES),
    ],
    [isAdmin, user?.id],
  );

  const results = query.trim()
    ? pages.filter((page) => page.label.toLowerCase().includes(query.trim().toLowerCase()))
    : [];

  useEffect(() => {
    if (!open) {
      setQuery("");
      return undefined;
    }

    const previousOverflow = document.body.style.overflow;
    const focusTimer = window.setTimeout(() => inputRef.current?.focus(), 80);

    function handleKeyDown(event) {
      if (event.key === "Escape") onClose();
    }

    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      window.clearTimeout(focusTimer);
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, onClose]);

  return (
    <div
      className={`fixed inset-0 z-[60] md:hidden ${open ? "visible" : "invisible pointer-events-none"}`}
      aria-hidden={!open}
    >
      <button
        type="button"
        tabIndex={open ? 0 : -1}
        aria-label="Close search"
        onClick={onClose}
        className={`absolute inset-0 bg-black/40 transition-opacity duration-300 ${open ? "opacity-100" : "opacity-0"}`}
      />

      <aside
        id="mobile-global-search-panel"
        role="dialog"
        aria-modal={open ? "true" : undefined}
        aria-label="Search pages"
        inert={!open}
        className={`absolute inset-y-0 right-0 flex w-[min(82vw,380px)] flex-col bg-white shadow-xl transition-transform duration-300 ease-out ${open ? "translate-x-0" : "translate-x-full"}`}
      >
        <div className="flex h-[72px] shrink-0 items-center gap-3 px-5">
          <label htmlFor="mobile-global-search" className="sr-only">Search pages</label>
          <input
            ref={inputRef}
            id="mobile-global-search"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search..."
            className="h-full min-w-0 flex-1 border-0 border-b border-neutral-200 bg-transparent text-base text-black outline-none placeholder:text-neutral-500 focus:border-neutral-300"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            className="flex size-9 shrink-0 items-center justify-center text-3xl font-light leading-none text-black"
          >
            ×
          </button>
        </div>

        {query.trim() && (
          <div className="min-h-0 flex-1 overflow-y-auto px-5 py-3">
            {results.length ? (
              <ul className="divide-y divide-neutral-200">
                {results.map((page) => (
                  <li key={page.href}>
                    <Link
                      href={page.href}
                      onClick={onClose}
                      className="block py-4 text-sm font-medium text-neutral-900 hover:text-[#005cb9]"
                    >
                      {page.label}
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="py-4 text-sm text-neutral-500">No matching pages found.</p>
            )}
          </div>
        )}
      </aside>
    </div>
  );
}
