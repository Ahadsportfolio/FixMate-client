import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  CheckCircle2,
  Clock3,
  CreditCard,
  MapPin,
  Search,
  ShieldCheck,
  Wrench,
} from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { SERVICE_CATEGORIES } from "@/lib/routes";
import { cn } from "@/lib/utils";

const STEPS = [
  {
    title: "Find the right service",
    description:
      "Browse repair options by device, service mode, and starting price.",
    icon: Search,
  },
  {
    title: "Send a repair request",
    description:
      "Share the issue, your contact details, and a date that works for you.",
    icon: CheckCircle2,
  },
  {
    title: "Get the repair done",
    description:
      "Your technician accepts the request and keeps you updated as work progresses.",
    icon: Wrench,
  },
  {
    title: "Pay after completion",
    description:
      "Review the completed job and pay securely when the repair is finished.",
    icon: CreditCard,
  },
];

const BENEFITS = [
  {
    title: "Verified technicians",
    description:
      "Find repair services offered by technicians on the FixMate platform.",
    icon: BadgeCheck,
  },
  {
    title: "Clear starting prices",
    description:
      "Compare listed starting prices before you decide which service to request.",
    icon: CheckCircle2,
  },
  {
    title: "Payment after the repair",
    description:
      "Payment is available after the technician marks your job complete.",
    icon: Clock3,
  },
];

export default function AboutPage() {
  return (
    <div className="space-y-16 pb-16 sm:space-y-20 sm:pb-20">
      <section className="fixmate-container pt-8 sm:pt-12">
        <div className="relative overflow-hidden rounded-[20px] bg-primary px-6 py-10 text-primary-foreground shadow-sm sm:px-10 sm:py-14 lg:grid lg:grid-cols-[minmax(0,1.4fr)_minmax(260px,0.8fr)] lg:items-center lg:gap-12 lg:px-14">
          <div className="relative z-10">
            <p className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold uppercase tracking-[0.14em]">
              <ShieldCheck aria-hidden="true" className="size-4" />
              About FixMate
            </p>
            <h1 className="mt-5 max-w-2xl font-heading text-3xl font-bold leading-tight tracking-tight text-white sm:text-4xl lg:text-5xl">
              Repairing your device should feel simple.
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-relaxed text-white/85 sm:text-lg">
              FixMate helps people across Bangladesh find repair services for
              their devices and home appliances, request help, follow job
              progress, and pay only after the work is complete.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/services"
                className={buttonVariants({
                  variant: "accent",
                  size: "lg",
                  className: "text-foreground",
                })}
              >
                Browse services
                <ArrowRight aria-hidden="true" />
              </Link>
              <Link
                href="/sign-up"
                className={buttonVariants({
                  variant: "outline",
                  size: "lg",
                  className:
                    "border-white/40 bg-white/10 text-white hover:bg-white/20 hover:text-white",
                })}
              >
                Become a technician
              </Link>
            </div>
          </div>

          <div className="relative z-10 mt-10 rounded-[16px] border border-white/20 bg-white/10 p-5 backdrop-blur-sm sm:p-6 lg:mt-0">
            <div className="flex size-11 items-center justify-center rounded-[12px] bg-white/15">
              <Wrench aria-hidden="true" className="size-5 text-white" />
            </div>
            <h2 className="mt-5 font-heading text-xl font-semibold text-white">
              Built around a clear repair journey
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-white/80">
              Browse first, agree on the request, track the job, and complete
              payment when the technician finishes the repair.
            </p>
            <div className="mt-5 flex items-center gap-2 border-t border-white/20 pt-4 text-sm font-medium text-white">
              <MapPin aria-hidden="true" className="size-4" />
              Bangladesh-focused service
            </div>
          </div>

          <div
            aria-hidden="true"
            className="absolute -right-20 -top-24 size-72 rounded-full border-[36px] border-white/5"
          />
          <div
            aria-hidden="true"
            className="absolute -bottom-28 right-1/4 size-64 rounded-full bg-white/5"
          />
        </div>
      </section>

      <section className="fixmate-container" aria-labelledby="how-it-works">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-semibold uppercase tracking-[0.14em] text-primary">
            How it works
          </p>
          <h2 id="how-it-works" className="fixmate-section-heading mt-2">
            From finding help to a finished repair
          </h2>
          <p className="fixmate-section-subtitle">
            A straightforward process keeps you informed at every important
            step.
          </p>
        </div>

        <ol className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((step, index) => {
            const Icon = step.icon;
            return (
              <li key={step.title}>
                <Card className="h-full">
                  <CardContent className="h-full p-5">
                    <div className="flex items-center justify-between">
                      <span className="font-heading text-sm font-bold text-primary">
                        STEP {String(index + 1).padStart(2, "0")}
                      </span>
                      <span className="flex size-10 items-center justify-center rounded-[10px] bg-primary/10 text-primary">
                        <Icon aria-hidden="true" className="size-5" />
                      </span>
                    </div>
                    <h3 className="mt-5 font-heading text-lg font-semibold">
                      {step.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                      {step.description}
                    </p>
                  </CardContent>
                </Card>
              </li>
            );
          })}
        </ol>
      </section>

      <section className="bg-white py-14 sm:py-16" aria-labelledby="why-fixmate">
        <div className="fixmate-container">
          <div className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:items-end">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.14em] text-primary">
                Why FixMate
              </p>
              <h2 id="why-fixmate" className="fixmate-section-heading mt-2">
                More clarity at every step
              </h2>
            </div>
            <p className="text-base leading-relaxed text-muted-foreground">
              Finding repair help should not mean guessing what happens next.
              FixMate brings service information, requests, job updates, and
              post-completion payment into one place.
            </p>
          </div>

          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {BENEFITS.map((benefit) => {
              const Icon = benefit.icon;
              return (
                <Card key={benefit.title} className="h-full">
                  <CardContent className="p-6">
                    <span className="flex size-11 items-center justify-center rounded-[12px] bg-amber-100 text-amber-800">
                      <Icon aria-hidden="true" className="size-5" />
                    </span>
                    <h3 className="mt-5 font-heading text-lg font-semibold">
                      {benefit.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                      {benefit.description}
                    </p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      <section className="fixmate-container" aria-labelledby="repair-categories">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.14em] text-primary">
              What can be repaired?
            </p>
            <h2 id="repair-categories" className="fixmate-section-heading mt-2">
              Explore service categories
            </h2>
          </div>
          <p className="max-w-xl text-sm leading-relaxed text-muted-foreground">
            Choose a category to see available repair services and compare
            options.
          </p>
        </div>

        <ul className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {SERVICE_CATEGORIES.map((category) => (
            <li key={category}>
              <Link
                href={`/services?category=${encodeURIComponent(category)}`}
                className="group flex h-full items-center gap-3 rounded-[12px] border border-border bg-card p-4 transition-colors hover:border-primary/40 hover:bg-primary/5"
              >
                <span className="flex size-10 shrink-0 items-center justify-center rounded-[10px] bg-primary/10 text-primary">
                  <Wrench aria-hidden="true" className="size-4" />
                </span>
                <span className="min-w-0 flex-1 text-sm font-semibold text-foreground">
                  {category}
                </span>
                <ArrowRight
                  aria-hidden="true"
                  className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary"
                />
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="fixmate-container">
        <div className="flex flex-col gap-5 rounded-[16px] border border-border bg-slate-900 px-6 py-8 text-white sm:flex-row sm:items-center sm:justify-between sm:px-9 sm:py-10">
          <div className="max-w-2xl">
            <h2 className="font-heading text-2xl font-bold text-white sm:text-3xl">
              Ready to get your repair started?
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-200 sm:text-base">
              Browse available services or join FixMate as a technician and
              offer your expertise.
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-3">
            <Link
              href="/services"
              className={buttonVariants({ variant: "accent", size: "lg" })}
            >
              Browse services
              <ArrowRight aria-hidden="true" />
            </Link>
            <Link
              href="/sign-up"
              className={cn(
                buttonVariants({ variant: "outline", size: "lg" }),
                "border-white/40 bg-transparent text-white hover:bg-white/10 hover:text-white"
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
