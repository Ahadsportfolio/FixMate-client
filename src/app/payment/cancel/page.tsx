import Link from "next/link";
import { ArrowLeft, XCircle } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export default function PaymentCancelPage() {
  return (
    <section className="fixmate-container flex min-h-[60vh] items-center justify-center py-12 sm:py-16">
      <Card className="w-full max-w-lg">
        <CardContent className="space-y-5 p-6 text-center sm:p-10">
          <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-amber-100 text-amber-700">
            <XCircle className="size-7" />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-amber-700">
              Checkout cancelled
            </p>
            <h1 className="mt-2 font-heading text-2xl font-bold sm:text-3xl">
              Payment was not completed
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              No charge was made and your booking remains unchanged. You can try
              paying again whenever you are ready.
            </p>
          </div>
          <div className="flex flex-col gap-2.5 sm:flex-row sm:justify-center">
            <Link href="/dashboard/customer/bookings" className={buttonVariants()}>
              Try Again in My Bookings
            </Link>
            <Link
              href="/services"
              className={buttonVariants({ variant: "outline" })}
            >
              <ArrowLeft className="size-4" />
              Browse Services
            </Link>
          </div>
        </CardContent>
      </Card>
    </section>
  );
}
