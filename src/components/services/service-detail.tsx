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
    <article className="fixmate-container space-y-7 py-8 sm:py-12">
      <Link
        href="/services"
        className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
      >
        <ArrowLeft aria-hidden="true" className="size-4" />
        Back to services
      </Link>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1.4fr)_minmax(320px,0.75fr)] lg:items-start">
        <div className="space-y-7">
          <div className="relative aspect-[4/3] overflow-hidden rounded-[6px] border border-border bg-muted sm:aspect-[16/10]">
            {service.image ? (
              <Image
                src={service.image}
                alt={service.title}
                fill
                preload
                sizes="(min-width: 1024px) 65vw, 100vw"
                className="object-cover"
              />
            ) : (
              <div className="flex h-full items-center justify-center text-muted-foreground">
                <Wrench aria-hidden="true" className="size-12" />
              </div>
            )}
          </div>

          <section aria-labelledby="service-description" className="space-y-5">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="rounded-[4px] bg-ink px-2.5 py-0.5 font-mono font-medium text-background">
                {service.category}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-[4px] border border-border bg-surface px-2.5 py-0.5 font-medium text-foreground">
                {isShopDropOff ? (
                  <Store aria-hidden="true" className="size-3.5 text-primary" />
                ) : (
                  <Wrench aria-hidden="true" className="size-3.5 text-primary" />
                )}
                {service.serviceMode}
              </span>
            </div>

            <h1 className="font-heading text-3xl font-bold tracking-[-0.03em] text-foreground sm:text-4xl">
              {service.title}
            </h1>

            <dl className="grid divide-y divide-border border-y border-border sm:grid-cols-2 sm:divide-x sm:divide-y-0">
              <div className="py-3.5 sm:pr-5">
                <dt className="text-xs text-muted-foreground">Service area</dt>
                <dd className="mt-1 flex items-center gap-1.5 text-sm font-semibold text-foreground">
                  <MapPin aria-hidden="true" className="size-4 text-primary" />
                  {service.serviceArea}
                </dd>
              </div>
              <div className="py-3.5 sm:pl-5">
                <dt className="text-xs text-muted-foreground">
                  Estimated duration
                </dt>
                <dd className="mt-1 flex items-center gap-1.5 text-sm font-semibold text-foreground">
                  <Clock3 aria-hidden="true" className="size-4 text-primary" />
                  {service.estimatedDuration}
                </dd>
              </div>
            </dl>

            <p className="whitespace-pre-line text-sm leading-relaxed text-foreground/90 sm:text-base">
              {service.description}
            </p>
          </section>

          <section className="rounded-[6px] border border-border bg-surface p-5 sm:p-6">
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
                <div className="flex size-14 shrink-0 items-center justify-center rounded-full border border-border bg-card text-primary">
                  <Wrench aria-hidden="true" className="size-5" />
                </div>
              )}
              <div className="min-w-0">
                <p className="font-mono text-xs text-muted-foreground">
                  Listed by
                </p>
                <h2 className="mt-0.5 font-heading text-lg font-semibold text-foreground">
                  {technician.name}
                </h2>
                {technician.area && (
                  <p className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
                    <MapPin aria-hidden="true" className="size-3.5" />
                    {technician.area}
                  </p>
                )}
                {technician.bio && (
                  <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">
                    {technician.bio}
                  </p>
                )}
              </div>
            </div>
          </section>
        </div>

        <aside className="space-y-3 lg:sticky lg:top-24">
          <Card>
            <CardContent className="p-5 sm:p-6">
              <p className="text-xs text-muted-foreground">Starting price</p>
              <p className="mt-1 font-heading text-3xl font-bold tabular-nums text-foreground">
                {currencyFormatter.format(service.basePrice)}
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                The technician confirms the final amount when marking the job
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
                Pay only after the repair is completed
              </p>
            </CardContent>
          </Card>

          <Link
            href="/services"
            className={cn(buttonVariants({ variant: "outline" }), "w-full")}
          >
            Browse other services
          </Link>
        </aside>
      </div>
    </article>
  );
}
