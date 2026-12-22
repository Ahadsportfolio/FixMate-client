"use client";

import { useEffect, useState } from "react";
import {
  Check,
  ClipboardList,
  Loader2,
  MapPin,
  Phone,
  Play,
  X,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { ConfirmModal } from "@/components/shared/confirm-modal";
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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { apiFetch } from "@/lib/api";
import { cn } from "@/lib/utils";

interface TechnicianBooking {
  _id: string;
  serviceId: string;
  serviceTitle: string;
  basePrice: number;
  finalAmount: number;
  customerName: string;
  customerPhone: string;
  address: string;
  preferredDate: string;
  problemDescription: string;
  status: string;
  paymentStatus: string;
  createdAt: string;
  updatedAt?: string;
  statusHistory?: StatusHistoryEntry[];
}

const FILTER_TABS = [
  { value: "all", label: "All" },
  { value: "requested", label: "Requested" },
  { value: "accepted", label: "Accepted" },
  { value: "in-progress", label: "In Progress" },
  { value: "completed", label: "Completed" },
] as const;

const CURRENCY = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 2,
});

function formatDate(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Date not set";
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

function CompleteJobModal({
  booking,
  loading,
  onClose,
  onSubmit,
}: {
  booking: TechnicianBooking;
  loading: boolean;
  onClose: () => void;
  onSubmit: (finalAmount: number) => void;
}) {
  const [amountInput, setAmountInput] = useState(String(booking.basePrice));
  const [error, setError] = useState<string | null>(null);

  function handleFormSubmit(e: React.FormEvent) {
    e.preventDefault();
    const parsed = Number(amountInput);
    if (!Number.isFinite(parsed) || parsed <= 0) {
      setError("Enter a final amount greater than 0.");
      return;
    }
    setError(null);
    onSubmit(Number(parsed.toFixed(2)));
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="complete-job-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/50 p-4 backdrop-blur-xs"
      onClick={() => {
        if (!loading) onClose();
      }}
    >
      <div
        className="w-full max-w-md rounded-[12px] border border-border bg-card p-6 shadow-lg"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2
              id="complete-job-title"
              className="font-heading text-lg font-semibold"
            >
              Mark job as completed
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Confirm the final repair charge for {booking.customerName}. The
              customer will pay this amount via Stripe.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            aria-label="Close modal"
            className="rounded-[8px] p-1 text-muted-foreground hover:bg-muted"
          >
            <X className="size-4" />
          </button>
        </div>

        <form onSubmit={handleFormSubmit} className="mt-5 space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="final-amount-input">Final amount (USD)</Label>
            <Input
              id="final-amount-input"
              type="number"
              min="0.01"
              step="0.01"
              value={amountInput}
              onChange={(e) => setAmountInput(e.target.value)}
            />
            {error && <p className="text-xs text-destructive">{error}</p>}
          </div>
          <div className="flex justify-end gap-2.5 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={loading}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading && <Loader2 className="size-4 animate-spin" />}
              Complete job
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function TechnicianRequestsManager() {
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [bookings, setBookings] = useState<TechnicianBooking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retryKey, setRetryKey] = useState(0);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [rejectTarget, setRejectTarget] = useState<TechnicianBooking | null>(null);
  const [completeTarget, setCompleteTarget] =
    useState<TechnicianBooking | null>(null);
  const [timelineTarget, setTimelineTarget] =
    useState<TechnicianBooking | null>(null);

  useEffect(() => {
    let active = true;
    const query =
      statusFilter !== "all" ? `?status=${encodeURIComponent(statusFilter)}` : "";
    apiFetch<TechnicianBooking[]>(`/api/bookings/technician${query}`, {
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
          err instanceof Error
            ? err.message
            : "Could not load repair requests."
        );
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [statusFilter, retryKey]);

  function selectFilter(nextFilter: string) {
    setLoading(true);
    setError(null);
    setStatusFilter(nextFilter);
  }

  function reloadBookings() {
    setLoading(true);
    setError(null);
    setRetryKey((k) => k + 1);
  }

  async function updateBookingStatus(
    bookingId: string,
    status: string,
    finalAmount?: number
  ) {
    setBusyId(bookingId);
    try {
      const updated = await apiFetch<TechnicianBooking>(
        `/api/bookings/${encodeURIComponent(bookingId)}/status`,
        {
          method: "PATCH",
          body:
            finalAmount !== undefined ? { status, finalAmount } : { status },
        }
      );
      setBookings((prev) =>
        statusFilter === "all"
          ? prev.map((b) => (b._id === updated._id ? updated : b))
          : prev.filter((b) => b._id !== updated._id)
      );
      toast.success(`Request marked as ${status.replace("-", " ")}.`);
      setRejectTarget(null);
      setCompleteTarget(null);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not update job status."
      );
    } finally {
      setBusyId(null);
    }
  }

  function renderActions(booking: TechnicianBooking) {
    const isBusy = busyId === booking._id;
    const timelineBtn = (
      <JobTimelineButton onClick={() => setTimelineTarget(booking)} />
    );

    if (booking.status === "requested") {
      return (
        <div className="flex flex-wrap items-center gap-1.5">
          {timelineBtn}
          <Button
            type="button"
            size="sm"
            disabled={isBusy}
            onClick={() => updateBookingStatus(booking._id, "accepted")}
          >
            {isBusy ? (
              <Loader2 className="size-3.5 animate-spin" />
            ) : (
              <Check className="size-3.5" />
            )}
            Accept
          </Button>
          <Button
            type="button"
            variant="destructive"
            size="sm"
            disabled={isBusy}
            onClick={() => setRejectTarget(booking)}
          >
            <XCircle className="size-3.5" />
            Reject
          </Button>
        </div>
      );
    }
    if (booking.status === "accepted") {
      return (
        <div className="flex flex-wrap items-center gap-1.5">
          {timelineBtn}
          <Button
            type="button"
            size="sm"
            disabled={isBusy}
            onClick={() => updateBookingStatus(booking._id, "in-progress")}
          >
            {isBusy ? (
              <Loader2 className="size-3.5 animate-spin" />
            ) : (
              <Play className="size-3.5" />
            )}
            Start Work
          </Button>
        </div>
      );
    }
    if (booking.status === "in-progress") {
      return (
        <div className="flex flex-wrap items-center gap-1.5">
          {timelineBtn}
          <Button
            type="button"
            size="sm"
            disabled={isBusy}
            onClick={() => setCompleteTarget(booking)}
          >
            <Check className="size-3.5" />
            Mark Completed
          </Button>
        </div>
      );
    }
    if (booking.status === "completed") {
      return (
        <div className="flex flex-wrap items-center gap-2">
          {timelineBtn}
          <PaymentBadge status={booking.paymentStatus} />
          <span className="font-heading text-xs font-bold">
            {CURRENCY.format(booking.finalAmount)}
          </span>
        </div>
      );
    }
    return timelineBtn;
  }

  return (
    <main className="fixmate-container space-y-6 py-8 sm:py-10">
      <PageHeader
        eyebrow="Technician workspace"
        title="Repair requests"
        description="Review incoming customer bookings and move active repairs through each stage."
      />

      <div
        role="tablist"
        aria-label="Filter repair requests by status"
        className="flex flex-wrap gap-2"
      >
        {FILTER_TABS.map((tab) => {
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
                Could not load repair requests
              </p>
              <p className="mt-1 text-sm text-muted-foreground">{error}</p>
            </div>
            <Button
              type="button"
              variant="outline"
              onClick={reloadBookings}
            >
              Try again
            </Button>
          </CardContent>
        </Card>
      ) : bookings.length === 0 ? (
        <EmptyState
          icon={ClipboardList}
          title={
            statusFilter === "all"
              ? "No repair requests yet"
              : `No ${statusFilter.replace("-", " ")} requests`
          }
          description="Requests from customers booking your approved services will appear here."
          actionLabel={statusFilter !== "all" ? "Show all requests" : undefined}
          onAction={
            statusFilter !== "all" ? () => selectFilter("all") : undefined
          }
        />
      ) : (
        <DataTable
          data={bookings}
          getRowKey={(b) => b._id}
          ariaLabel="Technician repair requests"
          columns={[
            {
              key: "service",
              header: "Service & Issue",
              render: (b) => (
                <div className="max-w-xs space-y-1">
                  <p className="font-semibold text-foreground">{b.serviceTitle}</p>
                  <p className="line-clamp-2 text-xs text-muted-foreground">
                    {b.problemDescription}
                  </p>
                </div>
              ),
            },
            {
              key: "customer",
              header: "Customer",
              render: (b) => (
                <div className="space-y-0.5 text-xs">
                  <p className="text-sm font-medium text-foreground">
                    {b.customerName}
                  </p>
                  <p className="flex items-center gap-1 text-muted-foreground">
                    <Phone className="size-3" />
                    {b.customerPhone}
                  </p>
                  <p className="flex items-center gap-1 text-muted-foreground">
                    <MapPin className="size-3 shrink-0" />
                    <span className="line-clamp-1">{b.address}</span>
                  </p>
                </div>
              ),
            },
            {
              key: "date",
              header: "Preferred Date",
              render: (b) => (
                <span className="whitespace-nowrap text-sm text-foreground">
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
              key: "actions",
              header: "Actions",
              render: renderActions,
            },
          ]}
          renderMobileCard={(b) => (
            <div className="space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-semibold text-foreground">{b.serviceTitle}</p>
                  <p className="text-xs text-muted-foreground">
                    {b.customerName} • {b.customerPhone}
                  </p>
                </div>
                <StatusBadge status={b.status} />
              </div>
              <p className="text-xs leading-relaxed text-muted-foreground">
                {b.problemDescription}
              </p>
              <div className="space-y-1 text-xs text-muted-foreground">
                <p>Address: {b.address}</p>
                <p>Preferred Date: {formatDate(b.preferredDate)}</p>
              </div>
              <div className="border-t border-border pt-3">{renderActions(b)}</div>
            </div>
          )}
        />
      )}

      <ConfirmModal
        open={Boolean(rejectTarget)}
        title="Reject this repair request?"
        description={`Are you sure you want to reject ${rejectTarget?.customerName ?? "this customer"}'s request for "${rejectTarget?.serviceTitle ?? ""}"? This cannot be undone.`}
        confirmLabel="Reject request"
        loading={busyId === rejectTarget?._id}
        onConfirm={() => {
          if (rejectTarget) {
            void updateBookingStatus(rejectTarget._id, "rejected");
          }
        }}
        onClose={() => setRejectTarget(null)}
      />

      {completeTarget && (
        <CompleteJobModal
          booking={completeTarget}
          loading={busyId === completeTarget._id}
          onClose={() => setCompleteTarget(null)}
          onSubmit={(amount) =>
            void updateBookingStatus(completeTarget._id, "completed", amount)
          }
        />
      )}

      <JobTimelineModal
        booking={timelineTarget}
        onClose={() => setTimelineTarget(null)}
      />
    </main>
  );
}
