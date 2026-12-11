import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Clock3, MapPin, Store, Wrench } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export interface Service {
  _id: string;
  title: string;
  category: string;
  description: string;
  image: string;
  basePrice: number;
  estimatedDuration: string;
  serviceMode: string;
  serviceArea: string;
  technicianName: string;
  technicianEmail: string;
  technician?: {
    name: string;
    image: string | null;
    area: string;
    bio: string;
  };
}

const currencyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 2,
});

export function ServiceCard({ service }: { service: Service }) {
  const isShopDropOff = service.serviceMode === "Shop Drop-off";

  return (
    <Card className="flex h-full flex-col overflow-hidden transition-shadow hover:shadow-md">
      <Link
        href={`/services/${service._id}`}
        aria-label={`View ${service.title} details`}
        className="relative block aspect-[4/3] overflow-hidden bg-muted"
      >
        {service.image ? (
          <Image
            src={service.image}
            alt={service.title}
            fill
            sizes="(min-width: 1280px) 25vw, (min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
            className="object-cover transition-transform duration-300 hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-muted-foreground">
            <Wrench aria-hidden="true" className="size-10" />
          </div>
        )}
      </Link>

      <CardContent className="flex flex-1 flex-col gap-3 pt-5">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex max-w-full items-center rounded-full bg-primary/10 px-2.5 py-1 text-xs font-semibold text-primary">
            {service.category}
          </span>
          <span className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-muted-foreground">
            {isShopDropOff ? (
              <Store aria-hidden="true" className="size-3.5" />
            ) : (
              <Wrench aria-hidden="true" className="size-3.5" />
            )}
            {service.serviceMode}
          </span>
        </div>

        <div className="min-h-16">
          <h2 className="line-clamp-2 font-heading text-lg font-semibold leading-snug">
            {service.title}
          </h2>
          <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
            {service.description}
          </p>
        </div>

        <div className="mt-auto space-y-2 pt-1 text-xs text-muted-foreground">
          <p className="flex items-center gap-1.5">
            <MapPin aria-hidden="true" className="size-3.5 shrink-0" />
            <span className="truncate">{service.serviceArea}</span>
          </p>
          <p className="flex items-center gap-1.5">
            <Clock3 aria-hidden="true" className="size-3.5 shrink-0" />
            <span>{service.estimatedDuration}</span>
          </p>
          <p className="truncate">By {service.technicianName}</p>
        </div>
      </CardContent>

      <CardFooter className="mt-4">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
            Starting at
          </p>
          <p className="font-heading text-lg font-bold text-foreground">
            {currencyFormatter.format(service.basePrice)}
          </p>
        </div>
        <Link
          href={`/services/${service._id}`}
          className={cn(buttonVariants({ variant: "default", size: "sm" }))}
        >
          View Details
          <ArrowRight aria-hidden="true" className="size-4" />
        </Link>
      </CardFooter>
    </Card>
  );
}

export function ServiceCardSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="h-full overflow-hidden rounded-[12px] border border-border bg-card"
    >
      <div className="aspect-[4/3] animate-pulse bg-muted" />
      <div className="space-y-4 p-5">
        <div className="h-5 w-28 animate-pulse rounded-full bg-muted" />
        <div className="h-6 w-4/5 animate-pulse rounded-md bg-muted" />
        <div className="h-4 w-full animate-pulse rounded-md bg-muted" />
        <div className="h-4 w-2/3 animate-pulse rounded-md bg-muted" />
        <div className="flex items-center justify-between border-t border-border pt-4">
          <div className="h-8 w-20 animate-pulse rounded-md bg-muted" />
          <div className="h-9 w-28 animate-pulse rounded-[10px] bg-muted" />
        </div>
      </div>
    </div>
  );
}
