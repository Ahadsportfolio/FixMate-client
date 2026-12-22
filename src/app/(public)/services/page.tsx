import { Suspense } from "react";
import { ServiceCardSkeleton } from "@/components/services/service-card";
import { ServicesBrowser } from "./services-browser";

function ServicesPageFallback() {
  return (
    <div className="space-y-7">
      <div className="h-24 animate-pulse rounded-[6px] border border-border bg-surface" />
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {Array.from({ length: 8 }, (_, index) => (
          <ServiceCardSkeleton key={index} />
        ))}
      </div>
    </div>
  );
}

export default function ServicesPage() {
  return (
    <section className="fixmate-container space-y-8 py-10 sm:py-12">
      <header className="max-w-3xl border-b border-border pb-6">
        <h1 className="font-heading text-3xl font-bold tracking-[-0.03em] text-foreground sm:text-4xl">
          Repair services
        </h1>
        <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground sm:text-base">
          Compare approved listings by category, service mode, and starting
          price. Payment opens only after the repair is marked complete.
        </p>
      </header>

      <Suspense fallback={<ServicesPageFallback />}>
        <ServicesBrowser />
      </Suspense>
    </section>
  );
}
