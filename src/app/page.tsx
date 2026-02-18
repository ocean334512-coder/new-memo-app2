import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { MemoDashboard } from "@/components/memo-dashboard";

export default async function HomePage() {
  const session = await auth();
  if (!session) {
    redirect("/login");
  }

  return <MemoDashboard />;
}
