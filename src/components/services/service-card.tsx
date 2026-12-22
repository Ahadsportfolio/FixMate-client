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
    <Card className="group flex h-full flex-col overflow-hidden transition-colors hover:border-primary/50">
      <Link
        href={`/services/${service._id}`}
        aria-label={`View ${service.title} details`}
        className="relative block aspect-[4/3] overflow-hidden border-b border-border bg-muted"
      >
        {service.image ? (
          <Image
            src={service.image}
            alt={service.title}
            fill
            sizes="(min-width: 1280px) 25vw, (min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
            className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-muted-foreground">
            <Wrench aria-hidden="true" className="size-8" />
          </div>
        )}
        <span className="absolute left-2.5 top-2.5 inline-flex items-center rounded-[4px] bg-ink/80 px-2 py-0.5 font-mono text-[11px] font-medium text-background">
          {service.category}
        </span>
      </Link>

      <CardContent className="flex flex-1 flex-col gap-3 p-4">
        <div className="flex items-start justify-between gap-3">
          <p className="flex min-w-0 items-center gap-1.5 text-xs font-medium text-foreground">
            <MapPin aria-hidden="true" className="size-3.5 shrink-0 text-primary" />
            <span className="truncate">{service.serviceArea}</span>
          </p>
          <span className="inline-flex shrink-0 items-center gap-1 text-[11px] font-medium text-muted-foreground">
            {isShopDropOff ? (
              <Store aria-hidden="true" className="size-3" />
            ) : (
              <Wrench aria-hidden="true" className="size-3" />
            )}
            {service.serviceMode}
          </span>
        </div>

        <div className="min-h-14">
          <h2 className="line-clamp-2 font-heading text-base font-semibold leading-snug text-foreground">
            <Link
              href={`/services/${service._id}`}
              className="transition-colors hover:text-primary"
            >
              {service.title}
            </Link>
          </h2>
          <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
            {service.description}
          </p>
        </div>

        <div className="mt-auto flex items-center justify-between gap-2 pt-1 text-xs text-muted-foreground">
          <span className="truncate">{service.technicianName}</span>
          <span className="inline-flex shrink-0 items-center gap-1">
            <Clock3 aria-hidden="true" className="size-3" />
            {service.estimatedDuration}
          </span>
        </div>
      </CardContent>

      <CardFooter className="bg-surface/40 px-4 py-3">
        <div>
          <p className="text-[11px] text-muted-foreground">From</p>
          <p className="font-heading text-lg font-bold leading-tight tabular-nums text-foreground">
            {currencyFormatter.format(service.basePrice)}
          </p>
        </div>
        <Link
          href={`/services/${service._id}`}
          className={cn(buttonVariants({ variant: "default", size: "sm" }))}
        >
          View Details
          <ArrowRight aria-hidden="true" className="size-3.5" />
        </Link>
      </CardFooter>
    </Card>
  );
}

export function ServiceCardSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="h-full overflow-hidden rounded-[6px] border border-border bg-card"
    >
      <div className="aspect-[4/3] animate-pulse bg-muted" />
      <div className="space-y-3 p-4">
        <div className="h-4 w-32 animate-pulse rounded-[4px] bg-muted" />
        <div className="h-5 w-4/5 animate-pulse rounded-[4px] bg-muted" />
        <div className="h-3.5 w-full animate-pulse rounded-[4px] bg-muted" />
        <div className="h-3.5 w-2/3 animate-pulse rounded-[4px] bg-muted" />
        <div className="flex items-center justify-between border-t border-border pt-3">
          <div className="h-7 w-16 animate-pulse rounded-[4px] bg-muted" />
          <div className="h-8 w-24 animate-pulse rounded-[5px] bg-muted" />
        </div>
      </div>
    </div>
  );
}
