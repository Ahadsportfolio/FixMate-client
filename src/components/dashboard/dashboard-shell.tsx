"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ArrowLeft,
  ClipboardList,
  CreditCard,
  LayoutDashboard,
  LogOut,
  Menu,
  PackagePlus,
  Settings,
  ShieldCheck,
  Store,
  Users,
  Wrench,
  X,
  type LucideIcon,
} from "lucide-react";
import { toast } from "sonner";
import { Logo } from "@/components/shared/logo";
import { Button } from "@/components/ui/button";
import { clearExpressToken } from "@/lib/api";
import { signOut, useSession } from "@/lib/auth-client";
import { normalizeRole, ROLE_LABELS, type UserRole } from "@/lib/routes";
import { cn } from "@/lib/utils";

interface DashboardLink {
  href: string;
  label: string;
  icon: LucideIcon;
}

const DASHBOARD_LINKS: Record<UserRole, DashboardLink[]> = {
  customer: [
    { href: "/dashboard/customer", label: "Overview", icon: LayoutDashboard },
    { href: "/dashboard/customer/bookings", label: "My bookings", icon: ClipboardList },
    { href: "/dashboard/customer/payments", label: "Payments", icon: CreditCard },
  ],
  technician: [
    { href: "/dashboard/technician", label: "Overview", icon: LayoutDashboard },
    { href: "/dashboard/technician/add-service", label: "Add service", icon: PackagePlus },
    { href: "/dashboard/technician/my-services", label: "My services", icon: Store },
    { href: "/dashboard/technician/requests", label: "Repair requests", icon: ClipboardList },
  ],
  admin: [
    { href: "/dashboard/admin", label: "Overview", icon: LayoutDashboard },
    { href: "/dashboard/admin/users", label: "Users", icon: Users },
    { href: "/dashboard/admin/services", label: "Services", icon: Wrench },
    { href: "/dashboard/admin/bookings", label: "Bookings", icon: ClipboardList },
    { href: "/dashboard/admin/transactions", label: "Transactions", icon: CreditCard },
  ],
};

function getInitials(name?: string | null, email?: string | null) {
  const source = (name || email || "U").trim();
  const parts = source.split(/\s+/);
  return parts.length > 1
    ? `${parts[0][0]}${parts[1][0]}`.toUpperCase()
    : source.slice(0, 2).toUpperCase();
}

function DashboardLoading() {
  return (
    <div className="min-h-screen bg-surface">
      <header className="flex h-16 items-center border-b border-border bg-card px-4 sm:px-6">
        <Logo size="sm" />
      </header>
      <div className="fixmate-container grid gap-6 py-8 lg:grid-cols-[240px_minmax(0,1fr)]">
        <div className="hidden h-[calc(100vh-8rem)] animate-pulse rounded-[12px] bg-muted lg:block" />
        <div className="space-y-5">
          <div className="h-10 w-56 animate-pulse rounded-md bg-muted" />
          <div className="grid gap-4 sm:grid-cols-3">
            {Array.from({ length: 3 }, (_, index) => (
              <div key={index} className="h-28 animate-pulse rounded-[12px] bg-muted" />
            ))}
          </div>
          <div className="h-72 animate-pulse rounded-[12px] bg-muted" />
        </div>
      </div>
    </div>
  );
}

export function DashboardShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const [sidebarPath, setSidebarPath] = useState<string | null>(null);
  const [signingOut, setSigningOut] = useState(false);
  const [failedImageUrl, setFailedImageUrl] = useState<string | null>(null);

  if (isPending || !session?.user) {
    return <DashboardLoading />;
  }

  const user = session.user;
  const role = normalizeRole(user.role);
  const mobileSidebarOpen = sidebarPath === pathname;

  function toggleMobileSidebar() {
    setSidebarPath((current) => (current === pathname ? null : pathname));
  }

  function isActive(href: string) {
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  async function handleSignOut() {
    if (signingOut) return;
    setSigningOut(true);
    try {
      const result = await signOut();
      if (result.error) {
        toast.error(result.error.message || "Could not sign out. Please try again.");
        return;
      }

      clearExpressToken();
      toast.success("Signed out successfully");
      router.push("/");
      router.refresh();
    } catch {
      toast.error("Could not sign out. Please try again.");
    } finally {
      setSigningOut(false);
    }
  }

  const roleBadgeClass =
    role === "admin"
      ? "border-amber-200 bg-amber-100 text-amber-800"
      : role === "technician"
        ? "border-teal-200 bg-teal-100 text-teal-800"
        : "border-slate-200 bg-slate-100 text-slate-700";

  return (
    <div className="min-h-screen bg-surface">
      <header className="sticky top-0 z-40 flex h-16 items-center justify-between gap-3 border-b border-border bg-card/95 px-4 backdrop-blur-md sm:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <Button
            type="button"
            variant="outline"
            size="icon"
            className="shrink-0 lg:hidden"
            aria-label={mobileSidebarOpen ? "Close dashboard menu" : "Open dashboard menu"}
            aria-expanded={mobileSidebarOpen}
            aria-controls="dashboard-sidebar"
            onClick={toggleMobileSidebar}
          >
            {mobileSidebarOpen ? (
              <X aria-hidden="true" className="size-5" />
            ) : (
              <Menu aria-hidden="true" className="size-5" />
            )}
          </Button>
          <Logo size="sm" />
          <span className="hidden border-l border-border pl-3 text-sm font-medium text-muted-foreground sm:inline">
            Dashboard
          </span>
        </div>

        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          <Link
            href="/"
            aria-label="Back to home"
            className="inline-flex items-center gap-1.5 rounded-[10px] px-2.5 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            <ArrowLeft aria-hidden="true" className="size-4" />
            <span className="hidden sm:inline">Back to home</span>
          </Link>
          <Link
            href="/dashboard/profile"
            aria-label="Update profile"
            className="flex items-center gap-2 rounded-[10px] border border-border bg-card p-1.5 pr-2.5 transition-colors hover:bg-muted/70"
          >
            {user.image && failedImageUrl !== user.image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={user.image}
                alt={user.name || "Account avatar"}
                onError={() => setFailedImageUrl(user.image ?? null)}
                className="size-8 shrink-0 rounded-full border border-border object-cover"
              />
            ) : (
              <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary/10 font-heading text-xs font-bold text-primary">
                {getInitials(user.name, user.email)}
              </span>
            )}
            <span className="hidden max-w-36 sm:block">
              <span className="block truncate text-xs font-semibold text-foreground">
                {user.name || "Account"}
              </span>
              <span
                className={cn(
                  "mt-0.5 inline-flex rounded-full border px-1.5 py-0.5 text-[10px] font-semibold",
                  roleBadgeClass
                )}
              >
                {ROLE_LABELS[role]}
              </span>
            </span>
          </Link>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label={signingOut ? "Signing out" : "Sign out"}
            onClick={handleSignOut}
            disabled={signingOut}
            className="hidden sm:inline-flex"
          >
            <LogOut aria-hidden="true" className="size-4" />
          </Button>
        </div>
      </header>

      <div className="flex min-h-[calc(100vh-4rem)]">
        {mobileSidebarOpen && (
          <button
            type="button"
            aria-label="Close dashboard menu"
            className="fixed inset-x-0 bottom-0 top-16 z-20 bg-ink/35 lg:hidden"
            onClick={() => setSidebarPath(null)}
          />
        )}
        <aside
          id="dashboard-sidebar"
          aria-label={`${ROLE_LABELS[role]} dashboard navigation`}
          className={cn(
            "fixed inset-y-16 left-0 z-30 w-72 border-r border-border bg-card p-4 transition-transform lg:sticky lg:top-16 lg:z-0 lg:block lg:h-[calc(100vh-4rem)] lg:w-64 lg:shrink-0 lg:translate-x-0 lg:overflow-y-auto",
            mobileSidebarOpen ? "translate-x-0" : "-translate-x-full"
          )}
        >
          <div className="mb-5 rounded-[12px] border border-border bg-surface p-4">
            <div className="flex items-center gap-3">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-[10px] bg-primary/10 text-primary">
                <ShieldCheck aria-hidden="true" className="size-5" />
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-foreground">
                  {user.name || "Welcome"}
                </p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  {ROLE_LABELS[role]} account
                </p>
              </div>
            </div>
          </div>

          <nav aria-label="Dashboard sections" className="space-y-1">
            {DASHBOARD_LINKS[role].map(({ href, label, icon: Icon }) => {
              const active = isActive(href);
              return (
                <Link
                  key={href}
                  href={href}
                  aria-current={active ? "page" : undefined}
                  onClick={() => setSidebarPath(null)}
                  className={cn(
                    "flex items-center gap-3 rounded-[10px] px-3 py-2.5 text-sm font-medium transition-colors",
                    active
                      ? "bg-primary/10 font-semibold text-primary"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  )}
                >
                  <Icon aria-hidden="true" className="size-[18px] shrink-0" />
                  {label}
                </Link>
              );
            })}
          </nav>

          <div className="mt-6 border-t border-border pt-4">
            <Link
              href="/dashboard/profile"
              onClick={() => setSidebarPath(null)}
              className={cn(
                "flex items-center gap-3 rounded-[10px] px-3 py-2.5 text-sm font-medium transition-colors",
                isActive("/dashboard/profile")
                  ? "bg-primary/10 text-primary"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              )}
            >
              <Settings aria-hidden="true" className="size-[18px]" />
              Update profile
            </Link>
            <button
              type="button"
              onClick={handleSignOut}
              disabled={signingOut}
              className="mt-1 flex w-full items-center gap-3 rounded-[10px] px-3 py-2.5 text-left text-sm font-medium text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive disabled:opacity-50 sm:hidden"
            >
              <LogOut aria-hidden="true" className="size-[18px]" />
              {signingOut ? "Signing out..." : "Sign out"}
            </button>
          </div>
        </aside>

        <div className="min-w-0 flex-1">{children}</div>
      </div>
    </div>
  );
}
