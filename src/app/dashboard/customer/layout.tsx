import type { ReactNode } from "react";
import { RoleGuard } from "@/components/auth/role-guard";

export const instant = false;

export default function CustomerDashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  return <RoleGuard allowedRole="customer">{children}</RoleGuard>;
}
