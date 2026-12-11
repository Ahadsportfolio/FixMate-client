"use client";

import { useEffect, useState } from "react";
import { Users } from "lucide-react";
import { toast } from "sonner";
import { EmptyState, PageHeader } from "@/components/shared/dashboard-primitives";
import { DataTable, TableSkeleton } from "@/components/shared/data-table";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { apiFetch } from "@/lib/api";
import { useSession } from "@/lib/auth-client";
import { ROLE_LABELS, type UserRole } from "@/lib/routes";
import { cn } from "@/lib/utils";

interface AdminUser {
  _id: string;
  name: string;
  email: string;
  image?: string | null;
  role: UserRole;
  createdAt?: string;
}

const ROLE_OPTIONS: UserRole[] = ["customer", "technician", "admin"];

function getInitials(name?: string | null, email?: string | null) {
  const source = (name || email || "U").trim();
  const parts = source.split(/\s+/);
  return parts.length > 1
    ? `${parts[0][0]}${parts[1][0]}`.toUpperCase()
    : source.slice(0, 2).toUpperCase();
}

function formatDate(value?: string) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

function RoleBadge({ role }: { role: UserRole }) {
  const classes =
    role === "admin"
      ? "border-amber-200 bg-amber-100 text-amber-800"
      : role === "technician"
        ? "border-teal-200 bg-teal-100 text-teal-800"
        : "border-slate-200 bg-slate-100 text-slate-700";
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold",
        classes
      )}
    >
      {ROLE_LABELS[role]}
    </span>
  );
}

export function AdminUsersManager() {
  const { data: session } = useSession();
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retryKey, setRetryKey] = useState(0);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    apiFetch<AdminUser[]>("/api/admin/users", { cache: "no-store" })
      .then((items) => {
        if (!active) return;
        setUsers(items);
        setError(null);
        setLoading(false);
      })
      .catch((err: unknown) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : "Could not load users.");
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [retryKey]);

  function reload() {
    setLoading(true);
    setError(null);
    setRetryKey((k) => k + 1);
  }

  async function handleRoleChange(user: AdminUser, newRole: UserRole) {
    if (user.role === newRole) return;
    setUpdatingId(user._id);
    try {
      const updated = await apiFetch<AdminUser>(
        `/api/admin/users/${encodeURIComponent(user._id)}/role`,
        {
          method: "PATCH",
          body: { role: newRole },
        }
      );
      setUsers((prev) =>
        prev.map((item) => (item._id === updated._id ? updated : item))
      );
      toast.success(`Updated ${user.name}'s role to ${ROLE_LABELS[newRole]}.`);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not update user role."
      );
    } finally {
      setUpdatingId(null);
    }
  }

  const currentEmail = session?.user?.email?.toLowerCase() || "";

  return (
    <main className="fixmate-container space-y-6 py-8 sm:py-10">
      <PageHeader
        eyebrow="Admin users"
        title="Manage users"
        description="View registered FixMate accounts and adjust user roles. You cannot change your own role."
      />

      {loading ? (
        <TableSkeleton />
      ) : error ? (
        <Card>
          <CardContent className="flex flex-col items-start justify-between gap-4 p-6 sm:flex-row sm:items-center">
            <div role="alert">
              <p className="font-semibold text-destructive">
                Could not load users
              </p>
              <p className="mt-1 text-sm text-muted-foreground">{error}</p>
            </div>
            <Button type="button" variant="outline" onClick={reload}>
              Try again
            </Button>
          </CardContent>
        </Card>
      ) : users.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No users found"
          description="Registered accounts will appear here once users sign up."
        />
      ) : (
        <DataTable
          data={users}
          getRowKey={(u) => u._id}
          ariaLabel="Platform users"
          columns={[
            {
              key: "user",
              header: "User",
              render: (u) => (
                <div className="flex items-center gap-3">
                  {u.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={u.image}
                      alt={u.name}
                      className="size-10 shrink-0 rounded-full border border-border object-cover"
                    />
                  ) : (
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary/10 font-heading text-xs font-bold text-primary">
                      {getInitials(u.name, u.email)}
                    </span>
                  )}
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-foreground">
                      {u.name}
                      {u.email.toLowerCase() === currentEmail && (
                        <span className="ml-1.5 text-xs font-normal text-muted-foreground">
                          (You)
                        </span>
                      )}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                      {u.email}
                    </p>
                  </div>
                </div>
              ),
            },
            {
              key: "role",
              header: "Role",
              render: (u) => <RoleBadge role={u.role} />,
            },
            {
              key: "joined",
              header: "Joined",
              render: (u) => (
                <span className="whitespace-nowrap text-sm text-muted-foreground">
                  {formatDate(u.createdAt)}
                </span>
              ),
            },
            {
              key: "changeRole",
              header: "Change Role",
              render: (u) => {
                const isSelf = u.email.toLowerCase() === currentEmail;
                return isSelf ? (
                  <span className="text-xs text-muted-foreground">
                    Own role locked
                  </span>
                ) : (
                  <select
                    aria-label={`Role for ${u.email}`}
                    value={u.role}
                    disabled={updatingId === u._id}
                    onChange={(e) =>
                      void handleRoleChange(u, e.target.value as UserRole)
                    }
                    className="h-9 rounded-[10px] border border-input bg-white px-3 text-sm text-foreground disabled:opacity-50"
                  >
                    {ROLE_OPTIONS.map((roleOption) => (
                      <option key={roleOption} value={roleOption}>
                        {ROLE_LABELS[roleOption]}
                      </option>
                    ))}
                  </select>
                );
              },
            },
          ]}
          renderMobileCard={(u) => {
            const isSelf = u.email.toLowerCase() === currentEmail;
            return (
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-foreground">
                      {u.name} {isSelf ? "(You)" : ""}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                      {u.email}
                    </p>
                  </div>
                  <RoleBadge role={u.role} />
                </div>
                <div className="flex items-center justify-between gap-2 border-t border-border pt-3">
                  <span className="text-xs text-muted-foreground">
                    Joined {formatDate(u.createdAt)}
                  </span>
                  {isSelf ? (
                    <span className="text-xs text-muted-foreground">
                      Own role locked
                    </span>
                  ) : (
                    <select
                      aria-label={`Role for ${u.email}`}
                      value={u.role}
                      disabled={updatingId === u._id}
                      onChange={(e) =>
                        void handleRoleChange(u, e.target.value as UserRole)
                      }
                      className="h-9 rounded-[10px] border border-input bg-white px-2.5 text-xs text-foreground"
                    >
                      {ROLE_OPTIONS.map((roleOption) => (
                        <option key={roleOption} value={roleOption}>
                          {ROLE_LABELS[roleOption]}
                        </option>
                      ))}
                    </select>
                  )}
                </div>
              </div>
            );
          }}
        />
      )}
    </main>
  );
}
