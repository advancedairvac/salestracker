"use client";

import Link from "@/components/ui/navigation-link";
import { useCallback, useState } from "react";
import SvgIcon from "@/components/icons/svg-icons";
import MobileSearchPanel from "@/components/layout/mobile-search-panel";

export default function AppHeader({
  role = "salesperson",
  user = null,
  onMenuClick,
  menuOpen = false,
  editHref = null,
}) {
  const [searchOpen, setSearchOpen] = useState(false);
  const logoHref =
    String(role).toLowerCase() === "admin" ? "/admin" : "/salesperson";

  const closeSearch = useCallback(() => setSearchOpen(false), []);

  function toggleSearch() {
    if (menuOpen) onMenuClick?.();
    setSearchOpen((open) => !open);
  }

  function toggleMenu() {
    setSearchOpen(false);
    onMenuClick?.();
  }

  // ============================================
  // USER INITIALS
  // ============================================

  const getInitials = (name) => {
    if (!name || typeof name !== "string") return "U";

    const words = name.trim().split(/\s+/).filter(Boolean);

    if (!words.length) return "U";

    if (words.length === 1) {
      return words[0].charAt(0).toUpperCase();
    }

    return (
      words[0].charAt(0) + words[words.length - 1].charAt(0)
    ).toUpperCase();
  };

  const initials = getInitials(user?.name);

  // ============================================
  // HEADER
  // ============================================

  return (
    <header className="fixed inset-x-0 top-0 z-40 flex h-16 w-full items-center justify-between border-b border-neutral-200 bg-white px-5 md:hidden">
      {/* LOGO */}

      <Link
        href={logoHref}
        aria-label="Sales Tracker home"
        className="flex shrink-0 items-center"
      >
        <SvgIcon name="logo" className="h-auto w-[95px]" />
      </Link>

      {/* RIGHT ACTIONS */}

      <div className="flex items-center gap-3">
        {/* EDIT */}

        {editHref && (
          <Link
            href={editHref}
            className="inline-flex h-9 items-center justify-center border-0 bg-transparent px-2 text-xs font-semibold tracking-wide text-neutral-900 transition-colors hover:text-neutral-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
          >
            EDIT
          </Link>
        )}

        {/* SEARCH */}

        <button
          type="button"
          onClick={toggleSearch}
          aria-label={searchOpen ? "Close search" : "Open search"}
          aria-expanded={searchOpen}
          aria-controls="mobile-global-search-panel"
          className="flex size-9 shrink-0 items-center justify-center text-neutral-900 transition-colors hover:bg-neutral-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
        >
          <SvgIcon name="search" className="h-5 w-5" />
        </button>

        {/* USER BADGE */}

        <span
          aria-label={`${user?.name || "User"} account`}
          title={user?.name || "User"}
          className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-black text-[11px] font-medium uppercase text-white"
        >
          {initials}
        </span>

        {/* HAMBURGER - FAR RIGHT */}

        <button
          type="button"
          onClick={toggleMenu}
          aria-label={menuOpen ? "Close navigation" : "Open navigation"}
          aria-expanded={menuOpen}
          aria-controls="mobile-navigation"
          className="flex size-10 shrink-0 items-center justify-center text-neutral-900 transition-colors hover:bg-neutral-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
        >
          {menuOpen ? (
            <span aria-hidden="true" className="text-2xl leading-none">
              ×
            </span>
          ) : (
            <SvgIcon name="hamburger" className="h-7 w-6" />
          )}
        </button>
      </div>

      <MobileSearchPanel
        open={searchOpen}
        role={role}
        user={user}
        onClose={closeSearch}
      />
    </header>
  );
}
