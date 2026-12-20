"use client";

import { useEffect, useState, type ChangeEvent } from "react";
import Link from "next/link";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Loader2,
  PackagePlus,
  Pencil,
  Store,
  Trash2,
  X,
} from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { ConfirmModal } from "@/components/shared/confirm-modal";
import { EmptyState, PageHeader } from "@/components/shared/dashboard-primitives";
import { DataTable, TableSkeleton } from "@/components/shared/data-table";
import { ApprovalBadge } from "@/components/shared/status-badges";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { apiFetch } from "@/lib/api";
import { getImageFileError, uploadImage } from "@/lib/image-upload";
import { SERVICE_CATEGORIES } from "@/lib/routes";
import { cn } from "@/lib/utils";

const SERVICE_MODES = ["Home Visit", "Shop Drop-off"] as const;

interface TechnicianService {
  _id: string;
  title: string;
  category: (typeof SERVICE_CATEGORIES)[number];
  description: string;
  image: string;
  basePrice: number;
  estimatedDuration: string;
  serviceMode: (typeof SERVICE_MODES)[number];
  serviceArea: string;
  approvalStatus: "pending" | "approved" | "rejected";
  isAvailable: boolean;
  createdAt: string;
}

const editServiceSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, "Title must be at least 3 characters")
    .max(120, "Title must be 120 characters or fewer"),
  category: z.enum(SERVICE_CATEGORIES),
  description: z
    .string()
    .trim()
    .min(20, "Description must be at least 20 characters")
    .max(3000, "Description must be 3000 characters or fewer"),
  basePrice: z
    .number({ error: "Enter a valid base price" })
    .positive("Base price must be greater than 0"),
  estimatedDuration: z
    .string()
    .trim()
    .min(2, "Estimated duration is required")
    .max(60, "Estimated duration must be 60 characters or fewer"),
  serviceMode: z.enum(SERVICE_MODES),
  serviceArea: z
    .string()
    .trim()
    .min(2, "Service area is required")
    .max(120, "Service area must be 120 characters or fewer"),
});

type EditServiceValues = z.infer<typeof editServiceSchema>;

const CURRENCY = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 2,
});

function EditServiceModal({
  service,
  onClose,
  onSaved,
}: {
  service: TechnicianService;
  onClose: () => void;
  onSaved: (updated: TechnicianService) => void;
}) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>(service.image);
  const [formError, setFormError] = useState<string | null>(null);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [uploadedImageUrl, setUploadedImageUrl] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<EditServiceValues>({
    resolver: zodResolver(editServiceSchema),
    mode: "onBlur",
    defaultValues: {
      title: service.title,
      category: service.category,
      description: service.description,
      basePrice: service.basePrice,
      estimatedDuration: service.estimatedDuration,
      serviceMode: service.serviceMode,
      serviceArea: service.serviceArea,
    },
  });

  useEffect(
    () => () => {
      if (previewUrl.startsWith("blob:")) {
        URL.revokeObjectURL(previewUrl);
      }
    },
    [previewUrl]
  );

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0] ?? null;
    setFormError(null);
    setUploadedImageUrl(null);
    if (!file) {
      setSelectedFile(null);
      setPreviewUrl(service.image);
      return;
    }
    const fileError = getImageFileError(file);
    if (fileError) {
      event.target.value = "";
      setSelectedFile(null);
      setPreviewUrl(service.image);
      setFormError(fileError);
      return;
    }
    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  }

  async function onSubmit(values: EditServiceValues) {
    setFormError(null);
    try {
      let image = service.image;
      if (selectedFile) {
        if (uploadedImageUrl) {
          image = uploadedImageUrl;
        } else {
          setUploadingImage(true);
          try {
            image = await uploadImage(selectedFile);
            setUploadedImageUrl(image);
          } finally {
            setUploadingImage(false);
          }
        }
      }
      const updated = await apiFetch<TechnicianService>(
        `/api/services/${encodeURIComponent(service._id)}`,
        {
          method: "PATCH",
          body: { ...values, image },
        }
      );
      toast.success("Service updated and sent back for admin approval.");
      onSaved(updated);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Could not update service.";
      setFormError(message);
      toast.error(message);
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="edit-service-title"
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-ink/50 p-4 backdrop-blur-xs"
      onClick={() => {
        if (!isSubmitting) onClose();
      }}
    >
      <div
        className="my-8 w-full max-w-2xl rounded-[12px] border border-border bg-card p-6 shadow-lg"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-border pb-4">
          <div>
            <h2
              id="edit-service-title"
              className="font-heading text-xl font-semibold"
            >
              Edit service
            </h2>
            <p className="mt-1 text-xs text-muted-foreground">
              Saving changes resets approval status to pending for admin review.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            aria-label="Close edit dialog"
            className="rounded-[8px] p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            <X className="size-4" />
          </button>
        </div>

        <form
          onSubmit={handleSubmit(onSubmit)}
          noValidate
          className="mt-5 space-y-4"
        >
          {formError && (
            <div
              role="alert"
              className="rounded-[10px] border border-destructive/20 bg-destructive/5 px-4 py-2.5 text-sm text-destructive"
            >
              {formError}
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="edit-title">Title</Label>
              <Input id="edit-title" {...register("title")} />
              {errors.title && (
                <p className="text-xs text-destructive">{errors.title.message}</p>
              )}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="edit-category">Category</Label>
              <select
                id="edit-category"
                className="h-10 w-full rounded-[10px] border border-input bg-white px-3 text-sm"
                {...register("category")}
              >
                {SERVICE_CATEGORIES.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {uploadingImage ? (
            <p role="status" className="text-sm text-muted-foreground">
              Uploading replacement image to ImgBB…
            </p>
          ) : uploadedImageUrl && isSubmitting ? (
            <p role="status" className="text-sm text-primary">
              Image uploaded. Saving service changes…
            </p>
          ) : uploadedImageUrl ? (
            <p role="status" className="text-sm text-primary">
              Replacement image uploaded successfully. It will be reused if you retry.
            </p>
          ) : null}

          <div className="space-y-1.5">
            <Label htmlFor="edit-description">Description</Label>
            <textarea
              id="edit-description"
              rows={4}
              className="w-full rounded-[10px] border border-input bg-white px-3 py-2 text-sm"
              {...register("description")}
            />
            {errors.description && (
              <p className="text-xs text-destructive">
                {errors.description.message}
              </p>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="space-y-1.5">
              <Label htmlFor="edit-basePrice">Base price (USD)</Label>
              <Input
                id="edit-basePrice"
                type="number"
                min="0"
                step="0.01"
                {...register("basePrice", { valueAsNumber: true })}
              />
              {errors.basePrice && (
                <p className="text-xs text-destructive">
                  {errors.basePrice.message}
                </p>
              )}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="edit-duration">Duration</Label>
              <Input id="edit-duration" {...register("estimatedDuration")} />
              {errors.estimatedDuration && (
                <p className="text-xs text-destructive">
                  {errors.estimatedDuration.message}
                </p>
              )}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="edit-mode">Service mode</Label>
              <select
                id="edit-mode"
                className="h-10 w-full rounded-[10px] border border-input bg-white px-3 text-sm"
                {...register("serviceMode")}
              >
                {SERVICE_MODES.map((mode) => (
                  <option key={mode} value={mode}>
                    {mode}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="edit-area">Service area</Label>
              <Input id="edit-area" {...register("serviceArea")} />
              {errors.serviceArea && (
                <p className="text-xs text-destructive">
                  {errors.serviceArea.message}
                </p>
              )}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="edit-image">Replace image (optional)</Label>
              <Input
                id="edit-image"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleFileChange}
                disabled={isSubmitting}
              />
            </div>
          </div>

          {previewUrl && (
            <div className="overflow-hidden rounded-[10px] border border-border">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={previewUrl}
                alt="Service preview"
                className="h-36 w-full object-cover"
              />
            </div>
          )}

          <div className="flex justify-end gap-2.5 border-t border-border pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting && <Loader2 className="size-4 animate-spin" />}
              {uploadingImage
                ? "Uploading image..."
                : isSubmitting
                  ? "Saving service..."
                  : "Save changes"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function MyServicesManager() {
  const [services, setServices] = useState<TechnicianService[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retryKey, setRetryKey] = useState(0);
  const [editingService, setEditingService] = useState<TechnicianService | null>(
    null
  );
  const [deletingService, setDeletingService] =
    useState<TechnicianService | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [togglingId, setTogglingId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    apiFetch<TechnicianService[]>("/api/services/mine", { cache: "no-store" })
      .then((items) => {
        if (!active) return;
        setServices(items);
        setError(null);
        setLoading(false);
      })
      .catch((err: unknown) => {
        if (!active) return;
        setError(
          err instanceof Error ? err.message : "Could not load your services."
        );
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [retryKey]);

  function reloadServices() {
    setLoading(true);
    setError(null);
    setRetryKey((k) => k + 1);
  }

  async function toggleAvailability(service: TechnicianService) {
    setTogglingId(service._id);
    try {
      const updated = await apiFetch<TechnicianService>(
        `/api/services/${encodeURIComponent(service._id)}`,
        {
          method: "PATCH",
          body: { isAvailable: !service.isAvailable },
        }
      );
      setServices((prev) =>
        prev.map((item) => (item._id === updated._id ? updated : item))
      );
      toast.success(
        updated.isAvailable
          ? "Service is now available to customers."
          : "Service hidden from public listings."
      );
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : "Could not update availability."
      );
    } finally {
      setTogglingId(null);
    }
  }

  async function confirmDelete() {
    if (!deletingService) return;
    setDeleting(true);
    try {
      await apiFetch(
        `/api/services/${encodeURIComponent(deletingService._id)}`,
        { method: "DELETE" }
      );
      setServices((prev) =>
        prev.filter((item) => item._id !== deletingService._id)
      );
      toast.success("Service deleted successfully.");
      setDeletingService(null);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not delete service."
      );
    } finally {
      setDeleting(false);
    }
  }

  return (
    <main className="fixmate-container space-y-6 py-8 sm:py-10">
      <PageHeader
        eyebrow="Technician workspace"
        title="My services"
        description="Manage your repair listings, control public availability, and submit updates."
        action={
          <Link href="/dashboard/technician/add-service" className={buttonVariants()}>
            <PackagePlus aria-hidden="true" className="size-4" />
            Add service
          </Link>
        }
      />

      {loading ? (
        <TableSkeleton />
      ) : error ? (
        <Card>
          <CardContent className="flex flex-col items-start justify-between gap-4 p-6 sm:flex-row sm:items-center">
            <div role="alert">
              <p className="font-semibold text-destructive">
                Could not load your services
              </p>
              <p className="mt-1 text-sm text-muted-foreground">{error}</p>
            </div>
            <Button type="button" variant="outline" onClick={reloadServices}>
              Try again
            </Button>
          </CardContent>
        </Card>
      ) : services.length === 0 ? (
        <EmptyState
          icon={Store}
          title="No services listed yet"
          description="Create your first repair service listing so customers can find and book your expertise."
          actionLabel="Add your first service"
          actionHref="/dashboard/technician/add-service"
        />
      ) : (
        <DataTable
          data={services}
          getRowKey={(s) => s._id}
          ariaLabel="My repair services"
          columns={[
            {
              key: "service",
              header: "Service",
              render: (service) => (
                <div className="flex items-center gap-3">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={service.image}
                    alt={service.title}
                    className="size-12 shrink-0 rounded-[8px] border border-border object-cover"
                  />
                  <div className="min-w-0">
                    <p className="line-clamp-1 font-semibold text-foreground">
                      {service.title}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {service.serviceMode} • {service.serviceArea}
                    </p>
                  </div>
                </div>
              ),
            },
            {
              key: "category",
              header: "Category",
              render: (service) => (
                <span className="text-sm text-foreground">{service.category}</span>
              ),
            },
            {
              key: "price",
              header: "Starting Price",
              render: (service) => (
                <span className="font-heading font-semibold text-foreground">
                  {CURRENCY.format(service.basePrice)}
                </span>
              ),
            },
            {
              key: "approval",
              header: "Approval",
              render: (service) => <ApprovalBadge status={service.approvalStatus} />,
            },
            {
              key: "availability",
              header: "Availability",
              render: (service) => (
                <button
                  type="button"
                  role="switch"
                  aria-checked={service.isAvailable}
                  aria-label={`Toggle availability for ${service.title}`}
                  disabled={togglingId === service._id}
                  onClick={() => toggleAvailability(service)}
                  className={cn(
                    "inline-flex cursor-pointer items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold transition-colors disabled:opacity-50",
                    service.isAvailable
                      ? "border-primary/30 bg-primary/10 text-primary"
                      : "border-border bg-muted text-muted-foreground"
                  )}
                >
                  <span
                    className={cn(
                      "size-2 rounded-full",
                      service.isAvailable ? "bg-primary" : "bg-muted-foreground"
                    )}
                  />
                  {service.isAvailable ? "Available" : "Hidden"}
                </button>
              ),
            },
            {
              key: "actions",
              header: "Actions",
              render: (service) => (
                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setEditingService(service)}
                  >
                    <Pencil className="size-3.5" />
                    Edit
                  </Button>
                  <Button
                    type="button"
                    variant="destructive"
                    size="sm"
                    onClick={() => setDeletingService(service)}
                  >
                    <Trash2 className="size-3.5" />
                    Delete
                  </Button>
                </div>
              ),
            },
          ]}
          renderMobileCard={(service) => (
            <div className="space-y-3">
              <div className="flex items-start gap-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={service.image}
                  alt={service.title}
                  className="size-16 shrink-0 rounded-[10px] border border-border object-cover"
                />
                <div className="min-w-0 flex-1">
                  <p className="line-clamp-2 font-semibold text-foreground">
                    {service.title}
                  </p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {service.category} • {CURRENCY.format(service.basePrice)}
                  </p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    <ApprovalBadge status={service.approvalStatus} />
                    <button
                      type="button"
                      role="switch"
                      aria-checked={service.isAvailable}
                      disabled={togglingId === service._id}
                      onClick={() => toggleAvailability(service)}
                      className={cn(
                        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold",
                        service.isAvailable
                          ? "border-primary/30 bg-primary/10 text-primary"
                          : "border-border bg-muted text-muted-foreground"
                      )}
                    >
                      {service.isAvailable ? "Available" : "Hidden"}
                    </button>
                  </div>
                </div>
              </div>
              <div className="flex gap-2 border-t border-border pt-3">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="flex-1"
                  onClick={() => setEditingService(service)}
                >
                  <Pencil className="size-3.5" />
                  Edit
                </Button>
                <Button
                  type="button"
                  variant="destructive"
                  size="sm"
                  className="flex-1"
                  onClick={() => setDeletingService(service)}
                >
                  <Trash2 className="size-3.5" />
                  Delete
                </Button>
              </div>
            </div>
          )}
        />
      )}

      {editingService && (
        <EditServiceModal
          service={editingService}
          onClose={() => setEditingService(null)}
          onSaved={(updated) => {
            setServices((prev) =>
              prev.map((item) => (item._id === updated._id ? updated : item))
            );
            setEditingService(null);
          }}
        />
      )}

      <ConfirmModal
        open={Boolean(deletingService)}
        title="Delete this service?"
        description={`"${deletingService?.title ?? ""}" will be permanently removed from FixMate. Existing bookings will keep their saved details.`}
        confirmLabel="Delete service"
        loading={deleting}
        onConfirm={confirmDelete}
        onClose={() => setDeletingService(null)}
      />
    </main>
  );
}
