import { OverviewSkeleton } from "@/components/shared/data-table";

export default function TechnicianDashboardLoading() {
  return (
    <div className="fixmate-container space-y-6 py-8 sm:py-10">
      <div className="h-9 w-64 animate-pulse rounded-md bg-muted" />
      <OverviewSkeleton />
    </div>
  );
}
