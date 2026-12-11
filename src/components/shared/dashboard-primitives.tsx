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
    <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        {eyebrow && (
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
            {eyebrow}
          </p>
        )}
        <h1 className="mt-2 font-heading text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          {title}
        </h1>
        {description && (
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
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
  accentClass = "bg-primary/10 text-primary",
}: {
  label: string;
  value: string | number;
  detail?: string;
  icon: LucideIcon;
  accentClass?: string;
}) {
  return (
    <Card>
      <CardContent className="flex items-start justify-between gap-4 p-5 sm:p-6">
        <div className="min-w-0">
          <p className="text-sm font-medium text-muted-foreground">{label}</p>
          <p className="mt-2 font-heading text-3xl font-bold tracking-tight text-foreground">
            {value}
          </p>
          {detail && (
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
              {detail}
            </p>
          )}
        </div>
        <span
          className={cn(
            "flex size-11 shrink-0 items-center justify-center rounded-[10px]",
            accentClass
          )}
        >
          <Icon aria-hidden="true" className="size-5" />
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
    <Card>
      <CardContent className="flex flex-col items-center px-6 py-12 text-center sm:py-14">
        <span className="flex size-14 items-center justify-center rounded-full bg-primary/10 text-primary">
          <Icon aria-hidden="true" className="size-6" />
        </span>
        <h2 className="mt-4 font-heading text-lg font-semibold text-foreground">
          {title}
        </h2>
        <p className="mt-1.5 max-w-md text-sm leading-relaxed text-muted-foreground">
          {description}
        </p>
        {actionLabel && actionHref && (
          <Link href={actionHref} className={cn(buttonVariants(), "mt-5")}>
            {actionLabel}
          </Link>
        )}
        {actionLabel && !actionHref && onAction && (
          <button
            type="button"
            onClick={onAction}
            className={cn(buttonVariants(), "mt-5")}
          >
            {actionLabel}
          </button>
        )}
      </CardContent>
    </Card>
  );
}
