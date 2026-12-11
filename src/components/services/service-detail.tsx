"use client";

import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  Clock3,
  MapPin,
  ShieldCheck,
  Store,
  Wrench,
} from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ServiceRequestPanel } from "@/components/services/service-request-panel";
import type { Service } from "@/components/services/service-card";
import { cn } from "@/lib/utils";

const currencyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 2,
});

export function ServiceDetail({ service }: { service: Service }) {
  const technician = service.technician ?? {
    name: service.technicianName,
    image: null,
    area: service.serviceArea,
    bio: "",
  };
  const isShopDropOff = service.serviceMode === "Shop Drop-off";

  return (
    <article className="fixmate-container space-y-8 py-8 sm:py-12">
      <Link
        href="/services"
        className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
      >
        <ArrowLeft aria-hidden="true" className="size-4" />
        Back to services
      </Link>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1.35fr)_minmax(320px,0.8fr)] lg:items-start">
        <div className="space-y-7">
          <div className="relative aspect-[4/3] overflow-hidden rounded-[16px] border border-border bg-muted sm:aspect-[16/10]">
            {service.image ? (
              <Image
                src={service.image}
                alt={service.title}
                fill
                priority
                sizes="(min-width: 1024px) 65vw, 100vw"
                className="object-cover"
              />
            ) : (
              <div className="flex h-full items-center justify-center text-muted-foreground">
                <Wrench aria-hidden="true" className="size-14" />
              </div>
            )}
          </div>

          <section aria-labelledby="service-description">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
                {service.category}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-muted px-3 py-1 text-xs font-medium text-muted-foreground">
                {isShopDropOff ? (
                  <Store aria-hidden="true" className="size-3.5" />
                ) : (
                  <Wrench aria-hidden="true" className="size-3.5" />
                )}
                {service.serviceMode}
              </span>
            </div>
            <h1 className="mt-4 font-heading text-3xl font-bold sm:text-4xl">
              {service.title}
            </h1>
            <p className="mt-4 whitespace-pre-line text-base leading-relaxed text-muted-foreground">
              {service.description}
            </p>

            <dl className="mt-6 grid gap-4 rounded-[12px] border border-border bg-card p-5 sm:grid-cols-2">
              <div>
                <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  Service area
                </dt>
                <dd className="mt-1 flex items-center gap-2 text-sm font-semibold">
                  <MapPin
                    aria-hidden="true"
                    className="size-4 text-primary"
                  />
                  {service.serviceArea}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  Estimated duration
                </dt>
                <dd className="mt-1 flex items-center gap-2 text-sm font-semibold">
                  <Clock3
                    aria-hidden="true"
                    className="size-4 text-primary"
                  />
                  {service.estimatedDuration}
                </dd>
              </div>
            </dl>
          </section>

          <Card>
            <CardContent className="p-5 sm:p-6">
              <div className="flex items-start gap-4">
                {technician.image ? (
                  <Image
                    src={technician.image}
                    alt={technician.name}
                    width={56}
                    height={56}
                    className="size-14 shrink-0 rounded-full border border-border object-cover"
                  />
                ) : (
                  <div className="flex size-14 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                    <Wrench aria-hidden="true" className="size-6" />
                  </div>
                )}
                <div className="min-w-0">
                  <p className="text-xs font-semibold uppercase tracking-wide text-primary">
                    Service technician
                  </p>
                  <h2 className="mt-1 font-heading text-lg font-semibold">
                    {technician.name}
                  </h2>
                  {technician.area && (
                    <p className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground">
                      <MapPin aria-hidden="true" className="size-3.5" />
                      {technician.area}
                    </p>
                  )}
                  {technician.bio && (
                    <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                      {technician.bio}
                    </p>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <aside className="space-y-4 lg:sticky lg:top-24">
          <Card>
            <CardContent className="p-5 sm:p-6">
              <p className="text-sm font-medium text-muted-foreground">
                Starting price
              </p>
              <p className="mt-1 font-heading text-3xl font-bold">
                {currencyFormatter.format(service.basePrice)}
              </p>
              <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                The technician confirms the final amount when the job is
                completed.
              </p>
              <div className="my-5 border-t border-border" />
              <ServiceRequestPanel
                serviceId={service._id}
                serviceTitle={service.title}
                technicianEmail={service.technicianEmail}
              />
              <p className="mt-4 flex items-center justify-center gap-2 text-xs text-muted-foreground">
                <ShieldCheck aria-hidden="true" className="size-4 text-primary" />
                You only pay after the repair is complete
              </p>
            </CardContent>
          </Card>

          <Link
            href="/services"
            className={cn(
              buttonVariants({ variant: "outline" }),
              "w-full bg-white"
            )}
          >
            Browse other services
          </Link>
        </aside>
      </div>
    </article>
  );
}
