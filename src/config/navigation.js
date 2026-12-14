
const primaryNavigation = {
  admin: [
    { label: "DASHBOARD", href: "/admin", type: "primary" },
    { label: "REPORT", href: "/admin/reports", type: "primary" },
    {
      label: "MY PROFILE",
      href: "/admin/profile",
      type: "primary",
    },
    { label: "MY OPPORTUNITIES", href: "/admin/opportunities", type: "primary" },
    {
      label: "NEW OPPORTUNITY",
      href: "/admin/opportunities/new",
      type: "primary",
    },
  ],

  salesperson: [
    { label: "DASHBOARD", href: "/salesperson", type: "primary" },
    {
      label: "REPORT",
      href: "/salesperson/reports",
      type: "primary",
    },
    {
      label: "MY PROFILE",
      href: "/salesperson/profile",
      type: "primary",
    },
    {
      label: "MY OPPORTUNITIES",
      href: "/salesperson/opportunities",
      type: "primary",
    },
    {
      label: "NEW OPPORTUNITY",
      href: "/salesperson/opportunities/new",
      type: "primary",
    },
  ],
};

// ============================================
// EXTERNAL NAVIGATION
// ============================================

const techTrackerLink = {
  label: "Tech Tracker",
  href: "https://advancedtechtracker.com/",
  type: "secondary",
  external: true,
};

// ============================================
// NAVIGATION CONFIGURATION
// ============================================

export function getNavigation(role = "salesperson", userId = null) {
  const normalizedRole =
    String(role).toLowerCase() === "admin" ? "admin" : "salesperson";

  const secondaryItems = [
    ...(normalizedRole === "admin"
      ? [
          {
            label: "New Salesman",
            href: "/admin/salesmen/new",
            type: "secondary",
          },
        ]
      : []),
    {
      label: "Settings",
      href:
        normalizedRole === "admin"
          ? "/admin/settings"
          : "/salesperson/settings",
      type: "secondary",
    },

    techTrackerLink,

    {
      label: "Logout",
      href: null,
      action: "logout",
      type: "secondary",
    },
  ];

  const profileHref = userId
    ? normalizedRole === "admin"
      ? `/admin/salesmen/${userId}`
      : `/salesperson/salesmen/${userId}`
    : normalizedRole === "admin"
      ? "/admin/profile"
      : "/salesperson/profile";

  const primaryItems = primaryNavigation[normalizedRole].map((item) =>
    item.label === "MY PROFILE" ? { ...item, href: profileHref } : item,
  );

  return [...primaryItems, ...secondaryItems];
}
