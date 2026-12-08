import Link from "next/link";
import { ArrowRight, ShieldCheck, Wrench } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function HomePage() {
  return (
    <section className="fixmate-container py-16 lg:py-24">
      <Card className="mx-auto max-w-2xl border-border/90 p-2 sm:p-4">
        <CardHeader>
          <div className="inline-flex w-fit items-center gap-2 rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
            <ShieldCheck className="size-3.5" />
            Verified Technicians • Pay After Completion
          </div>
          <CardTitle className="mt-3 text-3xl sm:text-4xl">
            Broken Device? Get It Fixed by Verified Technicians
          </CardTitle>
          <CardDescription className="text-base">
            Book trusted specialists for smartphones, laptops, ACs, refrigerators,
            TVs, washing machines, and electrical work.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-3">
          <Link
            href="/services"
            className={buttonVariants({ variant: "default", size: "lg" })}
          >
            Browse Services
            <ArrowRight className="size-4" />
          </Link>
          <Link
            href="/about"
            className={buttonVariants({ variant: "outline", size: "lg" })}
          >
            <Wrench className="size-4" />
            How It Works
          </Link>
        </CardContent>
      </Card>
    </section>
  );
}
