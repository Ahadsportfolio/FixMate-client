"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Search,
  ShieldCheck,
  Sparkles,
  Wrench,
} from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

export function HomeHero() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");

  function handleSearch(event: FormEvent) {
    event.preventDefault();
    const trimmed = searchQuery.trim();
    router.push(
      trimmed ? `/services?q=${encodeURIComponent(trimmed)}` : "/services"
    );
  }

  return (
    <section className="relative overflow-hidden border-b border-border bg-white">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 -top-24 size-96 rounded-full bg-primary/5 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 left-1/4 size-80 rounded-full bg-accent/10 blur-3xl"
      />

      <div className="fixmate-container relative grid gap-10 py-14 lg:grid-cols-[1.15fr_0.85fr] lg:items-center lg:py-20">
        <div className="space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/8 px-3.5 py-1.5 text-xs font-semibold text-primary">
            <ShieldCheck aria-hidden="true" className="size-4" />
            Verified Technicians • Pay Only After Completion
          </div>

          <h1 className="font-heading text-4xl font-bold leading-[1.12] tracking-tight text-foreground sm:text-5xl">
            Broken Device? Get It Fixed by Verified Technicians
          </h1>

          <p className="max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
            Book trusted repair specialists across Bangladesh for smartphones,
            laptops, ACs, refrigerators, TVs, washing machines, and home
            electrical work—with transparent USD pricing.
          </p>

          <form
            onSubmit={handleSearch}
            className="flex flex-col gap-2.5 rounded-[12px] border border-border bg-surface p-2 sm:flex-row sm:items-center"
          >
            <div className="relative flex-1">
              <Search
                aria-hidden="true"
                className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
              />
              <Input
                type="search"
                aria-label="Search repair services"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search AC servicing, iPhone screen, laptop..."
                className="border-0 bg-white pl-10 shadow-none focus-visible:ring-1"
              />
            </div>
            <Button type="submit" size="lg" className="sm:shrink-0">
              Find Services
              <ArrowRight aria-hidden="true" className="size-4" />
            </Button>
          </form>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Link
              href="/services"
              className={buttonVariants({ variant: "outline", size: "sm" })}
            >
              Browse All Services
            </Link>
            <Link
              href="/about"
              className={buttonVariants({ variant: "ghost", size: "sm" })}
            >
              How FixMate Works
            </Link>
          </div>
        </div>

        <div className="relative">
          <div className="rounded-[16px] border border-border bg-gradient-to-br from-primary/5 via-card to-amber-50/60 p-6 shadow-sm sm:p-8">
            <div className="flex items-center justify-between gap-4 border-b border-border pb-5">
              <div className="flex items-center gap-3">
                <span className="flex size-12 items-center justify-center rounded-[12px] bg-primary text-primary-foreground">
                  <Wrench aria-hidden="true" className="size-6" />
                </span>
                <div>
                  <p className="font-heading text-base font-bold text-foreground">
                    FixMate Repair Protection
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Status-tracked from request to payment
                  </p>
                </div>
              </div>
              <span className="inline-flex items-center gap-1 rounded-full bg-green-100 px-2.5 py-1 text-xs font-semibold text-green-800">
                <Sparkles aria-hidden="true" className="size-3.5" />
                Verified
              </span>
            </div>

            <div className="mt-5 space-y-3">
              {[
                {
                  step: "01",
                  title: "Admin-reviewed listings",
                  detail: "Every service is vetted before appearing publicly.",
                },
                {
                  step: "02",
                  title: "Live repair status pipeline",
                  detail: "Requested → Accepted → In Progress → Completed.",
                },
                {
                  step: "03",
                  title: "Stripe post-repair payment",
                  detail: "Pay safely only once your technician completes the job.",
                },
              ].map((item) => (
                <div
                  key={item.step}
                  className="flex items-start gap-3 rounded-[12px] border border-border/80 bg-white/90 p-3.5"
                >
                  <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary/10 font-mono text-xs font-bold text-primary">
                    {item.step}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-foreground">
                      {item.title}
                    </p>
                    <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
                      {item.detail}
                    </p>
                  </div>
                  <CheckCircle2
                    aria-hidden="true"
                    className="mt-0.5 size-4 shrink-0 text-primary"
                  />
                </div>
              ))}
            </div>

            <div className="mt-5 grid grid-cols-3 gap-2 border-t border-border pt-4 text-center">
              <div>
                <p className="font-heading text-lg font-bold text-foreground">
                  7
                </p>
                <p className="text-[11px] text-muted-foreground">Categories</p>
              </div>
              <div>
                <p className="font-heading text-lg font-bold text-foreground">
                  100%
                </p>
                <p className="text-[11px] text-muted-foreground">
                  Post-Job Pay
                </p>
              </div>
              <div>
                <p className="font-heading text-lg font-bold text-foreground">
                  USD
                </p>
                <p className="text-[11px] text-muted-foreground">
                  Stripe Checkout
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
