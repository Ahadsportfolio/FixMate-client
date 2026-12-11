import Link from "next/link";
import { ArrowLeft, SearchX } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function ServiceNotFound() {
  return (
    <section className="fixmate-container flex min-h-[50vh] items-center justify-center py-12 sm:py-16">
      <div className="w-full max-w-xl rounded-[16px] border border-border bg-card px-6 py-10 text-center shadow-sm sm:px-10">
        <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-primary/10 text-primary">
          <SearchX aria-hidden="true" className="size-7" />
        </div>
        <p className="mt-6 text-sm font-semibold uppercase tracking-[0.14em] text-primary">
          Service unavailable
        </p>
        <h1 className="mt-2 font-heading text-3xl font-bold sm:text-4xl">
          We couldn&apos;t find this service
        </h1>
        <p className="mx-auto mt-4 max-w-md text-base leading-relaxed text-muted-foreground">
          This link may be incorrect, or the service may no longer be
          available. Browse current repair services to find the right help.
        </p>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Link
            href="/services"
            className={cn(buttonVariants(), "w-full sm:w-auto")}
          >
            Browse services
          </Link>
          <Link
            href="/"
            className={cn(buttonVariants({ variant: "outline" }), "w-full sm:w-auto")}
          >
            <ArrowLeft aria-hidden="true" />
            Back to home
          </Link>
        </div>
      </div>
    </section>
  );
}
