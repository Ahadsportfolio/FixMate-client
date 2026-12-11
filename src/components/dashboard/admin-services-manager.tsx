"use client";

import { useEffect, useState } from "react";
import { Check, Loader2, Wrench, XCircle } from "lucide-react";
import { toast } from "sonner";
import { EmptyState, PageHeader } from "@/components/shared/dashboard-primitives";
import { DataTable, TableSkeleton } from "@/components/shared/data-table";
import { ApprovalBadge } from "@/components/shared/status-badges";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { apiFetch } from "@/lib/api";
import { cn } from "@/lib/utils";

interface AdminService {
  _id: string;
  title: string;
  category: string;
  image: string;
  basePrice: number;
  serviceMode: string;
  serviceArea: string;
  technicianName: string;
  technicianEmail: string;
  approvalStatus: "pending" | "approved" | "rejected";
  isAvailable: boolean;
}

const FILTER_TABS = [
  { value: "all", label: "All (Pending first)" },
  { value: "pending", label: "Pending" },
  { value: "approved", label: "Approved" },
  { value: "rejected", label: "Rejected" },
] as const;

const CURRENCY = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 2,
});

export function AdminServicesManager() {
  const [filter, setFilter] = useState<string>("all");
  const [services, setServices] = useState<AdminService[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retryKey, setRetryKey] = useState(0);
  const [busyId, setBusyId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const query =
      filter !== "all" ? `?approvalStatus=${encodeURIComponent(filter)}` : "";
    apiFetch<AdminService[]>(`/api/admin/services${query}`, {
      cache: "no-store",
    })
      .then((items) => {
        if (!active) return;
        setServices(items);
        setError(null);
        setLoading(false);
      })
      .catch((err: unknown) => {
        if (!active) return;
        setError(
          err instanceof Error ? err.message : "Could not load services."
        );
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [filter, retryKey]);

  function selectFilter(next: string) {
    setLoading(true);
    setError(null);
    setFilter(next);
  }

  function reload() {
    setLoading(true);
    setError(null);
    setRetryKey((k) => k + 1);
  }

  async function moderateService(
    service: AdminService,
    approvalStatus: "approved" | "rejected"
  ) {
    setBusyId(service._id);
    try {
      const updated = await apiFetch<AdminService>(
        `/api/admin/services/${encodeURIComponent(service._id)}/approval`,
        {
          method: "PATCH",
          body: { approvalStatus },
        }
      );
      setServices((prev) =>
        filter === "all"
          ? prev.map((item) => (item._id === updated._id ? updated : item))
          : prev.filter((item) => item._id !== updated._id)
      );
      toast.success(
        approvalStatus === "approved"
          ? `"${service.title}" approved.`
          : `"${service.title}" rejected.`
      );
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not update approval status."
      );
    } finally {
      setBusyId(null);
    }
  }

  function renderActions(service: AdminService) {
    const isBusy = busyId === service._id;
    return (
      <div className="flex flex-wrap gap-2">
        {service.approvalStatus !== "approved" && (
          <Button
            type="button"
            size="sm"
            disabled={isBusy}
            onClick={() => void moderateService(service, "approved")}
          >
            {isBusy ? (
              <Loader2 className="size-3.5 animate-spin" />
            ) : (
              <Check className="size-3.5" />
            )}
            Approve
          </Button>
        )}
        {service.approvalStatus !== "rejected" && (
          <Button
            type="button"
            variant="destructive"
            size="sm"
            disabled={isBusy}
            onClick={() => void moderateService(service, "rejected")}
          >
            {isBusy ? (
              <Loader2 className="size-3.5 animate-spin" />
            ) : (
              <XCircle className="size-3.5" />
            )}
            Reject
          </Button>
        )}
      </div>
    );
  }

  return (
    <main className="fixmate-container space-y-6 py-8 sm:py-10">
      <PageHeader
        eyebrow="Admin moderation"
        title="Manage services"
        description="Approve or reject technician repair listings. Pending services appear first."
      />

      <div
        role="tablist"
        aria-label="Filter services by approval status"
        className="flex flex-wrap gap-2"
      >
        {FILTER_TABS.map((tab) => {
          const active = filter === tab.value;
          return (
            <button
              key={tab.value}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => selectFilter(tab.value)}
              className={cn(
                "cursor-pointer rounded-[10px] border px-3.5 py-2 text-sm font-medium transition-colors",
                active
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-card text-muted-foreground hover:bg-muted hover:text-foreground"
              )}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {loading ? (
        <TableSkeleton />
      ) : error ? (
        <Card>
          <CardContent className="flex flex-col items-start justify-between gap-4 p-6 sm:flex-row sm:items-center">
            <div role="alert">
              <p className="font-semibold text-destructive">
                Could not load services
              </p>
              <p className="mt-1 text-sm text-muted-foreground">{error}</p>
            </div>
            <Button type="button" variant="outline" onClick={reload}>
              Try again
            </Button>
          </CardContent>
        </Card>
      ) : services.length === 0 ? (
        <EmptyState
          icon={Wrench}
          title={
            filter === "all"
              ? "No services listed yet"
              : `No ${filter} services`
          }
          description="Technician service submissions will appear here for review."
          actionLabel={filter !== "all" ? "Show all services" : undefined}
          onAction={filter !== "all" ? () => selectFilter("all") : undefined}
        />
      ) : (
        <DataTable
          data={services}
          getRowKey={(s) => s._id}
          ariaLabel="Platform repair services"
          columns={[
            {
              key: "service",
              header: "Service",
              render: (s) => (
                <div className="flex items-center gap-3">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={s.image}
                    alt={s.title}
                    className="size-12 shrink-0 rounded-[8px] border border-border object-cover"
                  />
                  <div className="min-w-0">
                    <p className="line-clamp-1 font-semibold text-foreground">
                      {s.title}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {s.category} • {s.serviceMode}
                    </p>
                  </div>
                </div>
              ),
            },
            {
              key: "technician",
              header: "Technician",
              render: (s) => (
                <div>
                  <p className="text-sm font-medium text-foreground">
                    {s.technicianName}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {s.technicianEmail}
                  </p>
                </div>
              ),
            },
            {
              key: "price",
              header: "Price",
              render: (s) => (
                <span className="font-heading font-semibold text-foreground">
                  {CURRENCY.format(s.basePrice)}
                </span>
              ),
            },
            {
              key: "status",
              header: "Status",
              render: (s) => <ApprovalBadge status={s.approvalStatus} />,
            },
            {
              key: "actions",
              header: "Moderation",
              render: renderActions,
            },
          ]}
          renderMobileCard={(s) => (
            <div className="space-y-3">
              <div className="flex items-start gap-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={s.image}
                  alt={s.title}
                  className="size-14 shrink-0 rounded-[10px] border border-border object-cover"
                />
                <div className="min-w-0 flex-1">
                  <p className="line-clamp-2 font-semibold text-foreground">
                    {s.title}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {s.category} • {CURRENCY.format(s.basePrice)}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    By {s.technicianName}
                  </p>
                </div>
                <ApprovalBadge status={s.approvalStatus} />
              </div>
              <div className="border-t border-border pt-3">
                {renderActions(s)}
              </div>
            </div>
          )}
        />
      )}
    </main>
  );
}
