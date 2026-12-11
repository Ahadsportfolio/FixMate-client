"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Clock,
  DollarSign,
  Users,
  Wrench,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { PageHeader, StatsCard } from "@/components/shared/dashboard-primitives";
import { OverviewSkeleton } from "@/components/shared/data-table";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { apiFetch } from "@/lib/api";

interface AdminStatsData {
  summary: {
    totalUsers: number;
    totalTechnicians: number;
    pendingServices: number;
    totalServices: number;
    totalBookings: number;
    totalRevenue: number;
  };
  usersByRole: { role: string; count: number }[];
  revenueByMonth: { key: string; month: string; amount: number }[];
  servicesByCategory: { category: string; count: number }[];
}

const CURRENCY = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 2,
});

const ROLE_COLORS: Record<string, string> = {
  customer: "#0284c7",
  technician: "#0f766e",
  admin: "#f59e0b",
};

function formatRoleLabel(role: string) {
  return role.charAt(0).toUpperCase() + role.slice(1);
}

export function AdminDashboard() {
  const [retryKey, setRetryKey] = useState(0);
  const [state, setState] = useState<{
    data: AdminStatsData | null;
    error: string | null;
    loading: boolean;
  }>({
    data: null,
    error: null,
    loading: true,
  });

  useEffect(() => {
    let active = true;
    apiFetch<AdminStatsData>("/api/admin/stats", { cache: "no-store" })
      .then((data) => {
        if (active) setState({ data, error: null, loading: false });
      })
      .catch((err: unknown) => {
        if (!active) return;
        setState({
          data: null,
          error:
            err instanceof Error
              ? err.message
              : "Could not load admin statistics.",
          loading: false,
        });
      });
    return () => {
      active = false;
    };
  }, [retryKey]);

  function retry() {
    setState({ data: null, error: null, loading: true });
    setRetryKey((k) => k + 1);
  }

  return (
    <main className="fixmate-container space-y-7 py-8 sm:py-10">
      <PageHeader
        eyebrow="Admin overview"
        title="Platform control center"
        description="Monitor platform users, review pending service listings, and track revenue and bookings."
        action={
          <Link href="/dashboard/admin/services" className={buttonVariants()}>
            Review pending services
            <ArrowRight aria-hidden="true" className="size-4" />
          </Link>
        }
      />

      {state.loading ? (
        <OverviewSkeleton />
      ) : state.error ? (
        <Card>
          <CardContent className="flex flex-col items-start justify-between gap-4 p-6 sm:flex-row sm:items-center">
            <div role="alert">
              <p className="font-semibold text-destructive">
                We couldn&apos;t load admin analytics.
              </p>
              <p className="mt-1 text-sm text-muted-foreground">{state.error}</p>
            </div>
            <Button type="button" variant="outline" onClick={retry}>
              Try again
            </Button>
          </CardContent>
        </Card>
      ) : state.data ? (
        <div className="space-y-6">
          <section
            aria-label="Platform summary stats"
            className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
          >
            <StatsCard
              label="Total users"
              value={state.data.summary.totalUsers}
              detail="Registered customers, technicians, admins"
              icon={Users}
              accentClass="bg-primary/10 text-primary"
            />
            <StatsCard
              label="Total technicians"
              value={state.data.summary.totalTechnicians}
              detail={`${state.data.summary.totalServices} total services listed`}
              icon={Wrench}
              accentClass="bg-teal-100 text-teal-800"
            />
            <StatsCard
              label="Pending services"
              value={state.data.summary.pendingServices}
              detail="Awaiting admin moderation"
              icon={Clock}
              accentClass="bg-amber-100 text-amber-800"
            />
            <StatsCard
              label="Total revenue"
              value={CURRENCY.format(state.data.summary.totalRevenue)}
              detail={`${state.data.summary.totalBookings} total bookings`}
              icon={DollarSign}
              accentClass="bg-green-100 text-green-800"
            />
          </section>

          <section
            aria-label="Platform charts"
            className="grid gap-5 lg:grid-cols-2"
          >
            <Card>
              <CardHeader>
                <CardTitle>Users by role</CardTitle>
                <CardDescription>
                  Account distribution across customers, technicians, and admins.
                </CardDescription>
              </CardHeader>
              <CardContent>
                {state.data.usersByRole.every((u) => u.count === 0) ? (
                  <div className="flex h-[280px] items-center justify-center rounded-[10px] bg-muted/40 text-sm text-muted-foreground">
                    No user accounts found.
                  </div>
                ) : (
                  <>
                    <div className="h-[260px] w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={state.data.usersByRole}
                            dataKey="count"
                            nameKey="role"
                            innerRadius={55}
                            outerRadius={85}
                            paddingAngle={3}
                          >
                            {state.data.usersByRole.map((entry) => (
                              <Cell
                                key={entry.role}
                                fill={ROLE_COLORS[entry.role] ?? "#64748b"}
                              />
                            ))}
                          </Pie>
                          <Tooltip
                            formatter={(value) => [`${value} users`, "Count"]}
                            labelFormatter={(value) =>
                              formatRoleLabel(String(value))
                            }
                          />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                    <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2">
                      {state.data.usersByRole.map((entry) => (
                        <span
                          key={entry.role}
                          className="inline-flex items-center gap-1.5 text-xs text-muted-foreground"
                        >
                          <span
                            aria-hidden="true"
                            className="size-2.5 rounded-full"
                            style={{
                              backgroundColor:
                                ROLE_COLORS[entry.role] ?? "#64748b",
                            }}
                          />
                          {formatRoleLabel(entry.role)} ({entry.count})
                        </span>
                      ))}
                    </div>
                  </>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Revenue by month</CardTitle>
                <CardDescription>
                  Paid Stripe transactions over the last six months.
                </CardDescription>
              </CardHeader>
              <CardContent>
                {state.data.revenueByMonth.every((m) => m.amount === 0) ? (
                  <div className="flex h-[280px] items-center justify-center rounded-[10px] bg-muted/40 px-6 text-center text-sm text-muted-foreground">
                    Completed repair payments will appear here.
                  </div>
                ) : (
                  <div className="h-[280px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={state.data.revenueByMonth}
                        margin={{ left: 4, right: 8 }}
                      >
                        <CartesianGrid strokeDasharray="3 3" vertical={false} />
                        <XAxis dataKey="month" tickLine={false} axisLine={false} />
                        <YAxis
                          tickFormatter={(value: number) => `$${value}`}
                          tickLine={false}
                          axisLine={false}
                          width={48}
                        />
                        <Tooltip
                          formatter={(value) => [
                            CURRENCY.format(Number(value)),
                            "Revenue",
                          ]}
                        />
                        <Bar
                          dataKey="amount"
                          name="Revenue"
                          fill="#0f766e"
                          radius={[5, 5, 0, 0]}
                          maxBarSize={44}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </CardContent>
            </Card>
          </section>

          <Card>
            <CardHeader>
              <CardTitle>Services by category</CardTitle>
              <CardDescription>
                Distribution of listed repair services across categories.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {state.data.servicesByCategory.length === 0 ? (
                <div className="flex h-[240px] items-center justify-center rounded-[10px] bg-muted/40 text-sm text-muted-foreground">
                  No repair services listed yet.
                </div>
              ) : (
                <div className="h-[260px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={state.data.servicesByCategory}
                      margin={{ left: 0, right: 8 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" vertical={false} />
                      <XAxis dataKey="category" tickLine={false} axisLine={false} />
                      <YAxis
                        allowDecimals={false}
                        tickLine={false}
                        axisLine={false}
                        width={36}
                      />
                      <Tooltip
                        formatter={(value) => [`${value} services`, "Count"]}
                      />
                      <Bar
                        dataKey="count"
                        name="Services"
                        fill="#f59e0b"
                        radius={[5, 5, 0, 0]}
                        maxBarSize={48}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      ) : null}
    </main>
  );
}
