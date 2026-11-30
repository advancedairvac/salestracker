import { redirect } from "next/navigation";

import { getAuthenticatedUser } from "@/lib/auth";
import Breadcrumbs from "@/components/ui/breadcrumbs";
import PageTagline from "@/components/ui/page-tagline";

export const metadata = {
  title: "Commission Rule | Sales Tracker",
};

const commissionCategories = [
  {
    eyebrow: "Self-generated new business",
    rate: "5%",
    description:
      "For new-business opportunities originated and closed by the salesperson.",
    details: [
      { label: "Monthly goal", value: "$25,000" },
      { label: "Goal amount", value: "Not commissionable" },
      { label: "Eligible revenue", value: "Only the amount above the monthly goal" },
    ],
  },
  {
    eyebrow: "Company-generated or existing business",
    rate: "0.5%",
    description:
      "For company-provided leads and existing-account sales, including account penetration.",
    details: [
      { label: "Unlock condition", value: "$25,000 in self-generated new business this month" },
      { label: "Below the goal", value: "$0 commission" },
      { label: "Once the goal is met", value: "0.5% of this category’s full revenue" },
    ],
  },
];

const agreementTiers = [
  { range: "$5,000 to less than $10,000", payout: "$100" },
  { range: "$10,000 to $25,000", payout: "$200" },
  { range: "More than $25,000", payout: "$500" },
];

function RuleDetail({ label, value }) {
  return (
    <div className="flex flex-col gap-1 border-t border-[#e5e5e5] py-3 sm:flex-row sm:items-start sm:justify-between sm:gap-5">
      <dt className="text-xs font-medium uppercase tracking-wide text-[#777]">
        {label}
      </dt>
      <dd className="text-sm font-semibold leading-relaxed text-neutral-950 sm:max-w-[62%] sm:text-right">
        {value}
      </dd>
    </div>
  );
}

export default async function CommissionRulePage() {
  const user = await getAuthenticatedUser();

  if (!user || user.role !== "ADMIN") {
    redirect("/admin");
  }

  return (
    <div className="w-full space-y-4 sm:space-y-5">
      <Breadcrumbs
        items={[
          { label: "Sales Tracker", href: "/admin" },
          { label: "Settings", href: "/admin/settings" },
        ]}
        currentPage="Commission Rule"
      />

      <main className="w-full">
        <header className="space-y-1">
          <h1 className="text-base font-bold uppercase tracking-wide text-neutral-950 sm:text-lg">
            Commission Goals and Payouts
          </h1>
          <p className="text-sm leading-relaxed text-[#777]">
            Reaching $25,000 in self-generated new-business revenue unlocks the 0.5% payout on company-generated and existing-business revenue.
          </p>
        </header>

        <section
          aria-label="Commission categories"
          className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-2"
        >
          {commissionCategories.map((category) => (
            <article
              key={category.eyebrow}
              className="border border-[#d5d5d5] bg-white p-4 sm:p-[18px]"
            >
              <p className="text-xs font-bold uppercase tracking-wide text-[#555]">
                {category.eyebrow}
              </p>
              <p className="mt-3 text-4xl font-bold leading-none text-neutral-950 sm:text-5xl">
                {category.rate}
              </p>
              <p className="mt-3 min-h-12 text-sm leading-relaxed text-[#555]">
                {category.description}
              </p>
              <dl className="mt-4">
                {category.details.map((detail) => (
                  <RuleDetail key={detail.label} {...detail} />
                ))}
              </dl>
            </article>
          ))}
        </section>

        <section className="mt-5 border border-[#d5d5d5] bg-white p-4 sm:p-[18px]">
          <h2 className="text-sm font-bold uppercase tracking-wide text-neutral-950">
            How customer source is classified
          </h2>
          <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="border-t border-[#e5e5e5] pt-3">
              <p className="text-xs font-semibold uppercase tracking-wide text-[#555]">
                Existing ServiceTitan customer
              </p>
              <p className="mt-1 text-sm leading-relaxed text-[#777]">
                Usually company-generated because the customer profile already exists in ServiceTitan.
              </p>
            </div>
            <div className="border-t border-[#e5e5e5] pt-3">
              <p className="text-xs font-semibold uppercase tracking-wide text-[#555]">
                Inactive for 18+ months (“lost boy”)
              </p>
              <p className="mt-1 text-sm leading-relaxed text-[#777]">
                May count as self-generated when the salesperson was instrumental in winning the customer back.
              </p>
            </div>
          </div>
        </section>

        <section className="mt-5 border border-[#d5d5d5] bg-white p-4 sm:p-[18px]">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="text-sm font-bold uppercase tracking-wide text-neutral-950">
                Service Agreements
              </h2>
              <p className="mt-1 text-sm leading-relaxed text-[#777]">
                Fixed payout for new or renewed agreements sold by the salesperson.
              </p>
            </div>
            <p className="text-xs font-semibold uppercase tracking-wide text-[#555]">
              Minimum agreement value: $5,000
            </p>
          </div>

          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[420px] border-collapse text-left">
              <thead>
                <tr className="bg-[#f5f5f5]">
                  <th className="border-y border-[#e5e5e5] px-3 py-3 text-xs font-bold uppercase tracking-wide text-[#555]">
                    Agreement value
                  </th>
                  <th className="border-y border-[#e5e5e5] px-3 py-3 text-right text-xs font-bold uppercase tracking-wide text-[#555]">
                    Payout
                  </th>
                </tr>
              </thead>
              <tbody>
                {agreementTiers.map((tier) => (
                  <tr key={tier.range}>
                    <td className="border-b border-[#e5e5e5] px-3 py-3 text-sm text-neutral-950">
                      {tier.range}
                    </td>
                    <td className="border-b border-[#e5e5e5] px-3 py-3 text-right text-sm font-bold text-neutral-950">
                      {tier.payout}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <article className="border border-[#e5e5e5] bg-[#f8f8f8] p-4 sm:p-5">
            <h2 className="text-xs font-bold uppercase tracking-wide text-[#555]">
              Self-generated example
            </h2>
            <p className="mt-2 text-base font-semibold text-neutral-950">
              ($35,000 − $25,000) × 5% = $500
            </p>
            <p className="mt-1 text-xs leading-relaxed text-[#777]">
              Only the $10,000 above the goal earns commission.
            </p>
          </article>
          <article className="border border-[#e5e5e5] bg-[#f8f8f8] p-4 sm:p-5">
            <h2 className="text-xs font-bold uppercase tracking-wide text-[#555]">
              Company or existing business
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-neutral-950">
              Below the $25,000 self-generated goal, this category pays $0. Once the goal is met, earn 0.5% on its full revenue.
            </p>
          </article>
        </section>

        <p className="mt-4 text-xs leading-relaxed text-[#777]">
          Service agreement payout tiers follow the separate fixed payouts shown above.
        </p>

      </main>

      <PageTagline>Iron sharpens iron, as one man sharpens another.</PageTagline>
    </div>
  );
}
