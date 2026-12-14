"use client";

import { useState } from "react";
import Breadcrumbs from "@/components/ui/breadcrumbs";
import PageTagline from "@/components/ui/page-tagline";

const ADMIN_SECTIONS = [
  {
    title: "Create and assign an opportunity",
    paragraphs: [
      "Open New Opportunity. The opportunity date and approximate dollar value are required. Add the customer, job type, and any contact details that will help the salesperson follow up.",
    ],
    bullets: [
      "Search Business Name and select the correct customer from the results. Review the displayed customer details before continuing.",
      "Avoid creating duplicate customer profiles. If the search results are unclear, verify the customer record before creating a new one.",
      "Choose yourself or an active salesperson in Assigned To.",
    ],
    note: "Lead source and commission eligibility must follow company policy. Admins should confirm the appropriate classification, especially for existing or returning customers.",
  },
  {
    title: "Edit and close opportunities",
    paragraphs: [
      "Only Open opportunities can be edited. Admins can edit any opportunity and change its assignee. Salespeople can manage only opportunities assigned to them. Editing preserves the original lead source.",
    ],
    bullets: [
      "Choose Won to close successfully. You can enter a ServiceTitan job ID; when supplied, the app attempts to match and automatically assign that job using the saved sales configuration.",
      "Choose Lost to record an unsuccessful close.",
      "Choose Schedule Reopen and set a future date to save the Scheduled to Reopen status and date. A closing note is optional.",
      "Closing an opportunity deactivates its pending follow-ups.",
    ],
    note: "Schedule Reopen records the selected date, but the app does not reopen the opportunity automatically. An Admin must handle it separately when it is due.",
  },
  {
    title: "Follow-up schedules and reminder emails",
    paragraphs: [
      "If Follow-up Date is blank when creating an opportunity, the app creates five standard items: 24 hours (email), 36 hours (text), 1 week (email), 2 weeks (call), and 1 month (call). If you enter a date, it creates one manual call follow-up instead.",
    ],
    bullets: [
      "On an Open opportunity, the assigned salesperson or an Admin can switch between Standard and Manual follow-up.",
      "Standard mode activates the five intervals and deactivates a pending manual item. Manual mode asks for one future date at 7:30 AM and deactivates pending standard items.",
      "Due follow-ups are processed into reminder emails for the assigned salesperson’s account email. The 36-hour text and call entries describe the suggested customer contact action; the app does not send SMS messages.",
      "Admins can update the message templates from Settings > Email Template, preview their changes, and send a test email. If no active custom template is available, the app uses its built-in message.",
    ],
    note: "For reminder emails, the assigned salesperson needs an active account and a valid email address.",
  },
  {
    title: "Invite salespeople and set goals",
    paragraphs: [
      "Admins can add a team member from New Salesman by entering their name and email. Title and monthly, quarterly, and annual production goals can also be set there.",
    ],
    bullets: [
      "The app creates an invited account and emails a registration link. The invitee uses it to choose a username and password; after registration, the account becomes active.",
      "If an invitation is missed, open the invited salesperson’s record and resend it while the account is still eligible.",
      "Production goals appear in dashboard/profile performance metrics. They are separate from the commission rule’s $25,000 self-generated monthly threshold.",
    ],
  },
  {
    title: "Assign completed ServiceTitan jobs",
    paragraphs: [
      "Settings > Sales lists completed ServiceTitan jobs and the assignment saved for each job. Use Configure Assignment on a card to set its lead source, salesperson, and commission estimate.",
    ],
    bullets: [
      "Use Auto Assigned to review automatic job assignments, Source Assigned and Salesman Assigned to review those assignments, Unassigned to find jobs without a salesperson, or All to see every job.",
      "When a Won opportunity includes a Titan job ID, the app attempts to apply the automatic assignment rules. Review the result here and correct it if needed.",
      "The Revenue page uses the saved salesperson, source, and commission estimate for each matching job.",
    ],
  },
  {
    title: "Assign ServiceTitan estimates",
    paragraphs: [
      "Settings > Estimate Configuration shows estimates created in the last 90 days. Configure Assignment to save a source, salesperson, and commission estimate.",
    ],
    bullets: [
      "Use Source Assigned, Salesman Assigned, Unassigned, and All to filter the estimate list.",
      "Saved estimate assignments are used by pipeline and follow-up views.",
    ],
  },
  {
    title: "Reports and commission rules",
    paragraphs: [
      "The admin dashboard summarizes team performance. Reports can be generated for a date range, report type, and salesperson, then exported as PDF or Excel or shared by email.",
    ],
    bullets: [
      "The current Commission Rule page describes 5% on self-generated new-business revenue above the $25,000 monthly goal.",
      "Once the self-generated goal is met, the page describes a 0.5% payout on company-generated or existing-business revenue. Service agreements use their separate fixed payout tiers.",
      "Confirm the approved lead source before finalizing a job assignment or commission estimate. Refer to company policy when a customer’s status is unclear.",
    ],
  },
  {
    title: "Cache, scheduled reports, and backups",
    paragraphs: [
      "If information appears out of date, Admins can use Settings > API Cache to refresh it. The previous data stays available if a refresh cannot be completed.",
    ],
    bullets: [
      "Use the matching Reset & Refresh button for customer, job, or estimate information.",
      "Scheduled Report and Backup and Restore currently display Coming Soon and are not available yet.",
    ],
  },
];

const SALESPERSON_SECTIONS = [
  {
    title: "Create and view your opportunities",
    paragraphs: [
      "Use New Opportunity to create a lead. Opportunity date and approximate dollar value are required. Salesperson-created opportunities are assigned to you automatically; the My Opportunities page shows only records assigned to your account.",
    ],
    bullets: [
      "Search for the customer by business name and select the correct existing result. Review the details before continuing.",
      "If no clear match appears, do not assume the customer is new. Ask an Admin to verify before creating a new customer profile.",
    ],
    note: "Lead source and commission eligibility are confirmed under company policy. Ask an Admin when a customer is existing or returning, or when the correct source is unclear.",
  },
  {
    title: "Edit or close an opportunity",
    paragraphs: [
      "You can edit or close an Open opportunity assigned to you. Closed opportunities cannot be edited through the normal edit form.",
    ],
    bullets: [
      "Choose Won or Lost to close it, or Schedule Reopen and select a future date. A note is optional.",
      "When closing as Won, you may provide the ServiceTitan job ID if you have it.",
      "Closing deactivates pending follow-ups.",
    ],
    note: "Schedule Reopen saves a status and date, but automatic reopening is not currently implemented. Contact an Admin when the opportunity is ready to be reopened.",
  },
  {
    title: "Follow-ups and reminder emails",
    paragraphs: [
      "A blank Follow-up Date creates five standard follow-ups at 24 hours, 36 hours, 1 week, 2 weeks, and 1 month. Entering a date creates one manual call follow-up, scheduled for 7:30 AM.",
    ],
    bullets: [
      "On an Open opportunity assigned to you, switch between Standard and Manual mode. Switching modes replaces the active pending schedule.",
      "When a follow-up becomes due, the scheduled service emails a reminder to your account email. Text and call labels are suggested customer contact actions; they are not SMS messages sent by the app.",
      "If a reminder is missing, check that your account email is correct and contact an Admin.",
    ],
  },
  {
    title: "Dashboard, pipeline, revenue, and reports",
    paragraphs: [
      "Your dashboard focuses on your own performance. Pipeline displays estimates and follow-ups; Revenue shows completed jobs assigned to you. The report page generates your salesperson report for the selected date range.",
    ],
    bullets: [
      "Use the date filter to change the reporting period.",
    ],
  },
  {
    title: "Goals and commission",
    paragraphs: [
      "Your monthly, quarterly, and annual production goals are set by an Admin and appear in your profile and performance views.",
    ],
    bullets: [
      "The Commission Rule page explains the current 5% self-generated rate above the $25,000 monthly goal and the 0.5% company/existing-business rule after the self-generated goal is met.",
      "If you are unsure which commission category applies to a customer or opportunity, ask an Admin. The approved source classification determines eligibility.",
    ],
  },
  {
    title: "Profile and settings",
    paragraphs: [
      "My Profile lets you review your personal and account information. Settings provides the commission rule, your own opportunities, and API cache status.",
    ],
    bullets: [
      "You can use API Cache to refresh application data if information appears out of date.",
    ],
  },
];

function DocumentationAccordion({ section, isOpen, onToggle }) {
  return (
    <section className="border-t border-[#d5d5d5] last:border-b">
      <button
        type="button"
        aria-expanded={isOpen}
        onClick={onToggle}
        className="flex w-full items-center justify-between gap-6 py-5 text-left"
      >
        <span className="text-sm font-bold uppercase tracking-wide text-black sm:text-base">
          {section.title}
        </span>
        <span className="shrink-0 text-2xl font-light leading-none text-black" aria-hidden="true">
          {isOpen ? "−" : "+"}
        </span>
      </button>
      {isOpen && (
        <div className="space-y-4 pb-6 text-sm leading-6 text-neutral-800">
          {section.paragraphs?.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
          {section.bullets?.length > 0 && (
            <ul className="list-disc space-y-2 pl-5">
              {section.bullets.map((item) => <li key={item}>{item}</li>)}
            </ul>
          )}
          {section.note && (
            <p className="border-l-2 border-[#d5d5d5] pl-4 text-[#666]">{section.note}</p>
          )}
        </div>
      )}
    </section>
  );
}

export default function DocumentationContent({ role = "ADMIN" }) {
  const isAdmin = role === "ADMIN";
  const sections = isAdmin ? ADMIN_SECTIONS : SALESPERSON_SECTIONS;
  const homeHref = isAdmin ? "/admin" : "/salesperson";
  const settingsHref = isAdmin ? "/admin/settings" : "/salesperson/settings";
  const [openIndex, setOpenIndex] = useState(0);

  return (
    <div className="flex min-h-full w-full flex-col space-y-5">
      <Breadcrumbs
        items={[
          { label: "Sales Tracker", href: homeHref },
          { label: "Settings", href: settingsHref },
        ]}
        currentPage="Documentation"
      />
      <main className="w-full flex-1">
        <header className="mb-4 border-l-2 border-[#d5d5d5] pl-4">
          <h1 className="text-sm font-bold uppercase tracking-wide text-black">Sales Tracker Guide</h1>
          <p className="mt-1 text-sm text-[#777]">
            {isAdmin
              ? "Opportunity workflows, team administration, assignments, reports, and commission rules."
              : "A guide to your opportunities, follow-ups, performance, and account."}
          </p>
        </header>
        <div>
          {sections.map((section, index) => (
            <DocumentationAccordion
              key={section.title}
              section={section}
              isOpen={openIndex === index}
              onToggle={() => setOpenIndex((current) => current === index ? -1 : index)}
            />
          ))}
        </div>
      </main>
      <PageTagline>Iron sharpens iron, as one man sharpens another.</PageTagline>
    </div>
  );
}
