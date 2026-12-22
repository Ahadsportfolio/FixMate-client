"use client";

import { useEffect, useState } from "react";
import { ClipboardList } from "lucide-react";
import { EmptyState, PageHeader } from "@/components/shared/dashboard-primitives";
import { DataTable, TableSkeleton } from "@/components/shared/data-table";
import {
  JobTimelineButton,
  JobTimelineModal,
  type StatusHistoryEntry,
} from "@/components/shared/job-timeline";
import { PaymentBadge, StatusBadge } from "@/components/shared/status-badges";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { apiFetch } from "@/lib/api";
import { cn } from "@/lib/utils";

interface AdminBooking {
  _id: string;
  serviceTitle: string;
  customerName: string;
  customerEmail: string;
  technicianName: string;
  technicianEmail: string;
  preferredDate: string;
  basePrice: number;
  finalAmount: number;
  status: string;
  paymentStatus: string;
  createdAt?: string;
  updatedAt?: string;
  paidAt?: string;
  statusHistory?: StatusHistoryEntry[];
}

const STATUS_TABS = [
  { value: "all", label: "All" },
  { value: "requested", label: "Requested" },
  { value: "accepted", label: "Accepted" },
  { value: "in-progress", label: "In Progress" },
  { value: "completed", label: "Completed" },
  { value: "rejected", label: "Rejected" },
  { value: "cancelled", label: "Cancelled" },
] as const;

const CURRENCY = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 2,
});

function formatDate(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

export function AdminBookingsList() {
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [bookings, setBookings] = useState<AdminBooking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retryKey, setRetryKey] = useState(0);
  const [timelineTarget, setTimelineTarget] = useState<AdminBooking | null>(null);

  useEffect(() => {
    let active = true;
    const query =
      statusFilter !== "all" ? `?status=${encodeURIComponent(statusFilter)}` : "";
    apiFetch<AdminBooking[]>(`/api/admin/bookings${query}`, {
      cache: "no-store",
    })
      .then((items) => {
        if (!active) return;
        setBookings(items);
        setError(null);
        setLoading(false);
      })
      .catch((err: unknown) => {
        if (!active) return;
        setError(
          err instanceof Error ? err.message : "Could not load bookings."
        );
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [statusFilter, retryKey]);

  function selectFilter(next: string) {
    setLoading(true);
    setError(null);
    setStatusFilter(next);
  }

  function reload() {
    setLoading(true);
    setError(null);
    setRetryKey((k) => k + 1);
  }

  return (
    <main className="fixmate-container space-y-6 py-8 sm:py-10">
      <PageHeader
        eyebrow="Admin oversight"
        title="All bookings"
        description="Read-only view of every repair request across customers and technicians."
      />

      <div
        role="tablist"
        aria-label="Filter bookings by status"
        className="flex flex-wrap gap-2"
      >
        {STATUS_TABS.map((tab) => {
          const active = statusFilter === tab.value;
          return (
            <button
              key={tab.value}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => selectFilter(tab.value)}
              className={cn(
                "cursor-pointer rounded-[10px] border px-3.5 py-2 text-sm font-medium transition-colors",
                active
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-card text-muted-foreground hover:bg-muted hover:text-foreground"
              )}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {loading ? (
        <TableSkeleton />
      ) : error ? (
        <Card>
          <CardContent className="flex flex-col items-start justify-between gap-4 p-6 sm:flex-row sm:items-center">
            <div role="alert">
              <p className="font-semibold text-destructive">
                Could not load bookings
              </p>
              <p className="mt-1 text-sm text-muted-foreground">{error}</p>
            </div>
            <Button type="button" variant="outline" onClick={reload}>
              Try again
            </Button>
          </CardContent>
        </Card>
      ) : bookings.length === 0 ? (
        <EmptyState
          icon={ClipboardList}
          title={
            statusFilter === "all"
              ? "No bookings recorded yet"
              : `No ${statusFilter.replace("-", " ")} bookings`
          }
          description="Customer repair requests will appear here once submitted."
          actionLabel={statusFilter !== "all" ? "Show all bookings" : undefined}
          onAction={
            statusFilter !== "all" ? () => selectFilter("all") : undefined
          }
        />
      ) : (
        <DataTable
          data={bookings}
          getRowKey={(b) => b._id}
          ariaLabel="All platform bookings"
          columns={[
            {
              key: "service",
              header: "Service",
              render: (b) => (
                <span className="line-clamp-1 font-semibold text-foreground">
                  {b.serviceTitle}
                </span>
              ),
            },
            {
              key: "customer",
              header: "Customer",
              render: (b) => (
                <div>
                  <p className="text-sm font-medium text-foreground">
                    {b.customerName}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {b.customerEmail}
                  </p>
                </div>
              ),
            },
            {
              key: "technician",
              header: "Technician",
              render: (b) => (
                <div>
                  <p className="text-sm font-medium text-foreground">
                    {b.technicianName}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {b.technicianEmail}
                  </p>
                </div>
              ),
            },
            {
              key: "date",
              header: "Date",
              render: (b) => (
                <span className="whitespace-nowrap text-sm text-muted-foreground">
                  {formatDate(b.preferredDate)}
                </span>
              ),
            },
            {
              key: "status",
              header: "Status",
              render: (b) => <StatusBadge status={b.status} />,
            },
            {
              key: "payment",
              header: "Payment",
              render: (b) => <PaymentBadge status={b.paymentStatus} />,
            },
            {
              key: "amount",
              header: "Amount",
              render: (b) => (
                <span className="font-heading font-semibold text-foreground">
                  {CURRENCY.format(
                    b.status === "completed" ? b.finalAmount : b.basePrice
                  )}
                </span>
              ),
            },
            {
              key: "timeline",
              header: "Timeline",
              render: (b) => (
                <JobTimelineButton onClick={() => setTimelineTarget(b)} />
              ),
            },
          ]}
          renderMobileCard={(b) => (
            <div className="space-y-2.5">
              <div className="flex items-start justify-between gap-2">
                <p className="font-semibold text-foreground">{b.serviceTitle}</p>
                <span className="font-heading text-sm font-bold">
                  {CURRENCY.format(
                    b.status === "completed" ? b.finalAmount : b.basePrice
                  )}
                </span>
              </div>
              <div className="space-y-0.5 text-xs text-muted-foreground">
                <p>Customer: {b.customerName}</p>
                <p>Technician: {b.technicianName}</p>
                <p>Date: {formatDate(b.preferredDate)}</p>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-2.5">
                <div className="flex flex-wrap gap-1.5">
                  <StatusBadge status={b.status} />
                  <PaymentBadge status={b.paymentStatus} />
                </div>
                <JobTimelineButton onClick={() => setTimelineTarget(b)} />
              </div>
            </div>
          )}
        />
      )}

      <JobTimelineModal
        booking={timelineTarget}
        onClose={() => setTimelineTarget(null)}
      />
    </main>
  );
}
