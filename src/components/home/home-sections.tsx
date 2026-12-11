import Link from "next/link";
import {
  AirVent,
  ArrowRight,
  BadgeCheck,
  CheckCircle2,
  ClipboardList,
  CreditCard,
  Laptop,
  Refrigerator,
  Search,
  ShieldCheck,
  Smartphone,
  Tv,
  WashingMachine,
  Wrench,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { SERVICE_CATEGORIES, type ServiceCategory } from "@/lib/routes";

const HOW_IT_WORKS_STEPS = [
  {
    step: "01",
    title: "Find a Service",
    description:
      "Search by device, compare starting prices, and choose home visit or shop drop-off.",
    icon: Search,
  },
  {
    step: "02",
    title: "Send a Request",
    description:
      "Share your address, preferred date, and problem description in seconds.",
    icon: ClipboardList,
  },
  {
    step: "03",
    title: "Technician Fixes It",
    description:
      "Track every stage from Accepted to In Progress until your repair is completed.",
    icon: Wrench,
  },
  {
    step: "04",
    title: "Pay After Completion",
    description:
      "Pay securely via Stripe Checkout only after your technician finishes the job.",
    icon: CreditCard,
  },
];

const CATEGORY_ICONS: Record<ServiceCategory, LucideIcon> = {
  Smartphone: Smartphone,
  "Laptop & PC": Laptop,
  AC: AirVent,
  Refrigerator: Refrigerator,
  TV: Tv,
  "Washing Machine": WashingMachine,
  Electrical: Zap,
};

const TRUST_POINTS = [
  {
    title: "Admin-approved technicians",
    description:
      "Every service listing is reviewed before going live so you book with confidence.",
    icon: BadgeCheck,
  },
  {
    title: "Zero upfront payment risk",
    description:
      "The Pay Now button only unlocks once your job reaches Completed status.",
    icon: ShieldCheck,
  },
  {
    title: "Clear status & receipts",
    description:
      "Every request has an enforced status pipeline and saved Stripe transaction record.",
    icon: CheckCircle2,
  },
];

const TESTIMONIALS = [
  {
    quote:
      "Booked an AC servicing visit in Dhanmondi and tracked the technician from acceptance to completion. Paying after the cooling check gave me total peace of mind.",
    author: "Farhana Rahman",
    location: "Dhaka",
  },
  {
    quote:
      "My laptop fan repair was completed the same afternoon with clear pricing upfront and an instant Stripe receipt.",
    author: "Tanvir Chowdhury",
    location: "Chattogram",
  },
  {
    quote:
      "As a technician, FixMate keeps all my service listings and customer requests organized in one dashboard without back-and-forth phone chaos.",
    author: "Rahim Ahmed",
    location: "Verified Technician",
  },
];

export function HowItWorksSection() {
  return (
    <section
      aria-labelledby="home-how-it-works"
      className="border-y border-border bg-white py-16"
    >
      <div className="fixmate-container space-y-9">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-semibold uppercase tracking-[0.14em] text-primary">
            How FixMate Works
          </p>
          <h2 id="home-how-it-works" className="fixmate-section-heading mt-2">
            Four clear steps to a working device
          </h2>
          <p className="fixmate-section-subtitle">
            Every booking follows a transparent workflow designed to protect
            both customers and technicians.
          </p>
        </div>

        <ol className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {HOW_IT_WORKS_STEPS.map((item) => {
            const Icon = item.icon;
            return (
              <li key={item.step}>
                <Card className="h-full">
                  <CardContent className="flex h-full flex-col p-5">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs font-bold text-primary">
                        STEP {item.step}
                      </span>
                      <span className="flex size-10 items-center justify-center rounded-[10px] bg-primary/10 text-primary">
                        <Icon aria-hidden="true" className="size-5" />
                      </span>
                    </div>
                    <h3 className="mt-5 font-heading text-lg font-semibold text-foreground">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                      {item.description}
                    </p>
                  </CardContent>
                </Card>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}

export function CategoriesAndWhyUsSection() {
  return (
    <>
      <section
        aria-labelledby="popular-categories-heading"
        className="fixmate-container space-y-8"
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.14em] text-primary">
              Popular Categories
            </p>
            <h2
              id="popular-categories-heading"
              className="fixmate-section-heading mt-2"
            >
              Browse repairs by appliance or device
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-muted-foreground">
            Jump straight into filtered listings for the exact device you need
            repaired.
          </p>
        </div>

        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {SERVICE_CATEGORIES.map((category) => {
            const Icon = CATEGORY_ICONS[category];
            return (
              <li key={category}>
                <Link
                  href={`/services?category=${encodeURIComponent(category)}`}
                  className="group flex h-full items-center gap-3.5 rounded-[12px] border border-border bg-card p-4 shadow-xs transition-all hover:border-primary/40 hover:bg-primary/5"
                >
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-[10px] bg-primary/10 text-primary">
                    <Icon aria-hidden="true" className="size-5" />
                  </span>
                  <span className="min-w-0 flex-1 font-heading text-sm font-semibold text-foreground">
                    {category}
                  </span>
                  <ArrowRight
                    aria-hidden="true"
                    className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary"
                  />
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      <section
        aria-labelledby="why-choose-us-heading"
        className="border-t border-border bg-white py-16"
      >
        <div className="fixmate-container space-y-12">
          <div className="grid gap-8 lg:grid-cols-[0.85fr_1.15fr] lg:items-end">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.14em] text-primary">
                Why Choose Us
              </p>
              <h2
                id="why-choose-us-heading"
                className="fixmate-section-heading mt-2"
              >
                Built for trust, clarity, and accountability
              </h2>
            </div>
            <p className="text-base leading-relaxed text-muted-foreground">
              FixMate removes the guesswork from booking local technicians—every
              service is moderated, every job status is tracked, and every payment
              is secured through Stripe after completion.
            </p>
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            {TRUST_POINTS.map((point) => {
              const Icon = point.icon;
              return (
                <Card key={point.title} className="h-full">
                  <CardContent className="flex h-full flex-col p-6">
                    <span className="flex size-11 items-center justify-center rounded-[12px] bg-amber-100 text-amber-800">
                      <Icon aria-hidden="true" className="size-5" />
                    </span>
                    <h3 className="mt-5 font-heading text-lg font-semibold text-foreground">
                      {point.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                      {point.description}
                    </p>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            {TESTIMONIALS.map((item) => (
              <Card key={item.author} className="h-full bg-surface">
                <CardContent className="flex h-full flex-col justify-between gap-4 p-6">
                  <p className="text-sm leading-relaxed text-foreground">
                    &ldquo;{item.quote}&rdquo;
                  </p>
                  <div className="border-t border-border pt-3">
                    <p className="text-sm font-semibold text-foreground">
                      {item.author}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {item.location}
                    </p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="flex flex-col gap-5 rounded-[16px] bg-slate-900 px-6 py-8 text-white sm:flex-row sm:items-center sm:justify-between sm:px-10 sm:py-10">
            <div className="max-w-2xl">
              <h2 className="font-heading text-2xl font-bold text-white sm:text-3xl">
                Need a technician or ready to offer your skills?
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-200 sm:text-base">
                Browse approved repair services or sign up as a technician to
                start receiving customer bookings.
              </p>
            </div>
            <div className="flex shrink-0 flex-wrap gap-3">
              <Link
                href="/services"
                className={buttonVariants({ variant: "accent", size: "lg" })}
              >
                Explore Services
                <ArrowRight aria-hidden="true" className="size-4" />
              </Link>
              <Link
                href="/sign-up"
                className={buttonVariants({
                  variant: "outline",
                  size: "lg",
                  className:
                    "border-white/35 bg-transparent text-white hover:bg-white/10 hover:text-white",
                })}
              >
                Join FixMate
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
