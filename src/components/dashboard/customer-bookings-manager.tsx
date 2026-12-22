"use client";

import { useEffect, useState } from "react";
import {
  ClipboardList,
  CreditCard,
  History,
  Loader2,
  Wrench,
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
import { apiFetch } from "@/lib/api";

interface CustomerBooking {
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
  updatedAt?: string;
  statusHistory?: StatusHistoryEntry[];
}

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

export function CustomerBookingsManager() {
  const [bookings, setBookings] = useState<CustomerBooking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retryKey, setRetryKey] = useState(0);
  const [cancelTarget, setCancelTarget] = useState<CustomerBooking | null>(null);
  const [timelineTarget, setTimelineTarget] = useState<CustomerBooking | null>(null);
  const [cancelling, setCancelling] = useState(false);
  const [payingId, setPayingId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    apiFetch<CustomerBooking[]>("/api/bookings/my", { cache: "no-store" })
      .then((items) => {
        if (!active) return;
        setBookings(items);
        setError(null);
        setLoading(false);
      })
      .catch((err: unknown) => {
        if (!active) return;
        setError(
          err instanceof Error ? err.message : "Could not load your bookings."
        );
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [retryKey]);

  function reloadBookings() {
    setLoading(true);
    setError(null);
    setRetryKey((k) => k + 1);
  }

  async function confirmCancel() {
    if (!cancelTarget) return;
    setCancelling(true);
    try {
      const updated = await apiFetch<CustomerBooking>(
        `/api/bookings/${encodeURIComponent(cancelTarget._id)}/cancel`,
        { method: "PATCH" }
      );
      setBookings((prev) =>
        prev.map((item) => (item._id === updated._id ? updated : item))
      );
      toast.success("Booking cancelled.");
      setCancelTarget(null);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not cancel booking."
      );
    } finally {
      setCancelling(false);
    }
  }

  async function handlePayNow(booking: CustomerBooking) {
    setPayingId(booking._id);
    try {
      const result = await apiFetch<{ url: string; sessionId: string }>(
        "/api/payments/create-checkout-session",
        {
          method: "POST",
          body: { bookingId: booking._id },
        }
      );
      if (!result.url) {
        throw new Error("Stripe checkout URL was not returned.");
      }
      window.location.assign(result.url);
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : "Could not start payment checkout."
      );
      setPayingId(null);
    }
  }

  function renderAction(booking: CustomerBooking) {
    const timelineBtn = (
      <JobTimelineButton onClick={() => setTimelineTarget(booking)} />
    );

    if (booking.status === "requested") {
      return (
        <div className="flex flex-wrap items-center gap-1.5">
          {timelineBtn}
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="border-destructive/30 text-destructive hover:bg-destructive/10 hover:text-destructive"
            onClick={() => setCancelTarget(booking)}
          >
            <XCircle className="size-3.5" />
            Cancel
          </Button>
        </div>
      );
    }
    if (booking.status === "completed" && booking.paymentStatus === "unpaid") {
      const isPaying = payingId === booking._id;
      return (
        <div className="flex flex-wrap items-center gap-1.5">
          {timelineBtn}
          <Button
            type="button"
            size="sm"
            disabled={isPaying}
            onClick={() => void handlePayNow(booking)}
          >
            {isPaying ? (
              <Loader2 className="size-3.5 animate-spin" />
            ) : (
              <CreditCard className="size-3.5" />
            )}
            {isPaying ? "Redirecting..." : "Pay Now"}
          </Button>
        </div>
      );
    }
    if (booking.paymentStatus === "paid") {
      return (
        <div className="flex flex-wrap items-center gap-1.5">
          {timelineBtn}
          <PaymentBadge status="paid" />
        </div>
      );
    }
    return timelineBtn;
  }

  return (
    <main className="fixmate-container space-y-6 py-8 sm:py-10">
      <PageHeader
        eyebrow="Customer bookings"
        title="My bookings"
        description="Track repair progress, cancel pending requests, and pay securely once a job is completed."
      />

      {loading ? (
        <TableSkeleton />
      ) : error ? (
        <Card>
          <CardContent className="flex flex-col items-start justify-between gap-4 p-6 sm:flex-row sm:items-center">
            <div role="alert">
              <p className="font-semibold text-destructive">
                Could not load your bookings
              </p>
              <p className="mt-1 text-sm text-muted-foreground">{error}</p>
            </div>
            <Button type="button" variant="outline" onClick={reloadBookings}>
              Try again
            </Button>
          </CardContent>
        </Card>
      ) : bookings.length === 0 ? (
        <EmptyState
          icon={ClipboardList}
          title="No bookings yet"
          description="Browse verified repair services and send your first repair request."
          actionLabel="Browse services"
          actionHref="/services"
        />
      ) : (
        <DataTable
          data={bookings}
          getRowKey={(b) => b._id}
          ariaLabel="My repair bookings"
          columns={[
            {
              key: "service",
              header: "Service",
              render: (b) => (
                <div className="flex items-center gap-3">
                  {b.serviceImage ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={b.serviceImage}
                      alt={b.serviceTitle}
                      className="size-12 shrink-0 rounded-[8px] border border-border object-cover"
                    />
                  ) : (
                    <span className="flex size-12 shrink-0 items-center justify-center rounded-[8px] bg-muted text-muted-foreground">
                      <Wrench className="size-5" />
                    </span>
                  )}
                  <span className="line-clamp-1 font-semibold text-foreground">
                    {b.serviceTitle}
                  </span>
                </div>
              ),
            },
            {
              key: "technician",
              header: "Technician",
              render: (b) => (
                <span className="text-sm text-foreground">{b.technicianName}</span>
              ),
            },
            {
              key: "date",
              header: "Preferred Date",
              render: (b) => (
                <span className="whitespace-nowrap text-sm text-muted-foreground">
                  {formatDate(b.preferredDate)}
                </span>
              ),
            },
            {
              key: "amount",
              header: "Amount",
              render: (b) => (
                <div>
                  <p className="font-heading font-semibold text-foreground">
                    {CURRENCY.format(
                      b.status === "completed" ? b.finalAmount : b.basePrice
                    )}
                  </p>
                  <p className="text-[11px] text-muted-foreground">
                    {b.status === "completed" ? "Final amount" : "Starting price"}
                  </p>
                </div>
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
              key: "action",
              header: "Action",
              render: (b) => (
                <div className="flex flex-wrap items-center gap-2">
                  {renderAction(b)}
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setTimelineTarget(b)}
                  >
                    <History className="size-3.5" />
                    Timeline
                  </Button>
                </div>
              ),
            },
          ]}
          renderMobileCard={(b) => (
            <div className="space-y-3">
              <div className="flex items-start gap-3">
                {b.serviceImage ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={b.serviceImage}
                    alt={b.serviceTitle}
                    className="size-14 shrink-0 rounded-[10px] border border-border object-cover"
                  />
                ) : (
                  <span className="flex size-14 shrink-0 items-center justify-center rounded-[10px] bg-muted text-muted-foreground">
                    <Wrench className="size-5" />
                  </span>
                )}
                <div className="min-w-0 flex-1">
                  <p className="line-clamp-2 font-semibold text-foreground">
                    {b.serviceTitle}
                  </p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    Technician: {b.technicianName}
                  </p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    Preferred: {formatDate(b.preferredDate)}
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
                <div className="flex flex-wrap items-center gap-1.5">
                  <StatusBadge status={b.status} />
                  <PaymentBadge status={b.paymentStatus} />
                </div>
                <span className="font-heading text-sm font-bold">
                  {CURRENCY.format(
                    b.status === "completed" ? b.finalAmount : b.basePrice
                  )}
                </span>
              </div>
              <div className="flex flex-wrap items-center justify-end gap-2">
                {renderAction(b)}
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setTimelineTarget(b)}
                >
                  <History className="size-3.5" />
                  Timeline
                </Button>
              </div>
            </div>
          )}
        />
      )}

      <ConfirmModal
        open={Boolean(cancelTarget)}
        title="Cancel this repair request?"
        description={`Your request for "${cancelTarget?.serviceTitle ?? ""}" will be cancelled and cannot be reopened.`}
        confirmLabel="Yes, cancel request"
        loading={cancelling}
        onConfirm={confirmCancel}
        onClose={() => setCancelTarget(null)}
      />

      <JobTimelineModal
        booking={timelineTarget}
        onClose={() => setTimelineTarget(null)}
      />
    </main>
  );
}
