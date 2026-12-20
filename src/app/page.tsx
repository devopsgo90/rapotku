import { auth } from "@/auth";
import { redirect } from "next/navigation";

export const instant = false;

export default async function Home() {
  const session = await auth();
  if (session?.user?.role === "ADMIN") redirect("/admin");
  if (session) redirect("/parent");
  redirect("/login");
}
