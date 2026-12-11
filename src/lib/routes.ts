export type UserRole = "customer" | "technician" | "admin";

export const SERVICE_CATEGORIES = [
  "Smartphone",
  "Laptop & PC",
  "AC",
  "Refrigerator",
  "TV",
  "Washing Machine",
  "Electrical",
  "Plumbing",
  "Furniture",
  "Cleaning",
] as const;

export type ServiceCategory = (typeof SERVICE_CATEGORIES)[number];

export const ROLE_LABELS: Record<UserRole, string> = {
  customer: "Customer",
  technician: "Technician",
  admin: "Admin",
};

export function normalizeRole(role?: string | null): UserRole {
  if (role === "technician" || role === "admin") {
    return role;
  }
  return "customer";
}

export function getDashboardPathForRole(role?: string | null): string {
  const normalized = normalizeRole(role);
  if (normalized === "admin") return "/dashboard/admin";
  if (normalized === "technician") return "/dashboard/technician";
  return "/dashboard/customer";
}

export function isSafeCallbackUrl(url?: string | null): url is string {
  if (!url) return false;
  return url.startsWith("/") && !url.startsWith("//");
}
