import { Suspense } from "react";
import type { ReactNode } from "react";
import { Footer } from "@/components/layout/footer";
import { Navbar } from "@/components/layout/navbar";
import { Logo } from "@/components/shared/logo";

function NavbarFallback() {
  return (
    <header className="sticky top-0 z-40 h-16 border-b border-border bg-white/95">
      <div className="fixmate-container flex h-full items-center justify-between">
        <Logo />
        <div aria-hidden="true" className="h-9 w-28 animate-pulse rounded-[10px] bg-muted" />
      </div>
    </header>
  );
}

export default function PublicLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Suspense fallback={<NavbarFallback />}>
        <Navbar />
      </Suspense>
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}
