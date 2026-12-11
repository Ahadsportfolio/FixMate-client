"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  DollarSign,
  PackagePlus,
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
import {
  formatBookingStatus,
  PaymentBadge,
  StatusBadge,
} from "@/components/shared/status-badges";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { apiFetch } from "@/lib/api";
import { useSession } from "@/lib/auth-client";
import { cn } from "@/lib/utils";

interface TechnicianSummary {
  totalServices: number;
  approvedServices: number;
  pendingRequests: number;
  completedJobs: number;
  totalEarnings: number;
}

interface StatusCount {
  status: string;
  count: number;
}

interface MonthlyEarning {
  key: string;
  month: string;
  amount: number;
}

interface RecentTechBooking {
  _id: string;
  serviceId: string;
  serviceTitle: string;
  customerName: string;
  preferredDate: string;
  basePrice: number;
  finalAmount: number;
  status: string;
  paymentStatus: string;
}

interface TechnicianStatsData {
  summary: TechnicianSummary;
  statusCounts: StatusCount[];
  monthlyEarnings: MonthlyEarning[];
  recentBookings: RecentTechBooking[];
}

const CURRENCY = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 2,
});

const STATUS_COLORS: Record<string, string> = {
  requested: "#3b82f6",
  accepted: "#6366f1",
  "in-progress": "#f59e0b",
  completed: "#16a34a",
  rejected: "#dc2626",
  cancelled: "#64748b",
};

function formatDate(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Date not set";
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

export function TechnicianDashboard() {
  const { data: session } = useSession();
  const [retryKey, setRetryKey] = useState(0);
  const [state, setState] = useState<{
    data: TechnicianStatsData | null;
    error: string | null;
    loading: boolean;
  }>({
    data: null,
    error: null,
    loading: true,
  });

  useEffect(() => {
    let active = true;
    apiFetch<TechnicianStatsData>("/api/stats/technician", { cache: "no-store" })
      .then((data) => {
        if (active) setState({ data, error: null, loading: false });
      })
      .catch((error: unknown) => {
        if (!active) return;
        setState({
          data: null,
          error:
            error instanceof Error
              ? error.message
              : "Could not load your technician overview.",
          loading: false,
        });
      });
    return () => {
      active = false;
    };
  }, [retryKey]);

  const firstName = session?.user?.name?.trim().split(/\s+/)[0] || "there";

  function retry() {
    setState({ data: null, error: null, loading: true });
    setRetryKey((k) => k + 1);
  }

  return (
    <main className="fixmate-container space-y-7 py-8 sm:py-10">
      <PageHeader
        eyebrow="Technician overview"
        title={`Welcome, ${firstName}`}
        description="Publish repair services, track incoming requests, and monitor your completed job earnings."
        action={
          <Link href="/dashboard/technician/add-service" className={buttonVariants()}>
            <PackagePlus aria-hidden="true" className="size-4" />
            Add service
          </Link>
        }
      />

      {state.loading ? (
        <OverviewSkeleton />
      ) : state.error ? (
        <Card>
          <CardContent className="flex flex-col items-start gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
            <div role="alert">
              <p className="font-semibold text-destructive">
                We couldn&apos;t load your technician overview.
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
            aria-label="Technician summary stats"
            className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
          >
            <StatsCard
              label="Total services"
              value={state.data.summary.totalServices}
              detail="All listings you have created"
              icon={Wrench}
              accentClass="bg-primary/10 text-primary"
            />
            <StatsCard
              label="Approved services"
              value={state.data.summary.approvedServices}
              detail="Live for customers to book"
              icon={CheckCircle2}
              accentClass="bg-green-100 text-green-800"
            />
            <StatsCard
              label="Pending requests"
              value={state.data.summary.pendingRequests}
              detail="Awaiting your accept or reject"
              icon={ClipboardList}
              accentClass="bg-amber-100 text-amber-800"
            />
            <StatsCard
              label="Paid earnings"
              value={CURRENCY.format(state.data.summary.totalEarnings)}
              detail={`${state.data.summary.completedJobs} completed jobs`}
              icon={DollarSign}
              accentClass="bg-teal-100 text-teal-800"
            />
          </section>

          <section
            aria-label="Technician charts"
            className="grid gap-5 lg:grid-cols-2"
          >
            <Card>
              <CardHeader>
                <CardTitle>Jobs by status</CardTitle>
                <CardDescription>
                  Breakdown of customer repair requests assigned to you.
                </CardDescription>
              </CardHeader>
              <CardContent>
                {state.data.statusCounts.length === 0 ? (
                  <div className="flex h-[280px] items-center justify-center rounded-[10px] bg-muted/40 px-6 text-center text-sm text-muted-foreground">
                    Customer repair requests will appear here.
                  </div>
                ) : (
                  <>
                    <div className="h-[280px] w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={state.data.statusCounts}
                            dataKey="count"
                            nameKey="status"
                            innerRadius={58}
                            outerRadius={88}
                            paddingAngle={3}
                          >
                            {state.data.statusCounts.map((entry) => (
                              <Cell
                                key={entry.status}
                                fill={STATUS_COLORS[entry.status] ?? "#64748b"}
                              />
                            ))}
                          </Pie>
                          <Tooltip
                            formatter={(value) => [`${value} jobs`, "Count"]}
                            labelFormatter={(value) =>
                              formatBookingStatus(String(value))
                            }
                          />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                    <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2">
                      {state.data.statusCounts.map((entry) => (
                        <span
                          key={entry.status}
                          className="inline-flex items-center gap-1.5 text-xs text-muted-foreground"
                        >
                          <span
                            aria-hidden="true"
                            className="size-2.5 rounded-full"
                            style={{
                              backgroundColor:
                                STATUS_COLORS[entry.status] ?? "#64748b",
                            }}
                          />
                          {formatBookingStatus(entry.status)} ({entry.count})
                        </span>
                      ))}
                    </div>
                  </>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Monthly earnings</CardTitle>
                <CardDescription>
                  Paid repairs recorded over the last six months.
                </CardDescription>
              </CardHeader>
              <CardContent>
                {state.data.monthlyEarnings.every((m) => m.amount === 0) ? (
                  <div className="flex h-[280px] items-center justify-center rounded-[10px] bg-muted/40 px-6 text-center text-sm text-muted-foreground">
                    Earnings from paid repairs will appear here.
                  </div>
                ) : (
                  <div className="h-[280px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={state.data.monthlyEarnings}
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
                            "Earnings",
                          ]}
                        />
                        <Bar
                          dataKey="amount"
                          name="Earnings"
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
            <CardHeader className="flex flex-row items-start justify-between gap-4">
              <div>
                <CardTitle>Recent repair requests</CardTitle>
                <CardDescription className="mt-1">
                  Latest customer bookings for your repair services.
                </CardDescription>
              </div>
              <Link
                href="/dashboard/technician/requests"
                className={cn(
                  buttonVariants({ variant: "outline", size: "sm" }),
                  "shrink-0"
                )}
              >
                Manage requests
                <ArrowRight aria-hidden="true" className="size-4" />
              </Link>
            </CardHeader>
            <CardContent>
              {state.data.recentBookings.length === 0 ? (
                <div className="flex flex-col items-center rounded-[12px] border border-dashed border-border px-5 py-10 text-center">
                  <span className="flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary">
                    <ClipboardList aria-hidden="true" className="size-5" />
                  </span>
                  <h2 className="mt-4 font-heading text-lg font-semibold">
                    No repair requests yet
                  </h2>
                  <p className="mt-1 max-w-md text-sm text-muted-foreground">
                    Once your services are approved, customer requests will show up
                    here.
                  </p>
                  <Link
                    href="/dashboard/technician/my-services"
                    className={cn(buttonVariants({ variant: "outline" }), "mt-4")}
                  >
                    View my services
                  </Link>
                </div>
              ) : (
                <ul className="divide-y divide-border">
                  {state.data.recentBookings.map((booking) => (
                    <li
                      key={booking._id}
                      className="flex flex-col gap-3 py-4 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="min-w-0">
                        <p className="truncate font-semibold text-foreground">
                          {booking.serviceTitle}
                        </p>
                        <p className="mt-0.5 text-sm text-muted-foreground">
                          Customer: {booking.customerName}
                        </p>
                        <p className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
                          <CalendarDays aria-hidden="true" className="size-3.5" />
                          Preferred {formatDate(booking.preferredDate)}
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center justify-between gap-2 sm:justify-end">
                        <StatusBadge status={booking.status} />
                        {booking.status === "completed" && (
                          <PaymentBadge status={booking.paymentStatus} />
                        )}
                        <span className="font-heading text-sm font-bold text-foreground">
                          {CURRENCY.format(
                            booking.status === "completed"
                              ? booking.finalAmount
                              : booking.basePrice
                          )}
                        </span>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
        </div>
      ) : null}
    </main>
  );
}
