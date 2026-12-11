"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { AlertCircle, ArrowRight, CheckCircle2, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { apiFetch } from "@/lib/api";
import { cn } from "@/lib/utils";

interface VerifiedPayment {
  _id: string;
  bookingId: string;
  serviceTitle: string;
  amount: number;
  transactionId: string;
  paidAt: string;
}

const CURRENCY = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 2,
});

export function PaymentSuccessView() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session_id")?.trim() || "";
  const [state, setState] = useState<{
    loading: boolean;
    payment: VerifiedPayment | null;
    error: string | null;
  }>({
    loading: Boolean(sessionId),
    payment: null,
    error: sessionId ? null : "Missing Stripe session ID in the URL.",
  });

  useEffect(() => {
    if (!sessionId) return;
    let active = true;

    apiFetch<VerifiedPayment>(
      `/api/payments/verify?session_id=${encodeURIComponent(sessionId)}`,
      { cache: "no-store" }
    )
      .then((payment) => {
        if (!active) return;
        setState({ loading: false, payment, error: null });
        toast.success("Payment verified and saved!");
      })
      .catch((err: unknown) => {
        if (!active) return;
        const message =
          err instanceof Error
            ? err.message
            : "Could not verify this payment session.";
        setState({ loading: false, payment: null, error: message });
        toast.error(message);
      });

    return () => {
      active = false;
    };
  }, [sessionId]);

  return (
    <section className="fixmate-container flex min-h-[60vh] items-center justify-center py-12 sm:py-16">
      <Card className="w-full max-w-lg">
        <CardContent className="p-6 text-center sm:p-10">
          {state.loading ? (
            <div className="space-y-4 py-6">
              <Loader2 className="mx-auto size-10 animate-spin text-primary" />
              <h1 className="font-heading text-2xl font-bold">
                Verifying your payment...
              </h1>
              <p className="text-sm text-muted-foreground">
                Please wait while we confirm your transaction with Stripe.
              </p>
            </div>
          ) : state.error ? (
            <div className="space-y-4">
              <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-destructive/10 text-destructive">
                <AlertCircle className="size-7" />
              </div>
              <h1 className="font-heading text-2xl font-bold">
                Payment verification failed
              </h1>
              <p className="text-sm text-muted-foreground">{state.error}</p>
              <Link
                href="/dashboard/customer/bookings"
                className={cn(buttonVariants({ variant: "outline" }), "mt-2")}
              >
                Back to My Bookings
              </Link>
            </div>
          ) : state.payment ? (
            <div className="space-y-5">
              <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-green-100 text-green-700">
                <CheckCircle2 className="size-7" />
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
                  Payment confirmed
                </p>
                <h1 className="mt-2 font-heading text-2xl font-bold sm:text-3xl">
                  Thank you for your payment!
                </h1>
                <p className="mt-1.5 text-sm text-muted-foreground">
                  {state.payment.serviceTitle}
                </p>
              </div>

              <dl className="space-y-3 rounded-[12px] border border-border bg-surface p-4 text-left text-sm">
                <div className="flex items-center justify-between gap-2">
                  <dt className="text-muted-foreground">Amount paid</dt>
                  <dd className="font-heading text-lg font-bold text-foreground">
                    {CURRENCY.format(state.payment.amount)}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-2 border-t border-border pt-3">
                  <dt className="text-muted-foreground">Transaction ID</dt>
                  <dd className="max-w-[230px] truncate font-mono text-xs text-foreground">
                    {state.payment.transactionId}
                  </dd>
                </div>
              </dl>

              <div className="flex flex-col gap-2.5 sm:flex-row sm:justify-center">
                <Link
                  href="/dashboard/customer/bookings"
                  className={buttonVariants()}
                >
                  Go to My Bookings
                  <ArrowRight className="size-4" />
                </Link>
                <Link
                  href="/dashboard/customer/payments"
                  className={buttonVariants({ variant: "outline" })}
                >
                  View Payment History
                </Link>
              </div>
            </div>
          ) : null}
        </CardContent>
      </Card>
    </section>
  );
}
