import Link from "next/link";
import { ArrowRight } from "lucide-react";
import {
  ServiceCard,
  ServiceCardSkeleton,
  type Service,
} from "@/components/services/service-card";
import { buttonVariants } from "@/components/ui/button";
import { getApiBaseUrl } from "@/lib/api-url";

interface FeaturedServicesResponse {
  success?: boolean;
  data?: Service[];
}

export function FeaturedServicesSkeleton() {
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: 6 }, (_, index) => (
        <ServiceCardSkeleton key={index} />
      ))}
    </div>
  );
}

export async function FeaturedServicesSection() {
  let services: Service[] = [];
  let loadError = false;

  try {
    const response = await fetch(
      `${getApiBaseUrl()}/api/services?sort=newest&limit=6`,
      { cache: "no-store" }
    );
    if (!response.ok) {
      loadError = true;
    } else {
      const payload = (await response.json()) as FeaturedServicesResponse;
      services = Array.isArray(payload.data) ? payload.data : [];
    }
  } catch {
    loadError = true;
  }

  return (
    <section
      aria-labelledby="featured-services-heading"
      className="fixmate-container space-y-7"
    >
      <div className="flex flex-col gap-3 border-b border-border pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 id="featured-services-heading" className="fixmate-section-heading">
            Recently listed repairs
          </h2>
          <p className="mt-1.5 text-sm text-muted-foreground sm:text-base">
            The latest services approved by FixMate admins and open for booking.
          </p>
        </div>
        <Link
          href="/services"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary transition-colors hover:text-primary-hover"
        >
          See all services
          <ArrowRight aria-hidden="true" className="size-4" />
        </Link>
      </div>

      {loadError ? (
        <div className="flex flex-col items-start justify-between gap-4 rounded-[6px] border border-border bg-surface p-6 sm:flex-row sm:items-center">
          <div>
            <p className="font-heading text-base font-semibold text-foreground">
              Couldn&apos;t reach the live listings right now.
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              Open the catalog page to retry loading available services.
            </p>
          </div>
          <Link href="/services" className={buttonVariants({ size: "sm" })}>
            Open catalog
          </Link>
        </div>
      ) : services.length === 0 ? (
        <div className="flex flex-col items-start justify-between gap-4 rounded-[6px] border border-dashed border-border bg-surface/60 p-8 sm:flex-row sm:items-center">
          <div>
            <h3 className="font-heading text-base font-semibold text-foreground">
              No services published yet
            </h3>
            <p className="mt-1 max-w-md text-sm text-muted-foreground">
              New listings appear here as soon as an admin approves them. Offer
              a repair skill to be the first on the board.
            </p>
          </div>
          <Link
            href="/sign-up"
            className={buttonVariants({ variant: "outline", size: "sm" })}
          >
            Join as technician
          </Link>
        </div>
      ) : (
        <div className="grid items-stretch gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((service) => (
            <ServiceCard key={service._id} service={service} />
          ))}
        </div>
      )}
    </section>
  );
}
