"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Activity,
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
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

interface CustomerSummary {
  totalRequests: number;
  activeJobs: number;
  completedJobs: number;
}

interface StatusCount {
  status: string;
  count: number;
}

interface MonthlySpend {
  key: string;
  month: string;
  amount: number;
}

interface RecentBooking {
  _id: string;
  serviceId: string;
  serviceTitle: string;
  serviceImage?: string | null;
  technicianName: string;
  preferredDate: string;
  basePrice: number;
  finalAmount: number;
  status: string;
  paymentStatus: string;
  createdAt: string;
}

interface CustomerDashboardData {
  summary: CustomerSummary;
  statusCounts: StatusCount[];
  monthlySpend: MonthlySpend[];
  recentBookings: RecentBooking[];
}

interface DashboardState {
  data: CustomerDashboardData | null;
  error: string | null;
  loading: boolean;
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

const STATUS_BADGES: Record<string, string> = {
  requested: "bg-blue-100 text-blue-800",
  accepted: "bg-indigo-100 text-indigo-800",
  "in-progress": "bg-amber-100 text-amber-800",
  completed: "bg-green-100 text-green-800",
  rejected: "bg-red-100 text-red-800",
  cancelled: "bg-slate-100 text-slate-700",
};

function getStatusLabel(status: string) {
  return status
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function formatDate(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Date not set";
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

function getStatusBadgeClass(status: string) {
  return STATUS_BADGES[status] ?? "bg-slate-100 text-slate-700";
}

function StatCard({
  label,
  value,
  detail,
  icon: Icon,
  accentClass,
}: {
  label: string;
  value: number;
  detail: string;
  icon: typeof ClipboardList;
  accentClass: string;
}) {
  return (
    <Card>
      <CardContent className="flex items-start justify-between gap-4 p-5 sm:p-6">
        <div>
          <p className="text-sm font-medium text-muted-foreground">{label}</p>
          <p className="mt-2 font-heading text-3xl font-bold">{value}</p>
          <p className="mt-1 text-xs text-muted-foreground">{detail}</p>
        </div>
        <span className={cn("flex size-11 shrink-0 items-center justify-center rounded-[10px]", accentClass)}>
          <Icon aria-hidden="true" className="size-5" />
        </span>
      </CardContent>
    </Card>
  );
}

function DashboardSkeleton() {
  return (
    <div className="space-y-6" aria-label="Loading customer dashboard">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 3 }, (_, index) => (
          <div key={index} className="h-32 animate-pulse rounded-[12px] bg-muted" />
        ))}
      </div>
      <div className="grid gap-5 lg:grid-cols-2">
        <div className="h-80 animate-pulse rounded-[12px] bg-muted" />
        <div className="h-80 animate-pulse rounded-[12px] bg-muted" />
      </div>
      <div className="h-64 animate-pulse rounded-[12px] bg-muted" />
    </div>
  );
}

export function CustomerDashboard() {
  const { data: session } = useSession();
  const [retryKey, setRetryKey] = useState(0);
  const [state, setState] = useState<DashboardState>({
    data: null,
    error: null,
    loading: true,
  });

  useEffect(() => {
    let active = true;

    apiFetch<CustomerDashboardData>("/api/stats/customer", {
      cache: "no-store",
    })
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
              : "Could not load your dashboard.",
          loading: false,
        });
      });

    return () => {
      active = false;
    };
  }, [retryKey]);

  const userName = session?.user?.name?.trim().split(/\s+/)[0] || "there";

  function retryDashboard() {
    setState((current) => ({ ...current, error: null, loading: true }));
    setRetryKey((current) => current + 1);
  }

  return (
    <main className="fixmate-container space-y-7 py-8 sm:py-10">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.14em] text-primary">
            Customer overview
          </p>
          <h1 className="mt-2 font-heading text-3xl font-bold sm:text-4xl">
            Welcome, {userName}
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
            Follow your repair requests, see job progress, and keep track of your
            completed work.
          </p>
        </div>
        <Link href="/services" className={buttonVariants()}>
          Browse services
          <ArrowRight aria-hidden="true" className="size-4" />
        </Link>
      </header>

      {state.loading ? (
        <DashboardSkeleton />
      ) : state.error ? (
        <Card>
          <CardContent className="flex flex-col items-start gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
            <div role="alert">
              <p className="font-semibold text-destructive">
                We couldn&apos;t load your dashboard.
              </p>
              <p className="mt-1 text-sm text-muted-foreground">{state.error}</p>
            </div>
            <Button
              type="button"
              variant="outline"
              onClick={retryDashboard}
            >
              Try again
            </Button>
          </CardContent>
        </Card>
      ) : state.data ? (
        <DashboardContent data={state.data} />
      ) : null}
    </main>
  );
}

function DashboardContent({ data }: { data: CustomerDashboardData }) {
  const stats = [
    {
      label: "Total requests",
      value: data.summary.totalRequests,
      detail: "Repair bookings you have submitted",
      icon: ClipboardList,
      accentClass: "bg-primary/10 text-primary",
    },
    {
      label: "Active jobs",
      value: data.summary.activeJobs,
      detail: "Requested, accepted, or in progress",
      icon: Activity,
      accentClass: "bg-amber-100 text-amber-800",
    },
    {
      label: "Completed jobs",
      value: data.summary.completedJobs,
      detail: "Repairs marked complete",
      icon: CheckCircle2,
      accentClass: "bg-green-100 text-green-800",
    },
  ];

  return (
    <div className="space-y-6">
      <section
        aria-label="Repair request statistics"
        className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3"
      >
        {stats.map((stat) => (
          <StatCard key={stat.label} {...stat} />
        ))}
      </section>

      <section aria-label="Repair and spending charts" className="grid gap-5 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Requests by status</CardTitle>
            <CardDescription>
              A snapshot of where each repair request stands.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {data.statusCounts.length === 0 ? (
              <ChartEmptyState message="Your request activity will appear here." />
            ) : (
              <div className="h-[280px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={data.statusCounts}
                      dataKey="count"
                      nameKey="status"
                      innerRadius={58}
                      outerRadius={88}
                      paddingAngle={3}
                    >
                      {data.statusCounts.map((entry) => (
                        <Cell
                          key={entry.status}
                          fill={STATUS_COLORS[entry.status] ?? "#64748b"}
                        />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(value) => [`${value} requests`, "Count"]}
                      labelFormatter={(value) => getStatusLabel(String(value))}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            )}
            {data.statusCounts.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2">
                {data.statusCounts.map((entry) => (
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
                    {getStatusLabel(entry.status)} ({entry.count})
                  </span>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Repair spend</CardTitle>
            <CardDescription>
              Payments recorded over the last six months.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {data.monthlySpend.every((month) => month.amount === 0) ? (
              <ChartEmptyState message="Your paid repairs will appear here." />
            ) : (
              <div className="h-[280px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.monthlySpend} margin={{ left: 4, right: 8 }}>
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
                        "Paid",
                      ]}
                    />
                    <Bar
                      dataKey="amount"
                      name="Paid"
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
            <CardTitle>Recent requests</CardTitle>
            <CardDescription className="mt-1">
              Your latest repair bookings and their current status.
            </CardDescription>
          </div>
          <Link
            href="/services"
            className={cn(
              buttonVariants({ variant: "outline", size: "sm" }),
              "hidden shrink-0 sm:inline-flex"
            )}
          >
            Find a service
          </Link>
        </CardHeader>
        <CardContent>
          {data.recentBookings.length === 0 ? (
            <div className="flex flex-col items-center rounded-[12px] border border-dashed border-border px-5 py-10 text-center">
              <span className="flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary">
                <Wrench aria-hidden="true" className="size-5" />
              </span>
              <h2 className="mt-4 font-heading text-lg font-semibold">
                No repair requests yet
              </h2>
              <p className="mt-1 max-w-md text-sm leading-relaxed text-muted-foreground">
                Browse verified local technicians and send a request when you
                find the right service.
              </p>
              <Link href="/services" className={cn(buttonVariants(), "mt-5")}>
                Browse services
                <ArrowRight aria-hidden="true" className="size-4" />
              </Link>
            </div>
          ) : (
            <ul className="divide-y divide-border">
              {data.recentBookings.map((booking) => (
                <li
                  key={booking._id}
                  className="flex flex-col gap-4 py-4 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    {booking.serviceImage ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={booking.serviceImage}
                        alt=""
                        className="size-14 shrink-0 rounded-[10px] border border-border object-cover"
                      />
                    ) : (
                      <span className="flex size-14 shrink-0 items-center justify-center rounded-[10px] bg-muted text-muted-foreground">
                        <Wrench aria-hidden="true" className="size-5" />
                      </span>
                    )}
                    <div className="min-w-0">
                      <Link
                        href={`/services/${encodeURIComponent(booking.serviceId)}`}
                        className="line-clamp-1 font-semibold text-foreground hover:text-primary"
                      >
                        {booking.serviceTitle}
                      </Link>
                      <p className="mt-1 truncate text-sm text-muted-foreground">
                        Technician: {booking.technicianName}
                      </p>
                      <p className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
                        <CalendarDays aria-hidden="true" className="size-3.5" />
                        Preferred {formatDate(booking.preferredDate)}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between gap-3 sm:justify-end">
                    <div>
                      <div className="flex flex-wrap items-center gap-1.5 sm:justify-end">
                      <span
                        className={cn(
                          "inline-flex rounded-full px-2.5 py-1 text-xs font-semibold",
                          getStatusBadgeClass(booking.status)
                        )}
                      >
                        {getStatusLabel(booking.status)}
                      </span>
                        <span
                          className={cn(
                            "inline-flex rounded-full px-2.5 py-1 text-xs font-semibold",
                            booking.paymentStatus === "paid"
                              ? "bg-green-100 text-green-800"
                              : "bg-amber-100 text-amber-800"
                          )}
                        >
                          {booking.paymentStatus === "paid" ? "Paid" : "Unpaid"}
                        </span>
                      </div>
                      <p className="mt-1 text-left text-sm font-semibold sm:text-right">
                        {CURRENCY.format(
                          booking.status === "completed"
                            ? booking.finalAmount
                            : booking.basePrice
                        )}
                      </p>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      <div className="flex sm:hidden">
        <Link href="/services" className={cn(buttonVariants(), "w-full")}>
          Find a repair service
          <ArrowRight aria-hidden="true" className="size-4" />
        </Link>
      </div>
    </div>
  );
}

function ChartEmptyState({ message }: { message: string }) {
  return (
    <div className="flex h-[280px] items-center justify-center rounded-[10px] bg-muted/40 px-6 text-center text-sm text-muted-foreground">
      {message}
    </div>
  );
}
