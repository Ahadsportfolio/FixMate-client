"use client";

import { useState } from "react";
import Link from "next/link";
import { Loader2, LockKeyhole, Wrench } from "lucide-react";
import { toast } from "sonner";
import { Button, buttonVariants } from "@/components/ui/button";
import { ServiceRequestForm } from "@/components/services/service-request-form";
import { useSession } from "@/lib/auth-client";
import { cn } from "@/lib/utils";

export function ServiceRequestPanel({
  serviceId,
  serviceTitle,
  technicianEmail,
}: {
  serviceId: string;
  serviceTitle: string;
  technicianEmail: string;
}) {
  const { data: session, isPending } = useSession();
  const [formOpen, setFormOpen] = useState(false);
  const user = session?.user;

  if (isPending) {
    return (
      <Button type="button" className="w-full" disabled>
        <Loader2 className="size-4 animate-spin" />
        Checking account...
      </Button>
    );
  }

  if (!user) {
    return (
      <Link
        href={`/sign-in?callbackUrl=${encodeURIComponent(`/services/${serviceId}`)}`}
        className={cn(
          buttonVariants({ size: "lg" }),
          "w-full whitespace-normal text-center"
        )}
      >
        <LockKeyhole aria-hidden="true" className="size-4" />
        Sign in to request
      </Link>
    );
  }

  if (user.role !== "customer") {
    return (
      <div className="space-y-3">
        <Button type="button" className="w-full" disabled>
          <Wrench aria-hidden="true" className="size-4" />
          Request repair
        </Button>
        <p role="status" className="text-center text-xs text-muted-foreground">
          Only customers can request a repair.
        </p>
      </div>
    );
  }

  if (user.email.toLowerCase() === technicianEmail.toLowerCase()) {
    return (
      <p
        role="status"
        className="rounded-[10px] bg-muted p-3 text-center text-sm text-muted-foreground"
      >
        You cannot request your own service.
      </p>
    );
  }

  if (!formOpen) {
    return (
      <Button
        type="button"
        className="w-full"
        onClick={() => setFormOpen(true)}
      >
        Request repair
      </Button>
    );
  }

  return (
    <ServiceRequestForm
      serviceId={serviceId}
      serviceTitle={serviceTitle}
      customerName={user.name}
      customerEmail={user.email}
      customerPhone={user.phone || ""}
      onCancel={() => setFormOpen(false)}
      onError={(message) => toast.error(message)}
      onSuccess={(message) => toast.success(message)}
    />
  );
}
