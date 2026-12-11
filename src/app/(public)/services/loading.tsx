import { ServiceCardSkeleton } from "@/components/services/service-card";

export default function ServicesLoading() {
  return (
    <section className="fixmate-container space-y-8 py-10 sm:py-14">
      <div className="max-w-3xl space-y-3">
        <div className="h-4 w-40 animate-pulse rounded bg-muted" />
        <div className="h-10 w-72 max-w-full animate-pulse rounded-md bg-muted" />
        <div className="h-5 w-full max-w-2xl animate-pulse rounded-md bg-muted" />
      </div>
      <div className="h-36 animate-pulse rounded-[12px] border border-border bg-card" />
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {Array.from({ length: 8 }, (_, index) => (
          <ServiceCardSkeleton key={index} />
        ))}
      </div>
    </section>
  );
}
