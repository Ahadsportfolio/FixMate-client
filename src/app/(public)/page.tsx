import { Suspense } from "react";
import {
  FeaturedServicesSection,
  FeaturedServicesSkeleton,
} from "@/components/home/featured-services";
import { HomeHero } from "@/components/home/home-hero";
import {
  CategoriesBentoSection,
  FinalCtaBand,
  HowItWorksSection,
  LivePlatformSection,
} from "@/components/home/home-sections";

export const instant = false;

export default function HomePage() {
  return (
    <div className="space-y-16 sm:space-y-20">
      <HomeHero />
      <Suspense
        fallback={
          <section className="fixmate-container space-y-7">
            <div className="h-9 w-64 animate-pulse rounded-[6px] bg-muted" />
            <FeaturedServicesSkeleton />
          </section>
        }
      >
        <FeaturedServicesSection />
      </Suspense>
      <HowItWorksSection />
      <CategoriesBentoSection />
      <Suspense
        fallback={
          <section className="border-t border-border bg-surface py-14 sm:py-16">
            <div className="fixmate-container h-48 animate-pulse rounded-[6px] bg-muted" />
          </section>
        }
      >
        <LivePlatformSection />
      </Suspense>
      <FinalCtaBand />
    </div>
  );
}
