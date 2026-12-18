import type { ReactNode } from "react";
import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export function PageHeader({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <header className="flex flex-col gap-4 border-b border-border pb-5 sm:flex-row sm:items-end sm:justify-between">
      <div>
        {eyebrow && (
          <p className="font-mono text-xs font-medium text-primary">
            {eyebrow}
          </p>
        )}
        <h1 className="mt-1 font-heading text-2xl font-bold tracking-[-0.025em] text-foreground sm:text-3xl">
          {title}
        </h1>
        {description && (
          <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-muted-foreground">
            {description}
          </p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </header>
  );
}

export function StatsCard({
  label,
  value,
  detail,
  icon: Icon,
  accentClass = "bg-surface text-primary",
}: {
  label: string;
  value: string | number;
  detail?: string;
  icon: LucideIcon;
  accentClass?: string;
}) {
  return (
    <Card>
      <CardContent className="flex items-start justify-between gap-3 p-4 sm:p-5">
        <div className="min-w-0">
          <p className="text-xs font-medium text-muted-foreground">{label}</p>
          <p className="mt-1.5 font-heading text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            {value}
          </p>
          {detail && (
            <p className="mt-1 text-xs leading-snug text-muted-foreground">
              {detail}
            </p>
          )}
        </div>
        <span
          className={cn(
            "flex size-9 shrink-0 items-center justify-center rounded-[5px] border border-border/70",
            accentClass
          )}
        >
          <Icon aria-hidden="true" className="size-4" />
        </span>
      </CardContent>
    </Card>
  );
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  actionLabel,
  actionHref,
  onAction,
}: {
  icon: LucideIcon;
  title: string;
  description: string;
  actionLabel?: string;
  actionHref?: string;
  onAction?: () => void;
}) {
  return (
    <Card className="border-dashed bg-surface/50">
      <CardContent className="flex flex-col items-start px-6 py-10 text-left sm:flex-row sm:items-center sm:justify-between sm:py-12">
        <div className="flex items-start gap-4">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-[6px] border border-border bg-card text-primary">
            <Icon aria-hidden="true" className="size-5" />
          </span>
          <div>
            <h2 className="font-heading text-base font-semibold text-foreground sm:text-lg">
              {title}
            </h2>
            <p className="mt-1 max-w-lg text-sm leading-relaxed text-muted-foreground">
              {description}
            </p>
          </div>
        </div>
        {actionLabel && actionHref && (
          <Link href={actionHref} className={cn(buttonVariants(), "mt-4 sm:mt-0 sm:shrink-0")}>
            {actionLabel}
          </Link>
        )}
        {actionLabel && !actionHref && onAction && (
          <button
            type="button"
            onClick={onAction}
            className={cn(buttonVariants(), "mt-4 sm:mt-0 sm:shrink-0")}
          >
            {actionLabel}
          </button>
        )}
      </CardContent>
    </Card>
  );
}
