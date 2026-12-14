import { redirect } from "next/navigation";
import { getAuthenticatedUser } from "@/lib/auth";

export const metadata = {
  title: "My Profile",
};

export default async function ProfilePage() {
  const user = await getAuthenticatedUser();

  if (!user) redirect("/login");
  if (user.role !== "SALESPERSON") redirect("/admin");

  redirect(`/salesperson/salesmen/${user.id}`);
}
