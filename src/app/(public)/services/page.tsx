import { Suspense } from "react";
import { ServiceCardSkeleton } from "@/components/services/service-card";
import { ServicesBrowser } from "./services-browser";

function ServicesPageFallback() {
  return (
    <div className="space-y-7">
      <div className="h-36 animate-pulse rounded-[12px] border border-border bg-card" />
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
    <section className="fixmate-container space-y-8 py-10 sm:py-14">
      <header className="max-w-3xl">
        <p className="text-sm font-semibold uppercase tracking-[0.14em] text-primary">
          Find trusted local help
        </p>
        <h1 className="mt-2 text-3xl font-bold sm:text-4xl">
          Browse repair services
        </h1>
        <p className="mt-3 text-base leading-relaxed text-muted-foreground">
          Compare verified repair specialists, service options, and starting
          prices. Pay only after your repair is complete.
        </p>
      </header>

      <Suspense fallback={<ServicesPageFallback />}>
        <ServicesBrowser />
      </Suspense>
    </section>
  );
}
