import Link from "next/link";
import { ArrowRight, Wrench } from "lucide-react";
import {
  ServiceCard,
  ServiceCardSkeleton,
  type Service,
} from "@/components/services/service-card";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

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
  const apiBaseUrl = (
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
  ).replace(/\/+$/, "");

  let services: Service[] = [];
  let loadError = false;

  try {
    const response = await fetch(
      `${apiBaseUrl}/api/services?sort=newest&limit=6`,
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
      className="fixmate-container space-y-8"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.14em] text-primary">
            Featured services
          </p>
          <h2
            id="featured-services-heading"
            className="fixmate-section-heading mt-2"
          >
            Latest verified repair services
          </h2>
          <p className="fixmate-section-subtitle max-w-2xl">
            Browse newly approved listings from local technicians ready for home
            visits or shop drop-off.
          </p>
        </div>
        <Link
          href="/services"
          className={buttonVariants({ variant: "outline" })}
        >
          View All Services
          <ArrowRight aria-hidden="true" className="size-4" />
        </Link>
      </div>

      {loadError ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-between gap-4 p-8 text-center sm:flex-row sm:text-left">
            <div>
              <p className="font-heading text-lg font-semibold text-foreground">
                Featured services are temporarily unavailable
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                Visit the services catalog to search and filter live listings.
              </p>
            </div>
            <Link href="/services" className={buttonVariants()}>
              Browse Services
            </Link>
          </CardContent>
        </Card>
      ) : services.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center p-10 text-center">
            <span className="flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary">
              <Wrench aria-hidden="true" className="size-5" />
            </span>
            <h3 className="mt-4 font-heading text-lg font-semibold">
              No featured services yet
            </h3>
            <p className="mt-1 max-w-md text-sm text-muted-foreground">
              Approved technician services will appear here automatically.
            </p>
          </CardContent>
        </Card>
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
