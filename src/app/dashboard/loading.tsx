import { OverviewSkeleton } from "@/components/shared/data-table";

export default function DashboardLoading() {
  return (
    <div className="fixmate-container space-y-6 py-8 sm:py-10">
      <div className="space-y-2">
        <div className="h-4 w-32 animate-pulse rounded bg-muted" />
        <div className="h-9 w-64 animate-pulse rounded-md bg-muted" />
      </div>
      <OverviewSkeleton />
    </div>
  );
}
