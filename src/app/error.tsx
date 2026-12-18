"use client";

import Link from "next/link";
import { AlertTriangle, RotateCcw } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="fixmate-container flex min-h-[70vh] items-center justify-center py-14">
      <div
        role="alert"
        className="w-full max-w-lg rounded-[16px] border border-destructive/20 bg-card px-6 py-10 text-center shadow-sm sm:px-10"
      >
        <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-destructive/10 text-destructive">
          <AlertTriangle aria-hidden="true" className="size-7" />
        </div>
        <h1 className="mt-5 font-heading text-2xl font-bold text-foreground sm:text-3xl">
          Something went wrong
        </h1>
        <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">
          {error.message || "An unexpected error occurred while loading this page."}
        </p>
        <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
          <Button type="button" onClick={reset}>
            <RotateCcw aria-hidden="true" className="size-4" />
            Try Again
          </Button>
          <Link href="/" className={buttonVariants({ variant: "outline" })}>
            Back to Home
          </Link>
        </div>
      </div>
    </main>
  );
}
