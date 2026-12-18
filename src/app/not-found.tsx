import Link from "next/link";
import { ArrowLeft, Wrench } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="fixmate-container flex min-h-[75vh] items-center justify-center py-14">
      <div className="w-full max-w-lg rounded-[16px] border border-border bg-card px-6 py-12 text-center shadow-sm sm:px-10">
        <div className="mx-auto flex size-20 items-center justify-center rounded-full border border-primary/20 bg-primary/10 text-primary">
          <Wrench aria-hidden="true" className="size-10 -rotate-12" />
        </div>
        <p className="mt-6 font-mono text-xs font-semibold uppercase tracking-[0.2em] text-primary">
          Error 404
        </p>
        <h1 className="mt-2 font-heading text-3xl font-bold text-foreground sm:text-4xl">
          Looks like this page needs a repair
        </h1>
        <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-muted-foreground sm:text-base">
          The page you are looking for doesn&apos;t exist or has been moved.
          Head back home or browse available repair services.
        </p>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Link href="/" className={buttonVariants({ size: "lg" })}>
            <ArrowLeft aria-hidden="true" className="size-4" />
            Back to Home
          </Link>
          <Link
            href="/services"
            className={buttonVariants({ variant: "outline", size: "lg" })}
          >
            Browse Services
          </Link>
        </div>
      </div>
    </main>
  );
}
