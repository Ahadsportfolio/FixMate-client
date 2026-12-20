"use client";

import { useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const QUICK_LINKS = ["AC", "Smartphone", "Laptop & PC", "Electrical"] as const;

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
    <section className="border-b border-border bg-background">
      <div className="fixmate-container grid gap-10 py-10 sm:py-14 lg:grid-cols-12 lg:items-center lg:gap-12 lg:py-16">
        <div className="space-y-6 lg:col-span-7">
          <p className="animate-workshop-rise font-mono text-xs font-medium tracking-wide text-muted-foreground">
            Dhaka &amp; Chattogram · Home visits and shop drop-offs
          </p>

          <h1
            className="animate-workshop-rise font-heading text-4xl font-bold leading-[1.05] tracking-[-0.035em] text-foreground sm:text-5xl lg:text-[64px]"
            style={{ animationDelay: "60ms" }}
          >
            Fix what broke.{" "}
            <span className="font-medium text-primary">Pay after the job.</span>
          </h1>

          <p
            className="animate-workshop-rise max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg"
            style={{ animationDelay: "120ms" }}
          >
            Book local technicians for phones, laptops, ACs, fridges, TVs,
            washing machines, and wiring. Every listing shows its starting price
            in USD, and checkout opens only once the repair is marked complete.
          </p>

          <form
            onSubmit={handleSearch}
            className="animate-workshop-rise flex flex-col gap-2 sm:max-w-xl sm:flex-row sm:items-stretch"
            style={{ animationDelay: "180ms" }}
          >
            <div className="relative flex-1">
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
              />
              <Input
                type="search"
                aria-label="Search repair services"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="AC servicing, phone screen, laptop..."
                className="h-12 bg-card pl-10 text-sm"
              />
            </div>
            <Button type="submit" size="lg" className="h-12 px-6 sm:shrink-0">
              Find a technician
              <ArrowRight aria-hidden="true" className="size-4" />
            </Button>
          </form>

          <div
            className="animate-workshop-rise flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted-foreground"
            style={{ animationDelay: "220ms" }}
          >
            <span className="font-medium text-foreground">Common repairs:</span>
            {QUICK_LINKS.map((cat) => (
              <Link
                key={cat}
                href={`/services?category=${encodeURIComponent(cat)}`}
                className="underline decoration-border underline-offset-4 transition-colors hover:text-primary hover:decoration-primary"
              >
                {cat}
              </Link>
            ))}
          </div>
        </div>

        <div
          className="animate-workshop-rise lg:col-span-5"
          style={{ animationDelay: "120ms" }}
        >
          <figure className="overflow-hidden rounded-[6px] border border-border bg-card">
            <div className="relative aspect-[4/3] w-full overflow-hidden bg-muted lg:aspect-[4/4.6]">
              <Image
                src="https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=1400&q=80"
                alt="Technician inspecting circuit electronics on a repair workbench"
                fill
                preload
                sizes="(min-width: 1024px) 40vw, 100vw"
                className="object-cover"
              />
              <div
                aria-hidden="true"
                className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-ink/80 via-ink/35 to-transparent"
              />
              <figcaption className="absolute inset-x-0 bottom-0 p-4 text-background">
                <p className="text-sm font-semibold leading-snug">
                  Checked listings. Tracked job stages.
                </p>
                <p className="mt-0.5 text-xs text-background/80">
                  Requested → Accepted → In Progress → Completed
                </p>
              </figcaption>
            </div>
          </figure>
        </div>
      </div>
    </section>
  );
}
