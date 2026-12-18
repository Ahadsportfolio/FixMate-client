"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ChevronDown,
  LayoutDashboard,
  LogOut,
  Menu,
  UserCog,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { Logo } from "@/components/shared/logo";
import { buttonVariants } from "@/components/ui/button";
import { clearExpressToken } from "@/lib/api";
import { signOut, useSession } from "@/lib/auth-client";
import {
  getDashboardPathForRole,
  normalizeRole,
  ROLE_LABELS,
} from "@/lib/routes";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/services", label: "Services" },
  { href: "/about", label: "How It Works" },
];

function getInitials(name?: string | null, email?: string | null): string {
  const source = (name || email || "U").trim();
  const parts = source.split(/\s+/);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const [mobileMenuPath, setMobileMenuPath] = useState<string | null>(null);
  const [dropdownMenuPath, setDropdownMenuPath] = useState<string | null>(null);
  const [signingOut, setSigningOut] = useState(false);
  const [failedImageUrl, setFailedImageUrl] = useState<string | null>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const mobileOpen = mobileMenuPath === pathname;
  const dropdownOpen = dropdownMenuPath === pathname;

  const setMobileOpen = (next: boolean | ((prev: boolean) => boolean)) => {
    setMobileMenuPath((prevPath) => {
      const currentlyOpen = prevPath === pathname;
      const shouldOpen = typeof next === "function" ? next(currentlyOpen) : next;
      return shouldOpen ? pathname : null;
    });
  };

  const setDropdownOpen = (next: boolean | ((prev: boolean) => boolean)) => {
    setDropdownMenuPath((prevPath) => {
      const currentlyOpen = prevPath === pathname;
      const shouldOpen = typeof next === "function" ? next(currentlyOpen) : next;
      return shouldOpen ? pathname : null;
    });
  };

  useEffect(() => {
    function handleOutsideClick(e: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      ) {
        setDropdownMenuPath(null);
      }
    }
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  const user = session?.user;
  const role = normalizeRole(user?.role);
  const dashboardHref = getDashboardPathForRole(role);

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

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
      setDropdownOpen(false);
      setMobileOpen(false);
      toast.success("Signed out successfully");
      router.push("/");
      router.refresh();
    } catch {
      toast.error("Could not sign out. Please try again.");
    } finally {
      setSigningOut(false);
    }
  }

  const roleBadgeClasses =
    role === "admin"
      ? "bg-amber-50 text-amber-900 border-amber-200"
      : role === "technician"
        ? "bg-teal-50 text-teal-900 border-teal-200"
        : "bg-surface text-foreground border-border";

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur-sm">
      <div className="fixmate-container flex h-16 items-center justify-between gap-4">
        <div className="flex items-center gap-8">
          <Logo />
          <nav
            aria-label="Main navigation"
            className="hidden items-center gap-6 md:flex"
          >
            {NAV_LINKS.map((link) => {
              const active = isActive(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "relative py-5 text-sm font-medium transition-colors",
                    active
                      ? "font-semibold text-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  {link.label}
                  {active && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 bottom-0 h-0.5 bg-primary"
                    />
                  )}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="hidden items-center gap-2.5 md:flex">
          {isPending ? (
            <div className="h-9 w-32 animate-pulse rounded-[6px] bg-muted" />
          ) : user ? (
            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setDropdownOpen((prev) => !prev)}
                aria-expanded={dropdownOpen}
                aria-haspopup="menu"
                className="flex cursor-pointer items-center gap-2.5 rounded-[6px] border border-border bg-card px-2.5 py-1.5 text-left transition-colors hover:bg-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {user.image && failedImageUrl !== user.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={user.image}
                    alt={user.name || "User avatar"}
                    onError={() => setFailedImageUrl(user.image ?? null)}
                    className="size-7 rounded-full border border-border object-cover"
                  />
                ) : (
                  <span className="inline-flex size-7 items-center justify-center rounded-full bg-primary text-[11px] font-bold text-primary-foreground">
                    {getInitials(user.name, user.email)}
                  </span>
                )}
                <div className="max-w-[140px]">
                  <p className="truncate text-xs font-semibold leading-tight text-foreground">
                    {user.name || "Account"}
                  </p>
                  <p className="truncate text-[11px] text-muted-foreground">
                    {ROLE_LABELS[role]}
                  </p>
                </div>
                <ChevronDown
                  className={cn(
                    "size-4 text-muted-foreground transition-transform",
                    dropdownOpen && "rotate-180"
                  )}
                />
              </button>

              {dropdownOpen && (
                <div
                  role="menu"
                  className="absolute right-0 mt-2 w-64 rounded-[6px] border border-border bg-card p-1.5 shadow-md"
                >
                  <div className="border-b border-border px-3 py-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate text-sm font-semibold text-foreground">
                        {user.name}
                      </p>
                      <span
                        className={cn(
                          "inline-flex shrink-0 items-center rounded-full border px-2 py-0.5 text-[11px] font-semibold",
                          roleBadgeClasses
                        )}
                      >
                        {ROLE_LABELS[role]}
                      </span>
                    </div>
                    <p className="mt-0.5 truncate text-xs text-muted-foreground">
                      {user.email}
                    </p>
                  </div>

                  <div className="mt-1 flex flex-col gap-0.5">
                    <Link
                      href={dashboardHref}
                      role="menuitem"
                      className="flex items-center gap-2.5 rounded-[4px] px-3 py-2 text-sm font-medium text-foreground transition-colors hover:bg-surface"
                    >
                      <LayoutDashboard className="size-4 text-primary" />
                      Dashboard
                    </Link>
                    <Link
                      href="/dashboard/profile"
                      role="menuitem"
                      className="flex items-center gap-2.5 rounded-[4px] px-3 py-2 text-sm font-medium text-foreground transition-colors hover:bg-surface"
                    >
                      <UserCog className="size-4 text-muted-foreground" />
                      Update Profile
                    </Link>
                    <button
                      type="button"
                      role="menuitem"
                      onClick={handleSignOut}
                      disabled={signingOut}
                      className="flex w-full cursor-pointer items-center gap-2.5 rounded-[4px] px-3 py-2 text-left text-sm font-medium text-destructive transition-colors hover:bg-destructive/10 disabled:opacity-50"
                    >
                      <LogOut className="size-4" />
                      {signingOut ? "Signing out..." : "Sign Out"}
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                href="/sign-in"
                className={buttonVariants({ variant: "ghost", size: "sm" })}
              >
                Sign In
              </Link>
              <Link
                href="/sign-up"
                className={buttonVariants({ variant: "default", size: "sm" })}
              >
                Join FixMate
              </Link>
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={mobileOpen}
          className="inline-flex size-9 cursor-pointer items-center justify-center rounded-[6px] border border-border bg-card text-foreground transition-colors hover:bg-surface md:hidden"
        >
          {mobileOpen ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="border-t border-border bg-card px-4 py-4 md:hidden">
          <nav className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => {
              const active = isActive(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "rounded-[5px] px-3 py-2.5 text-sm font-medium transition-colors",
                    active
                      ? "bg-surface font-semibold text-primary"
                      : "text-foreground hover:bg-surface"
                  )}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          <div className="mt-4 border-t border-border pt-4">
            {isPending ? (
              <div className="h-10 w-full animate-pulse rounded-[6px] bg-muted" />
            ) : user ? (
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between rounded-[6px] border border-border bg-surface px-3 py-2.5">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-foreground">
                      {user.name}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                      {user.email}
                    </p>
                  </div>
                  <span
                    className={cn(
                      "inline-flex shrink-0 items-center rounded-full border px-2 py-0.5 text-[11px] font-semibold",
                      roleBadgeClasses
                    )}
                  >
                    {ROLE_LABELS[role]}
                  </span>
                </div>
                <Link
                  href={dashboardHref}
                  className={buttonVariants({
                    variant: "default",
                    className: "w-full justify-start",
                  })}
                >
                  <LayoutDashboard className="size-4" />
                  Dashboard
                </Link>
                <Link
                  href="/dashboard/profile"
                  className={buttonVariants({
                    variant: "outline",
                    className: "w-full justify-start",
                  })}
                >
                  <UserCog className="size-4" />
                  Update Profile
                </Link>
                <button
                  type="button"
                  onClick={handleSignOut}
                  disabled={signingOut}
                  className={buttonVariants({
                    variant: "ghost",
                    className:
                      "w-full justify-start text-destructive hover:bg-destructive/10 hover:text-destructive",
                  })}
                >
                  <LogOut className="size-4" />
                  {signingOut ? "Signing out..." : "Sign Out"}
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2.5">
                <Link
                  href="/sign-in"
                  className={buttonVariants({
                    variant: "outline",
                    className: "w-full",
                  })}
                >
                  Sign In
                </Link>
                <Link
                  href="/sign-up"
                  className={buttonVariants({
                    variant: "default",
                    className: "w-full",
                  })}
                >
                  Join FixMate
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
