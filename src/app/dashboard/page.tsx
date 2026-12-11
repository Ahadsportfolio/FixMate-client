import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getServerSession } from "@/lib/auth";
import { getDashboardPathForRole } from "@/lib/routes";

export const instant = false;

async function DashboardRedirector() {
  const session = await getServerSession();
  if (!session?.user) {
    redirect("/sign-in");
  }
  redirect(getDashboardPathForRole(session.user.role));
  return null;
}

export default function DashboardIndexPage() {
  return (
    <Suspense fallback={<div className="fixmate-container py-12 text-sm text-muted-foreground">Loading dashboard...</div>}>
      <DashboardRedirector />
    </Suspense>
  );
}
