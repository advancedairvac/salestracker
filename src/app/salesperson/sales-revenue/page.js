import { redirect } from "next/navigation";

import { getAuthenticatedUser } from "@/lib/auth";

export default async function AdminOnlyPage() {
  const user = await getAuthenticatedUser();

  if (!user) redirect("/login");
  if (user.role === "ADMIN") redirect("/admin/sales-revenue");
  if (user.role === "SALESPERSON") redirect("/salesperson");

  redirect("/login");
}
