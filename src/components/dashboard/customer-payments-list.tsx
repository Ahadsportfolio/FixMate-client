"use client";

import { useEffect, useState } from "react";
import { CreditCard } from "lucide-react";
import { EmptyState, PageHeader } from "@/components/shared/dashboard-primitives";
import { DataTable, TableSkeleton } from "@/components/shared/data-table";
import { PaymentBadge } from "@/components/shared/status-badges";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { apiFetch } from "@/lib/api";

interface CustomerPayment {
  _id: string;
  bookingId: string;
  serviceTitle: string;
  technicianName: string;
  amount: number;
  currency: string;
  transactionId: string;
  paymentStatus: string;
  paidAt: string;
}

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

export function CustomerPaymentsList() {
  const [payments, setPayments] = useState<CustomerPayment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retryKey, setRetryKey] = useState(0);

  useEffect(() => {
    let active = true;
    apiFetch<CustomerPayment[]>("/api/payments/my", { cache: "no-store" })
      .then((items) => {
        if (!active) return;
        setPayments(items);
        setError(null);
        setLoading(false);
      })
      .catch((err: unknown) => {
        if (!active) return;
        setError(
          err instanceof Error ? err.message : "Could not load your payments."
        );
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

  return (
    <main className="fixmate-container space-y-6 py-8 sm:py-10">
      <PageHeader
        eyebrow="Payment history"
        title="My payments"
        description="View receipts and transaction IDs for your completed FixMate repairs."
      />

      {loading ? (
        <TableSkeleton />
      ) : error ? (
        <Card>
          <CardContent className="flex flex-col items-start justify-between gap-4 p-6 sm:flex-row sm:items-center">
            <div role="alert">
              <p className="font-semibold text-destructive">
                Could not load payment history
              </p>
              <p className="mt-1 text-sm text-muted-foreground">{error}</p>
            </div>
            <Button type="button" variant="outline" onClick={reload}>
              Try again
            </Button>
          </CardContent>
        </Card>
      ) : payments.length === 0 ? (
        <EmptyState
          icon={CreditCard}
          title="No payments recorded yet"
          description="Once a technician completes your repair and you pay via Stripe, your receipt will appear here."
          actionLabel="View my bookings"
          actionHref="/dashboard/customer/bookings"
        />
      ) : (
        <DataTable
          data={payments}
          getRowKey={(p) => p._id}
          ariaLabel="Customer payment history"
          columns={[
            {
              key: "service",
              header: "Service",
              render: (p) => (
                <span className="font-semibold text-foreground">
                  {p.serviceTitle}
                </span>
              ),
            },
            {
              key: "technician",
              header: "Technician",
              render: (p) => (
                <span className="text-sm text-foreground">{p.technicianName}</span>
              ),
            },
            {
              key: "amount",
              header: "Amount",
              render: (p) => (
                <span className="font-heading font-semibold text-foreground">
                  {CURRENCY.format(p.amount)}
                </span>
              ),
            },
            {
              key: "tx",
              header: "Transaction ID",
              render: (p) => (
                <code className="rounded bg-muted px-2 py-1 font-mono text-xs text-foreground">
                  {p.transactionId}
                </code>
              ),
            },
            {
              key: "status",
              header: "Status",
              render: (p) => <PaymentBadge status={p.paymentStatus} />,
            },
            {
              key: "date",
              header: "Payment Date",
              render: (p) => (
                <span className="whitespace-nowrap text-sm text-muted-foreground">
                  {formatDate(p.paidAt)}
                </span>
              ),
            },
          ]}
          renderMobileCard={(p) => (
            <div className="space-y-2.5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-semibold text-foreground">{p.serviceTitle}</p>
                  <p className="text-xs text-muted-foreground">
                    Technician: {p.technicianName}
                  </p>
                </div>
                <PaymentBadge status={p.paymentStatus} />
              </div>
              <div className="flex items-center justify-between border-t border-border pt-2.5 text-sm">
                <span className="font-heading font-bold">
                  {CURRENCY.format(p.amount)}
                </span>
                <span className="text-xs text-muted-foreground">
                  {formatDate(p.paidAt)}
                </span>
              </div>
              <p className="truncate font-mono text-xs text-muted-foreground">
                TX: {p.transactionId}
              </p>
            </div>
          )}
        />
      )}
    </main>
  );
}
