import { Suspense, type ReactNode } from "react";
import { RoleGuard } from "@/components/auth/role-guard";
import { Footer } from "@/components/layout/footer";
import { Navbar } from "@/components/layout/navbar";
import { Logo } from "@/components/shared/logo";

export const instant = false;

export default function PaymentLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Suspense
        fallback={
          <header className="sticky top-0 z-40 h-16 border-b border-border bg-white/95">
            <div className="fixmate-container flex h-full items-center justify-between">
              <Logo />
              <div aria-hidden="true" className="h-9 w-28 animate-pulse rounded-[10px] bg-muted" />
            </div>
          </header>
        }
      >
        <Navbar />
      </Suspense>
      <main className="flex-1">
        <RoleGuard allowedRole="customer">{children}</RoleGuard>
      </main>
      <Footer />
    </div>
  );
}
