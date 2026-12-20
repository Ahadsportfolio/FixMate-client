import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { getApiBaseUrl } from "@/lib/api-url";
import type { ServiceCategory } from "@/lib/routes";
import { cn } from "@/lib/utils";

const HOW_IT_WORKS_STEPS = [
  {
    step: "01",
    title: "Find a service",
    description:
      "Search by device, compare starting prices, and pick home visit or shop drop-off.",
  },
  {
    step: "02",
    title: "Send a request",
    description:
      "Share your phone, address, preferred date, and what is wrong with the device.",
  },
  {
    step: "03",
    title: "Track the repair",
    description:
      "Your technician moves the booking from accepted to in progress to completed.",
  },
  {
    step: "04",
    title: "Pay once finished",
    description:
      "Stripe Checkout unlocks only when the job is completed with a final amount.",
  },
];

interface BentoCategory {
  category: ServiceCategory;
  note: string;
  image: string;
  alt: string;
  spanClass: string;
  aspectClass: string;
}

const BENTO_CATEGORIES: BentoCategory[] = [
  {
    category: "AC",
    note: "Cleaning, gas check, cooling faults",
    image:
      "https://images.unsplash.com/photo-1621905251189-08b45d6a269e?auto=format&fit=crop&w=1000&q=80",
    alt: "Technician servicing an indoor air conditioning unit",
    spanClass: "sm:col-span-2 lg:col-span-2 lg:row-span-2",
    aspectClass: "aspect-[16/10] lg:aspect-auto lg:h-full lg:min-h-[340px]",
  },
  {
    category: "Smartphone",
    note: "Screens, charging ports, batteries",
    image:
      "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=900&q=80",
    alt: "Smartphone display close-up ready for repair",
    spanClass: "lg:col-span-2",
    aspectClass: "aspect-[16/9] lg:aspect-auto lg:min-h-[164px]",
  },
  {
    category: "Laptop & PC",
    note: "Cooling fans, power, hardware checks",
    image:
      "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=900&q=80",
    alt: "Open laptop on a desk awaiting diagnostics",
    spanClass: "",
    aspectClass: "aspect-[4/3] lg:aspect-auto lg:min-h-[164px]",
  },
  {
    category: "Electrical",
    note: "Switches, outlets, home wiring",
    image:
      "https://images.unsplash.com/photo-1621905252507-b35492cc74b4?auto=format&fit=crop&w=900&q=80",
    alt: "Electrician checking wall panel wiring",
    spanClass: "",
    aspectClass: "aspect-[4/3] lg:aspect-auto lg:min-h-[164px]",
  },
  {
    category: "Refrigerator",
    note: "Cooling loss, door seals",
    image:
      "https://images.unsplash.com/photo-1484154218962-a197022b5858?auto=format&fit=crop&w=900&q=80",
    alt: "Home kitchen appliances including refrigerator",
    spanClass: "",
    aspectClass: "aspect-[4/3] lg:min-h-[180px]",
  },
  {
    category: "TV",
    note: "Display setup, picture faults",
    image:
      "https://images.unsplash.com/photo-1593784991095-a205069470b6?auto=format&fit=crop&w=900&q=80",
    alt: "Flat-screen television mounted in a living room",
    spanClass: "",
    aspectClass: "aspect-[4/3] lg:min-h-[180px]",
  },
  {
    category: "Washing Machine",
    note: "Drainage, vibration, wash cycles",
    image:
      "https://images.unsplash.com/photo-1626806787461-102c1bfaaea1?auto=format&fit=crop&w=900&q=80",
    alt: "Front-loading washing machine in a utility area",
    spanClass: "sm:col-span-2 lg:col-span-2",
    aspectClass: "aspect-[16/9] lg:aspect-auto lg:min-h-[180px]",
  },
];

const PLATFORM_RULES = [
  {
    label: "Admin review",
    text: "Technicians submit listings as pending. An admin approves them before customers can book, and any edit sends a listing back to review.",
  },
  {
    label: "Single active request",
    text: "You can keep one open booking per service at a time, and you can cancel directly from My Bookings while it is still requested.",
  },
  {
    label: "Post-repair Stripe payment",
    text: "The server calculates the charge from the technician's final amount and blocks payment until the booking status is completed.",
  },
];

interface PublicStatsResponse {
  success?: boolean;
  data?: {
    approvedServices?: number;
    verifiedTechnicians?: number;
    completedRepairs?: number;
  };
}

export function HowItWorksSection() {
  return (
    <section
      aria-labelledby="home-how-it-works"
      className="bg-primary text-primary-foreground"
    >
      <div className="fixmate-container py-14 sm:py-16">
        <div className="flex flex-col gap-3 border-b border-primary-foreground/20 pb-8 lg:flex-row lg:items-end lg:justify-between">
          <h2
            id="home-how-it-works"
            className="font-heading text-3xl font-bold tracking-[-0.025em] text-primary-foreground sm:text-4xl"
          >
            How a booking moves
          </h2>
          <Link
            href="/about"
            className="inline-flex w-fit items-center gap-1.5 text-sm font-medium text-primary-foreground/90 underline decoration-primary-foreground/40 underline-offset-4 transition-colors hover:text-primary-foreground hover:decoration-primary-foreground"
          >
            Read the full guide
            <ArrowRight aria-hidden="true" className="size-4" />
          </Link>
        </div>

        <ol className="grid divide-y divide-primary-foreground/20 sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x">
          {HOW_IT_WORKS_STEPS.map((item, idx) => (
            <li
              key={item.step}
              className={cn(
                "py-6 sm:px-6 lg:py-8",
                idx % 2 === 0 && "sm:pl-0",
                idx === 0 && "lg:pl-0",
                idx === 3 && "lg:pr-0",
                idx >= 2 && "sm:border-t sm:border-primary-foreground/20 lg:border-t-0"
              )}
            >
              <span className="font-mono text-2xl font-medium tracking-tight text-primary-foreground/55">
                {item.step}
              </span>
              <h3 className="mt-3 font-heading text-lg font-semibold text-primary-foreground">
                {item.title}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-primary-foreground/80">
                {item.description}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export function CategoriesBentoSection() {
  return (
    <section
      aria-labelledby="popular-categories-heading"
      className="fixmate-container space-y-7"
    >
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 id="popular-categories-heading" className="fixmate-section-heading">
            Browse by what needs fixing
          </h2>
          <p className="mt-1.5 text-sm text-muted-foreground sm:text-base">
            Pick a category to jump straight into matching repair listings.
          </p>
        </div>
        <Link
          href="/services"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:text-primary-hover"
        >
          All 7 categories
          <ArrowRight aria-hidden="true" className="size-4" />
        </Link>
      </div>

      <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {BENTO_CATEGORIES.map((tile) => (
          <li key={tile.category} className={tile.spanClass}>
            <Link
              href={`/services?category=${encodeURIComponent(tile.category)}`}
              className={cn(
                "group relative block w-full overflow-hidden rounded-[6px] border border-border bg-muted",
                tile.aspectClass
              )}
            >
              <Image
                src={tile.image}
                alt={tile.alt}
                fill
                sizes={
                  tile.spanClass.includes("col-span-2")
                    ? "(min-width: 1024px) 50vw, 100vw"
                    : "(min-width: 1024px) 25vw, 50vw"
                }
                className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/30 to-transparent"
              />
              <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 p-4 text-background">
                <div>
                  <h3 className="font-heading text-lg font-semibold leading-tight text-background">
                    {tile.category}
                  </h3>
                  <p className="mt-0.5 text-xs text-background/80">
                    {tile.note}
                  </p>
                </div>
                <ArrowUpRight
                  aria-hidden="true"
                  className="size-4 shrink-0 text-background/85 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                />
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

export async function LivePlatformSection() {
  let stats = {
    approvedServices: 0,
    verifiedTechnicians: 0,
    completedRepairs: 0,
  };
  let statsLoaded = false;

  try {
    const response = await fetch(`${getApiBaseUrl()}/api/stats/public`, {
      cache: "no-store",
    });
    if (response.ok) {
      const payload = (await response.json()) as PublicStatsResponse;
      if (payload.data) {
        stats = {
          approvedServices: Number(payload.data.approvedServices) || 0,
          verifiedTechnicians: Number(payload.data.verifiedTechnicians) || 0,
          completedRepairs: Number(payload.data.completedRepairs) || 0,
        };
        statsLoaded = true;
      }
    }
  } catch {
    statsLoaded = false;
  }

  return (
    <section
      aria-labelledby="platform-rules-heading"
      className="border-t border-border bg-surface py-14 sm:py-16"
    >
      <div className="fixmate-container grid gap-12 lg:grid-cols-12 lg:items-start">
        <div className="lg:col-span-5">
          <h2 id="platform-rules-heading" className="fixmate-section-heading">
            Live platform board
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            {statsLoaded
              ? "Current totals pulled directly from the FixMate database."
              : "Live totals will display here when the API responds."}
          </p>

          <dl className="mt-7 divide-y divide-border border-y border-border">
            {[
              {
                label: "Approved services live",
                value: statsLoaded ? String(stats.approvedServices) : "—",
              },
              {
                label: "Registered technicians",
                value: statsLoaded ? String(stats.verifiedTechnicians) : "—",
              },
              {
                label: "Completed repairs",
                value: statsLoaded ? String(stats.completedRepairs) : "—",
              },
            ].map((row) => (
              <div
                key={row.label}
                className="flex items-baseline justify-between gap-4 py-4"
              >
                <dt className="text-sm text-muted-foreground">{row.label}</dt>
                <dd className="font-heading text-3xl font-bold tabular-nums text-foreground">
                  {row.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="lg:col-span-7">
          <h3 className="font-heading text-xl font-semibold text-foreground">
            How bookings stay fair for both sides
          </h3>
          <dl className="mt-5 divide-y divide-border border-t border-border">
            {PLATFORM_RULES.map((rule) => (
              <div
                key={rule.label}
                className="grid gap-1.5 py-5 sm:grid-cols-[180px_1fr] sm:gap-6"
              >
                <dt className="text-sm font-semibold text-foreground">
                  {rule.label}
                </dt>
                <dd className="text-sm leading-relaxed text-muted-foreground">
                  {rule.text}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}

export function FinalCtaBand() {
  return (
    <section className="border-t border-border bg-background">
      <div className="fixmate-container flex flex-col gap-6 py-12 sm:py-16 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-xl">
          <h2 className="font-heading text-3xl font-bold tracking-[-0.025em] text-foreground sm:text-4xl">
            Need a repair today, or run a local shop?
          </h2>
          <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground sm:text-base">
            Book an approved listing in minutes, or sign up as a technician to
            list services and manage incoming requests.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link
            href="/services"
            className={buttonVariants({ variant: "default", size: "lg" })}
          >
            Browse services
            <ArrowRight aria-hidden="true" className="size-4" />
          </Link>
          <Link
            href="/sign-up"
            className={buttonVariants({ variant: "accent", size: "lg" })}
          >
            Join as technician
          </Link>
        </div>
      </div>
    </section>
  );
}
