import type { ReactNode } from "react";
import { Card } from "@/components/ui/card";

export interface DataTableColumn<T> {
  key: string;
  header: string;
  className?: string;
  render: (row: T) => ReactNode;
}

export function DataTable<T>({
  data,
  columns,
  getRowKey,
  renderMobileCard,
  ariaLabel,
}: {
  data: T[];
  columns: DataTableColumn<T>[];
  getRowKey: (row: T) => string;
  renderMobileCard: (row: T) => ReactNode;
  ariaLabel: string;
}) {
  return (
    <>
      <div className="space-y-3 md:hidden">
        {data.map((row) => (
          <Card key={getRowKey(row)} className="p-4">
            {renderMobileCard(row)}
          </Card>
        ))}
      </div>

      <Card className="hidden overflow-hidden md:block">
        <div className="overflow-x-auto">
          <table aria-label={ariaLabel} className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-border bg-surface text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                {columns.map((column) => (
                  <th key={column.key} className={column.className ?? "px-4 py-3.5"}>
                    {column.header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border bg-card">
              {data.map((row) => (
                <tr key={getRowKey(row)} className="transition-colors hover:bg-surface/70">
                  {columns.map((column) => (
                    <td
                      key={column.key}
                      className={column.className ?? "px-4 py-3.5 align-middle"}
                    >
                      {column.render(row)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </>
  );
}

export function TableSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div aria-label="Loading records" className="space-y-3">
      {Array.from({ length: rows }, (_, index) => (
        <div
          key={index}
          className="h-16 animate-pulse rounded-[12px] border border-border bg-card"
        />
      ))}
    </div>
  );
}

export function OverviewSkeleton() {
  return (
    <div aria-label="Loading dashboard overview" className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 3 }, (_, index) => (
          <div key={index} className="h-32 animate-pulse rounded-[12px] bg-muted" />
        ))}
      </div>
      <div className="grid gap-5 lg:grid-cols-2">
        <div className="h-80 animate-pulse rounded-[12px] bg-muted" />
        <div className="h-80 animate-pulse rounded-[12px] bg-muted" />
      </div>
      <div className="h-64 animate-pulse rounded-[12px] bg-muted" />
    </div>
  );
}
