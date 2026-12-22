import Link from "next/link";
import { ArrowRight, ArrowUpRight, MapPin } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { SERVICE_CATEGORIES } from "@/lib/routes";
import { cn } from "@/lib/utils";

const STEPS = [
  {
    step: "01",
    title: "Find the right service",
    description:
      "Search by device, compare starting prices in USD, and choose home visit or shop drop-off.",
  },
  {
    step: "02",
    title: "Send a repair request",
    description:
      "Share your phone number, address, preferred date, and a short note about what broke.",
  },
  {
    step: "03",
    title: "Follow job progress",
    description:
      "Your technician moves the booking through requested, accepted, in progress, and completed.",
  },
  {
    step: "04",
    title: "Pay after completion",
    description:
      "Stripe Checkout unlocks once the repair is marked completed with its final amount.",
  },
];

const RULES = [
  {
    title: "Admin-reviewed listings",
    detail:
      "Every new service starts as pending until an admin approves it. Edits return to pending for another check.",
  },
  {
    title: "Clear starting prices",
    detail:
      "Each listing displays its starting price upfront so you can compare technicians before sending a request.",
  },
  {
    title: "No upfront charge",
    detail:
      "Customers cannot pay before a job reaches completed status, and completed bookings are billed once through Stripe.",
  },
];

export default function AboutPage() {
  return (
    <div className="pb-16">
      <section className="border-b border-border bg-primary text-primary-foreground">
        <div className="fixmate-container grid gap-10 py-14 sm:py-16 lg:grid-cols-12 lg:items-end">
          <div className="space-y-5 lg:col-span-8">
            <h1 className="font-heading text-4xl font-bold leading-[1.08] tracking-[-0.03em] text-primary-foreground sm:text-5xl">
              Local repair booking without the guesswork.
            </h1>
            <p className="max-w-2xl text-base leading-relaxed text-primary-foreground/85 sm:text-lg">
              FixMate connects households and small offices in Bangladesh with
              technicians for phones, laptops, ACs, fridges, TVs, washing
              machines, and home electrical repairs.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                href="/services"
                className={buttonVariants({ variant: "accent", size: "lg" })}
              >
                Browse services
                <ArrowRight aria-hidden="true" className="size-4" />
              </Link>
              <Link
                href="/sign-up"
                className={cn(
                  buttonVariants({ variant: "outline", size: "lg" }),
                  "border-primary-foreground/35 bg-transparent text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground"
                )}
              >
                List your services
              </Link>
            </div>
          </div>

          <div className="border-t border-primary-foreground/25 pt-5 text-sm lg:col-span-4 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
            <p className="flex items-center gap-2 font-medium text-primary-foreground">
              <MapPin aria-hidden="true" className="size-4" />
              Dhaka &amp; Chattogram
            </p>
            <p className="mt-2 leading-relaxed text-primary-foreground/80">
              Home visits for heavy appliances and electrical work, or shop
              drop-off for phones and laptops.
            </p>
          </div>
        </div>
      </section>

      <section
        className="fixmate-container py-14 sm:py-16"
        aria-labelledby="how-it-works"
      >
        <div className="max-w-2xl">
          <h2 id="how-it-works" className="fixmate-section-heading">
            From request to receipt
          </h2>
          <p className="fixmate-section-subtitle">
            Every booking uses the same four stages enforced by the server.
          </p>
        </div>

        <ol className="mt-8 grid divide-y divide-border border-y border-border sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x">
          {STEPS.map((item, idx) => (
            <li
              key={item.step}
              className={cn(
                "py-6 sm:px-6",
                idx % 2 === 0 && "sm:pl-0",
                idx === 0 && "lg:pl-0",
                idx === 3 && "lg:pr-0",
                idx >= 2 && "sm:border-t sm:border-border lg:border-t-0"
              )}
            >
              <span className="font-mono text-2xl font-medium text-primary">
                {item.step}
              </span>
              <h3 className="mt-3 font-heading text-lg font-semibold text-foreground">
                {item.title}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                {item.description}
              </p>
            </li>
          ))}
        </ol>
      </section>

      <section
        className="border-y border-border bg-surface py-14 sm:py-16"
        aria-labelledby="why-fixmate"
      >
        <div className="fixmate-container grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <h2 id="why-fixmate" className="fixmate-section-heading">
              How FixMate protects both sides
            </h2>
          </div>
          <dl className="divide-y divide-border border-t border-border lg:col-span-8 lg:border-t-0">
            {RULES.map((rule, idx) => (
              <div
                key={rule.title}
                className={cn(
                  "grid gap-1.5 py-5 sm:grid-cols-[200px_1fr] sm:gap-6",
                  idx === 0 && "lg:pt-0"
                )}
              >
                <dt className="font-heading text-base font-semibold text-foreground">
                  {rule.title}
                </dt>
                <dd className="text-sm leading-relaxed text-muted-foreground">
                  {rule.detail}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section
        className="fixmate-container py-14 sm:py-16"
        aria-labelledby="repair-categories"
      >
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <h2 id="repair-categories" className="fixmate-section-heading">
            Categories we cover
          </h2>
          <Link
            href="/services"
            className="inline-flex items-center gap-1 text-sm font-semibold text-primary hover:text-primary-hover"
          >
            Browse all
            <ArrowRight aria-hidden="true" className="size-4" />
          </Link>
        </div>

        <ul className="mt-6 grid grid-cols-1 divide-y divide-border border-y border-border sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4">
          {SERVICE_CATEGORIES.map((category) => (
            <li key={category} className="border-border sm:border-b sm:even:border-l lg:border-b lg:border-r lg:even:border-l-0">
              <Link
                href={`/services?category=${encodeURIComponent(category)}`}
                className="group flex items-center justify-between px-1 py-4 text-sm font-semibold text-foreground transition-colors hover:text-primary sm:px-4"
              >
                <span>{category}</span>
                <ArrowUpRight
                  aria-hidden="true"
                  className="size-4 text-muted-foreground transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-primary"
                />
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="fixmate-container">
        <div className="flex flex-col gap-5 rounded-[6px] border border-border bg-ink px-6 py-8 text-background sm:flex-row sm:items-center sm:justify-between sm:px-9 sm:py-10">
          <div className="max-w-xl">
            <h2 className="font-heading text-2xl font-bold text-background sm:text-3xl">
              Ready to book a repair?
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-background/75">
              Compare live listings or create a technician account to start
              taking local jobs.
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-3">
            <Link
              href="/services"
              className={buttonVariants({ variant: "accent", size: "lg" })}
            >
              Browse services
              <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
            <Link
              href="/sign-up"
              className={cn(
                buttonVariants({ variant: "outline", size: "lg" }),
                "border-background/35 bg-transparent text-background hover:bg-background/10 hover:text-background"
              )}
            >
              Join FixMate
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
