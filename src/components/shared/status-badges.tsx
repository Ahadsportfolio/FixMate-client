import { cn } from "@/lib/utils";

const BOOKING_STATUS_CLASSES: Record<string, string> = {
  requested: "border-blue-200 bg-blue-100 text-blue-800",
  accepted: "border-indigo-200 bg-indigo-100 text-indigo-800",
  "in-progress": "border-amber-200 bg-amber-100 text-amber-800",
  completed: "border-green-200 bg-green-100 text-green-800",
  rejected: "border-red-200 bg-red-100 text-red-800",
  cancelled: "border-slate-200 bg-slate-100 text-slate-700",
};

const BOOKING_STATUS_LABELS: Record<string, string> = {
  requested: "Requested",
  accepted: "Accepted",
  "in-progress": "In Progress",
  completed: "Completed",
  rejected: "Rejected",
  cancelled: "Cancelled",
};

const APPROVAL_STATUS_CLASSES: Record<string, string> = {
  pending: "border-amber-200 bg-amber-100 text-amber-800",
  approved: "border-green-200 bg-green-100 text-green-800",
  rejected: "border-red-200 bg-red-100 text-red-800",
};

const APPROVAL_STATUS_LABELS: Record<string, string> = {
  pending: "Pending",
  approved: "Approved",
  rejected: "Rejected",
};

export function formatBookingStatus(status: string): string {
  if (BOOKING_STATUS_LABELS[status]) return BOOKING_STATUS_LABELS[status];
  return status
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

export function StatusBadge({
  status,
  className,
}: {
  status: string;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap",
        BOOKING_STATUS_CLASSES[status] ??
          "border-slate-200 bg-slate-100 text-slate-700",
        className
      )}
    >
      {formatBookingStatus(status)}
    </span>
  );
}

export function PaymentBadge({
  status,
  className,
}: {
  status: string;
  className?: string;
}) {
  const isPaid = status === "paid";
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap",
        isPaid
          ? "border-green-200 bg-green-100 text-green-800"
          : "border-amber-500/80 bg-transparent text-amber-800",
        className
      )}
    >
      {isPaid ? "Paid" : "Unpaid"}
    </span>
  );
}

export function ApprovalBadge({
  status,
  className,
}: {
  status: string;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap",
        APPROVAL_STATUS_CLASSES[status] ??
          "border-slate-200 bg-slate-100 text-slate-700",
        className
      )}
    >
      {APPROVAL_STATUS_LABELS[status] ?? status}
    </span>
  );
}
