import type { ReactNode } from "react";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getServerSession } from "@/lib/auth";
import {
  getDashboardPathForRole,
  normalizeRole,
  type UserRole,
} from "@/lib/routes";

function GuardSkeleton() {
  return (
    <div className="fixmate-container py-10">
      <div className="space-y-4">
        <div className="h-8 w-56 animate-pulse rounded-md bg-muted" />
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="h-28 animate-pulse rounded-[12px] bg-muted" />
          <div className="h-28 animate-pulse rounded-[12px] bg-muted" />
          <div className="h-28 animate-pulse rounded-[12px] bg-muted" />
        </div>
      </div>
    </div>
  );
}

async function AuthenticatedGate({ children }: { children: ReactNode }) {
  const session = await getServerSession();
  if (!session?.user) {
    redirect("/sign-in");
  }
  return <>{children}</>;
}

async function RoleGate({
  allowedRole,
  children,
}: {
  allowedRole: UserRole;
  children: ReactNode;
}) {
  const session = await getServerSession();
  if (!session?.user) {
    redirect("/sign-in");
  }
  const actualRole = normalizeRole(session.user.role);
  if (actualRole !== allowedRole) {
    redirect(getDashboardPathForRole(actualRole));
  }
  return <>{children}</>;
}

export function AuthGuard({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<GuardSkeleton />}>
      <AuthenticatedGate>{children}</AuthenticatedGate>
    </Suspense>
  );
}

export function RoleGuard({
  allowedRole,
  children,
}: {
  allowedRole: UserRole;
  children: ReactNode;
}) {
  return (
    <Suspense fallback={<GuardSkeleton />}>
      <RoleGate allowedRole={allowedRole}>{children}</RoleGate>
    </Suspense>
  );
}

async function GuestOnlyGate() {
  const session = await getServerSession();
  if (session?.user) {
    redirect(getDashboardPathForRole(session.user.role));
  }
  return null;
}

export function ServerRedirectIfAuthenticated() {
  return (
    <Suspense fallback={null}>
      <GuestOnlyGate />
    </Suspense>
  );
}
