import { Suspense } from "react";
import {
  FeaturedServicesSection,
  FeaturedServicesSkeleton,
} from "@/components/home/featured-services";
import { HomeHero } from "@/components/home/home-hero";
import {
  CategoriesAndWhyUsSection,
  HowItWorksSection,
} from "@/components/home/home-sections";

export const instant = false;

export default function HomePage() {
  return (
    <div className="space-y-16 sm:space-y-20">
      <HomeHero />
      <Suspense
        fallback={
          <section className="fixmate-container space-y-8">
            <div className="h-10 w-64 animate-pulse rounded-md bg-muted" />
            <FeaturedServicesSkeleton />
          </section>
        }
      >
        <FeaturedServicesSection />
      </Suspense>
      <HowItWorksSection />
      <CategoriesAndWhyUsSection />
    </div>
  );
}
