import type { ReactNode } from "react";
import { RoleGuard } from "@/components/auth/role-guard";

export const instant = false;

export default function TechnicianDashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  return <RoleGuard allowedRole="technician">{children}</RoleGuard>;
}
