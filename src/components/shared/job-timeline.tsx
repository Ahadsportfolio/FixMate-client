"use client";

import { useEffect } from "react";
import {
  CheckCircle2,
  ClipboardCheck,
  Clock,
  CreditCard,
  Send,
  Wrench,
  X,
  XCircle,
  type LucideIcon,
} from "lucide-react";
import {
  PaymentBadge,
  StatusBadge,
} from "@/components/shared/status-badges";
import { cn } from "@/lib/utils";

export interface StatusHistoryEntry {
  status: string;
  changedAt?: string | null;
}

export interface TimelineBooking {
  _id: string;
  serviceTitle: string;
  customerName?: string;
  technicianName?: string;
  status: string;
  paymentStatus: string;
  basePrice?: number;
  finalAmount?: number;
  createdAt?: string | null;
  updatedAt?: string | null;
  paidAt?: string | null;
  statusHistory?: StatusHistoryEntry[];
}

interface TimelineStep {
  key: string;
  label: string;
  description: string;
  timestamp: string | null;
  state: "completed" | "current" | "pending" | "terminal";
  icon: LucideIcon;
}

const CURRENCY = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 2,
});

function formatTimestamp(value?: string | null): string | null {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}

function buildSteps(booking: TimelineBooking): TimelineStep[] {
  const historyMap = new Map<string, string>();
  if (Array.isArray(booking.statusHistory)) {
    for (const entry of booking.statusHistory) {
      if (entry?.status && entry?.changedAt) {
        historyMap.set(entry.status, entry.changedAt);
      }
    }
  }

  if (!historyMap.has("requested") && booking.createdAt) {
    historyMap.set("requested", booking.createdAt);
  }
  if (!historyMap.has(booking.status) && booking.updatedAt) {
    historyMap.set(booking.status, booking.updatedAt);
  }

  const isRejected = booking.status === "rejected";
  const isCancelled = booking.status === "cancelled";

  if (isRejected || isCancelled) {
    return [
      {
        key: "requested",
        label: "Request Submitted",
        description: "Customer sent the repair booking request.",
        timestamp: historyMap.get("requested") ?? booking.createdAt ?? null,
        state: "completed",
        icon: Send,
      },
      {
        key: booking.status,
        label: isRejected ? "Request Rejected" : "Request Cancelled",
        description: isRejected
          ? "The technician declined this repair request."
          : "The customer cancelled this request before acceptance.",
        timestamp:
          historyMap.get(booking.status) ?? booking.updatedAt ?? null,
        state: "terminal",
        icon: XCircle,
      },
    ];
  }

  const orderedStatuses = [
    {
      key: "requested",
      label: "Request Submitted",
      description: "Repair request received and awaiting technician review.",
      icon: Send,
    },
    {
      key: "accepted",
      label: "Accepted by Technician",
      description: "Technician confirmed availability and accepted the job.",
      icon: ClipboardCheck,
    },
    {
      key: "in-progress",
      label: "Repair In Progress",
      description: "Technician is actively diagnosing or fixing the device.",
      icon: Wrench,
    },
    {
      key: "completed",
      label: "Job Completed",
      description:
        booking.status === "completed" && typeof booking.finalAmount === "number"
          ? `Final repair charge confirmed at ${CURRENCY.format(booking.finalAmount)}.`
          : "Technician marks the repair done and sets the final charge.",
      icon: CheckCircle2,
    },
  ];

  const currentIdx = orderedStatuses.findIndex(
    (step) => step.key === booking.status
  );
  const isPaid = booking.paymentStatus === "paid";

  const steps: TimelineStep[] = orderedStatuses.map((step, index) => {
    const reached = currentIdx >= 0 && index <= currentIdx;
    const isCurrent =
      index === currentIdx && !(step.key === "completed" && isPaid);
    return {
      key: step.key,
      label: step.label,
      description: step.description,
      timestamp: reached ? historyMap.get(step.key) ?? null : null,
      state: isCurrent ? "current" : reached ? "completed" : "pending",
      icon: step.icon,
    };
  });

  steps.push({
    key: "paid",
    label: "Payment Settled",
    description: isPaid
      ? "Paid securely through Stripe Checkout."
      : booking.status === "completed"
        ? "Ready for secure Stripe payment by the customer."
        : "Unlocks automatically once the repair is marked completed.",
    timestamp: isPaid ? booking.paidAt ?? booking.updatedAt ?? null : null,
    state: isPaid
      ? "completed"
      : booking.status === "completed"
        ? "current"
        : "pending",
    icon: CreditCard,
  });

  return steps;
}

export function JobTimeline({ booking }: { booking: TimelineBooking }) {
  const steps = buildSteps(booking);

  return (
    <ol aria-label="Job progress timeline" className="relative space-y-0">
      {steps.map((step, index) => {
        const Icon = step.icon;
        const isLast = index === steps.length - 1;
        const formattedTime = formatTimestamp(step.timestamp);

        const dotClasses =
          step.state === "completed"
            ? "border-primary bg-primary text-primary-foreground"
            : step.state === "current"
              ? "border-primary bg-primary/15 text-primary ring-4 ring-primary/15"
              : step.state === "terminal"
                ? "border-destructive bg-destructive text-white"
                : "border-border bg-muted text-muted-foreground";

        const lineCompleted =
          step.state === "completed" &&
          steps[index + 1]?.state !== "pending";

        return (
          <li key={step.key} className="relative flex gap-4 pb-6 last:pb-0">
            {!isLast && (
              <span
                aria-hidden="true"
                className={cn(
                  "absolute left-[15px] top-8 bottom-0 w-0.5",
                  lineCompleted ? "bg-primary/60" : "bg-border"
                )}
              />
            )}
            <span
              className={cn(
                "relative z-10 flex size-8 shrink-0 items-center justify-center rounded-full border-2 transition-colors",
                dotClasses
              )}
            >
              <Icon aria-hidden="true" className="size-3.5" />
            </span>
            <div className="min-w-0 flex-1 pt-0.5">
              <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
                <p
                  className={cn(
                    "font-heading text-sm font-semibold",
                    step.state === "pending"
                      ? "text-muted-foreground"
                      : step.state === "terminal"
                        ? "text-destructive"
                        : "text-foreground"
                  )}
                >
                  {step.label}
                </p>
                {formattedTime ? (
                  <time
                    dateTime={step.timestamp ?? undefined}
                    className="font-mono text-[11px] text-muted-foreground"
                  >
                    {formattedTime}
                  </time>
                ) : step.state === "pending" ? (
                  <span className="inline-flex items-center gap-1 text-[11px] text-muted-foreground">
                    <Clock aria-hidden="true" className="size-3" />
                    Pending
                  </span>
                ) : step.state === "current" ? (
                  <span className="text-[11px] font-medium text-primary">
                    Current stage
                  </span>
                ) : null}
              </div>
              <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
                {step.description}
              </p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}

export function JobTimelineButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex cursor-pointer items-center gap-1.5 rounded-[8px] border border-border bg-card px-2.5 py-1.5 text-xs font-semibold text-foreground transition-colors hover:border-primary/40 hover:bg-primary/5 hover:text-primary"
      aria-label="View job timeline"
    >
      <Clock aria-hidden="true" className="size-3.5" />
      Timeline
    </button>
  );
}

export function JobTimelineModal({
  booking,
  onClose,
}: {
  booking: TimelineBooking | null;
  onClose: () => void;
}) {
  useEffect(() => {
    if (!booking) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [booking, onClose]);

  if (!booking) return null;

  const amount =
    booking.status === "completed" && typeof booking.finalAmount === "number"
      ? booking.finalAmount
      : booking.basePrice;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="job-timeline-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-[8px] border border-border bg-card p-6 shadow-lg"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 border-b border-border pb-4">
          <div className="min-w-0">
            <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-primary">
              Job Timeline
            </p>
            <h2
              id="job-timeline-title"
              className="mt-1 font-heading text-lg font-bold text-foreground"
            >
              {booking.serviceTitle}
            </h2>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <StatusBadge status={booking.status} />
              <PaymentBadge status={booking.paymentStatus} />
              {typeof amount === "number" && (
                <span className="font-mono text-xs font-semibold text-foreground">
                  {CURRENCY.format(amount)}
                </span>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close timeline"
            className="shrink-0 cursor-pointer rounded-[6px] p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            <X className="size-4" />
          </button>
        </div>

        {(booking.customerName || booking.technicianName) && (
          <dl className="mt-4 grid grid-cols-2 gap-3 rounded-[6px] border border-border bg-surface/70 px-3.5 py-2.5 text-xs">
            {booking.customerName && (
              <div>
                <dt className="text-muted-foreground">Customer</dt>
                <dd className="mt-0.5 truncate font-semibold text-foreground">
                  {booking.customerName}
                </dd>
              </div>
            )}
            {booking.technicianName && (
              <div>
                <dt className="text-muted-foreground">Technician</dt>
                <dd className="mt-0.5 truncate font-semibold text-foreground">
                  {booking.technicianName}
                </dd>
              </div>
            )}
          </dl>
        )}

        <div className="mt-5">
          <JobTimeline booking={booking} />
        </div>
      </div>
    </div>
  );
}
