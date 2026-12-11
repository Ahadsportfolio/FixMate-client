"use client";

import { useEffect, useState } from "react";
import { CreditCard, DollarSign } from "lucide-react";
import {
  EmptyState,
  PageHeader,
  StatsCard,
} from "@/components/shared/dashboard-primitives";
import { DataTable, TableSkeleton } from "@/components/shared/data-table";
import { PaymentBadge } from "@/components/shared/status-badges";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { apiFetch } from "@/lib/api";

interface AdminPayment {
  _id: string;
  bookingId: string;
  serviceTitle: string;
  customerName: string;
  customerEmail: string;
  technicianName: string;
  technicianEmail: string;
  amount: number;
  transactionId: string;
  paymentStatus: string;
  paidAt: string;
}

interface AdminPaymentsResponse {
  payments: AdminPayment[];
  totalRevenue: number;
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

export function AdminTransactionsList() {
  const [data, setData] = useState<AdminPaymentsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retryKey, setRetryKey] = useState(0);

  useEffect(() => {
    let active = true;
    apiFetch<AdminPaymentsResponse>("/api/admin/payments", { cache: "no-store" })
      .then((res) => {
        if (!active) return;
        setData(res);
        setError(null);
        setLoading(false);
      })
      .catch((err: unknown) => {
        if (!active) return;
        setError(
          err instanceof Error ? err.message : "Could not load transactions."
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
        eyebrow="Admin finance"
        title="Transactions"
        description="Every verified Stripe payment processed across FixMate."
      />

      {loading ? (
        <TableSkeleton />
      ) : error ? (
        <Card>
          <CardContent className="flex flex-col items-start justify-between gap-4 p-6 sm:flex-row sm:items-center">
            <div role="alert">
              <p className="font-semibold text-destructive">
                Could not load transactions
              </p>
              <p className="mt-1 text-sm text-muted-foreground">{error}</p>
            </div>
            <Button type="button" variant="outline" onClick={reload}>
              Try again
            </Button>
          </CardContent>
        </Card>
      ) : data ? (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <StatsCard
              label="Total platform revenue"
              value={CURRENCY.format(data.totalRevenue)}
              detail={`${data.payments.length} completed ${
                data.payments.length === 1 ? "transaction" : "transactions"
              }`}
              icon={DollarSign}
              accentClass="bg-green-100 text-green-800"
            />
          </div>

          {data.payments.length === 0 ? (
            <EmptyState
              icon={CreditCard}
              title="No transactions yet"
              description="Verified Stripe payments from completed repair bookings will appear here."
            />
          ) : (
            <DataTable
              data={data.payments}
              getRowKey={(p) => p._id}
              ariaLabel="Platform transactions"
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
                  key: "customer",
                  header: "Customer",
                  render: (p) => (
                    <div>
                      <p className="text-sm font-medium text-foreground">
                        {p.customerName}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {p.customerEmail}
                      </p>
                    </div>
                  ),
                },
                {
                  key: "technician",
                  header: "Technician",
                  render: (p) => (
                    <span className="text-sm text-foreground">
                      {p.technicianName}
                    </span>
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
                  header: "Date",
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
                      <p className="font-semibold text-foreground">
                        {p.serviceTitle}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {p.customerName} → {p.technicianName}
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
        </div>
      ) : null}
    </main>
  );
}
