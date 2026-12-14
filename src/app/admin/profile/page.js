import { redirect } from "next/navigation";
import { getAuthenticatedUser } from "@/lib/auth";

export const metadata = {
  title: "My Profile",
};

export default async function ProfilePage() {
  const user = await getAuthenticatedUser();

  if (!user) redirect("/login");
  if (user.role !== "ADMIN") redirect("/salesperson");

  redirect(`/admin/salesmen/${user.id}`);
}
