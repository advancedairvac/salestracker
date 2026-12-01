import { redirect } from "next/navigation";
import { getAuthenticatedUser } from "@/lib/auth";
import CommissionRuleContent from "@/components/settings/commission-rule-content";

export const metadata = { title: "Commission Rule | Sales Tracker" };

export default async function AdminCommissionRulePage() {
  const user = await getAuthenticatedUser();
  if (!user || user.role !== "ADMIN") redirect("/admin");
  return <CommissionRuleContent role="ADMIN" />;
}
