import type { ReactNode } from "react";
import { AuthGuard } from "@/components/auth/role-guard";

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-background">
      <AuthGuard>{children}</AuthGuard>
    </div>
  );
}
