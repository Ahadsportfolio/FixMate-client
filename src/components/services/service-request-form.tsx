"use client";

import { useState } from "react";
import Link from "next/link";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2, Loader2 } from "lucide-react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { apiFetch } from "@/lib/api";
import { cn } from "@/lib/utils";

function getLocalDateValue(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function isValidDateOnly(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }
  const parsed = new Date(`${value}T00:00:00.000Z`);
  return (
    !Number.isNaN(parsed.getTime()) &&
    parsed.toISOString().slice(0, 10) === value
  );
}

const requestSchema = z.object({
  customerPhone: z
    .string()
    .trim()
    .min(7, "Enter a valid phone number")
    .max(30, "Phone number is too long")
    .regex(/^\+?[0-9().\s-]+$/, "Enter a valid phone number"),
  address: z
    .string()
    .trim()
    .min(5, "Address must be at least 5 characters")
    .max(300, "Address is too long"),
  preferredDate: z
    .string()
    .refine(isValidDateOnly, "Choose a valid date")
    .refine(
      (value) => value >= getLocalDateValue(new Date()),
      "Choose today or a future date"
    ),
  problemDescription: z
    .string()
    .trim()
    .min(20, "Describe the problem in at least 20 characters")
    .max(2000, "Problem description is too long"),
});

type RequestValues = z.infer<typeof requestSchema>;

interface BookingResponse {
  _id: string;
}

export function ServiceRequestForm({
  serviceId,
  serviceTitle,
  customerName,
  customerEmail,
  customerPhone,
  onCancel,
  onError,
  onSuccess,
}: {
  serviceId: string;
  serviceTitle: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  onCancel: () => void;
  onError: (message: string) => void;
  onSuccess: (message: string) => void;
}) {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RequestValues>({
    resolver: zodResolver(requestSchema),
    mode: "onBlur",
    defaultValues: {
      customerPhone,
      address: "",
      preferredDate: "",
      problemDescription: "",
    },
  });
  const [submitted, setSubmitted] = useState(false);
  const today = getLocalDateValue(new Date());

  async function submitRequest(values: RequestValues) {
    try {
      await apiFetch<BookingResponse>("/api/bookings", {
        method: "POST",
        body: {
          serviceId,
          customerPhone: values.customerPhone.trim(),
          address: values.address.trim(),
          preferredDate: values.preferredDate,
          problemDescription: values.problemDescription.trim(),
        },
      });
      setSubmitted(true);
      onSuccess(`Your repair request for ${serviceTitle} has been sent.`);
    } catch (error) {
      onError(
        error instanceof Error
          ? error.message
          : "Could not send your request. Please try again."
      );
    }
  }

  if (submitted) {
    return (
      <div
        role="status"
        className="rounded-[12px] border border-primary/20 bg-primary/5 p-5 text-center"
      >
        <CheckCircle2
          aria-hidden="true"
          className="mx-auto size-9 text-primary"
        />
        <h2 className="mt-3 font-heading text-lg font-semibold">
          Request sent
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          The technician can now review your repair request. Track its progress
          from your bookings page.
        </p>
        <Link
          href="/dashboard/customer/bookings"
          className={cn(
            buttonVariants({ variant: "default", size: "sm" }),
            "mt-4"
          )}
        >
          View My Bookings
        </Link>
      </div>
    );
  }

  return (
    <form
      noValidate
      onSubmit={handleSubmit(submitRequest)}
      className="space-y-4"
    >
      <div>
        <h2 className="font-heading text-lg font-semibold">
          Request this repair
        </h2>
        <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
          Your contact details are shared with the technician for this request.
        </p>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="request-name">Name</Label>
        <Input id="request-name" value={customerName} readOnly />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="request-email">Email</Label>
        <Input id="request-email" type="email" value={customerEmail} readOnly />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="request-phone">Phone</Label>
        <Input
          id="request-phone"
          type="tel"
          autoComplete="tel"
          aria-invalid={Boolean(errors.customerPhone)}
          {...register("customerPhone")}
        />
        {errors.customerPhone && (
          <p className="text-xs font-medium text-destructive">
            {errors.customerPhone.message}
          </p>
        )}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="request-address">Address</Label>
        <Input
          id="request-address"
          autoComplete="street-address"
          placeholder="Where should the technician meet you?"
          aria-invalid={Boolean(errors.address)}
          {...register("address")}
        />
        {errors.address && (
          <p className="text-xs font-medium text-destructive">
            {errors.address.message}
          </p>
        )}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="request-date">Preferred date</Label>
        <Input
          id="request-date"
          type="date"
          min={today}
          aria-invalid={Boolean(errors.preferredDate)}
          {...register("preferredDate")}
        />
        {errors.preferredDate && (
          <p className="text-xs font-medium text-destructive">
            {errors.preferredDate.message}
          </p>
        )}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="request-problem">Describe the problem</Label>
        <textarea
          id="request-problem"
          rows={4}
          placeholder="Tell the technician what is wrong (at least 20 characters)"
          aria-invalid={Boolean(errors.problemDescription)}
          className="w-full resize-y rounded-[10px] border border-input bg-white px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/75 focus-visible:border-primary focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/20 aria-invalid:border-destructive"
          {...register("problemDescription")}
        />
        {errors.problemDescription && (
          <p className="text-xs font-medium text-destructive">
            {errors.problemDescription.message}
          </p>
        )}
      </div>

      <div className="flex gap-2 pt-1">
        <Button
          type="button"
          variant="outline"
          className="flex-1"
          onClick={onCancel}
          disabled={isSubmitting}
        >
          Cancel
        </Button>
        <Button type="submit" className="flex-1" disabled={isSubmitting}>
          {isSubmitting ? (
            <>
              <Loader2 aria-hidden="true" className="size-4 animate-spin" />
              Sending...
            </>
          ) : (
            "Send request"
          )}
        </Button>
      </div>
    </form>
  );
}
