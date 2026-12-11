"use client";

import { useEffect, useState, type ChangeEvent } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { ImagePlus, Loader2, Upload } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { apiFetch } from "@/lib/api";
import { useSession } from "@/lib/auth-client";

const SERVICE_CATEGORIES = [
  "Smartphone",
  "Laptop & PC",
  "AC",
  "Refrigerator",
  "TV",
  "Washing Machine",
  "Electrical",
] as const;

const SERVICE_MODES = ["Home Visit", "Shop Drop-off"] as const;
const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const ACCEPTED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];

const addServiceSchema = z.object({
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

type AddServiceValues = z.infer<typeof addServiceSchema>;

interface UploadResponse {
  success: boolean;
  data?: { url: string };
  message?: string;
}

async function uploadServiceImage(file: File): Promise<string> {
  const formData = new FormData();
  formData.append("image", file);

  const response = await fetch("/api/upload", {
    method: "POST",
    body: formData,
    credentials: "include",
  });
  const payload = (await response.json().catch(() => null)) as
    | UploadResponse
    | null;

  if (!response.ok || !payload?.success || !payload.data?.url) {
    throw new Error(payload?.message || "Could not upload the service image.");
  }

  return payload.data.url;
}

export function AddServiceForm() {
  const { data: session, isPending } = useSession();
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<AddServiceValues>({
    resolver: zodResolver(addServiceSchema),
    mode: "onBlur",
    defaultValues: {
      title: "",
      category: "Smartphone",
      description: "",
      basePrice: 0,
      estimatedDuration: "",
      serviceMode: "Home Visit",
      serviceArea: "",
    },
  });

  useEffect(
    () => () => {
      if (previewUrl?.startsWith("blob:")) {
        URL.revokeObjectURL(previewUrl);
      }
    },
    [previewUrl]
  );

  function handleImageChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0] ?? null;
    setFormError(null);

    if (!file) {
      setSelectedImage(null);
      setPreviewUrl(null);
      return;
    }
    if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) {
      event.target.value = "";
      setSelectedImage(null);
      setPreviewUrl(null);
      setFormError("Choose a JPG, PNG, or WebP image.");
      return;
    }
    if (file.size > MAX_IMAGE_SIZE) {
      event.target.value = "";
      setSelectedImage(null);
      setPreviewUrl(null);
      setFormError("Service images must be 5 MB or smaller.");
      return;
    }

    setSelectedImage(file);
    setPreviewUrl(URL.createObjectURL(file));
  }

  async function onSubmit(values: AddServiceValues) {
    if (!session?.user) {
      setFormError("Your session has expired. Sign in again to continue.");
      return;
    }
    if (!selectedImage) {
      setFormError("Choose a service image to continue.");
      return;
    }

    setFormError(null);
    setUploading(true);
    try {
      const image = await uploadServiceImage(selectedImage);
      await apiFetch("/api/services", {
        method: "POST",
        body: { ...values, image },
      });

      toast.success("Service submitted successfully. It is awaiting admin approval.");
      reset();
      setSelectedImage(null);
      setPreviewUrl(null);
      const fileInput = document.getElementById(
        "service-image"
      ) as HTMLInputElement | null;
      if (fileInput) fileInput.value = "";
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Could not add the service. Please try again.";
      setFormError(message);
      toast.error(message);
    } finally {
      setUploading(false);
    }
  }

  if (isPending) {
    return (
      <Card>
        <CardContent className="grid gap-5 p-6 sm:grid-cols-2 sm:p-8">
          {Array.from({ length: 8 }, (_, index) => (
            <div
              key={index}
              className="h-16 animate-pulse rounded-md bg-muted"
            />
          ))}
        </CardContent>
      </Card>
    );
  }

  if (!session?.user) {
    return (
      <Card>
        <CardContent className="p-6 text-sm text-destructive sm:p-8">
          Your technician session could not be loaded. Sign in again to continue.
        </CardContent>
      </Card>
    );
  }

  const busy = isSubmitting || uploading;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Service details</CardTitle>
        <CardDescription>
          New services remain pending until an admin approves them.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form className="space-y-6" onSubmit={handleSubmit(onSubmit)} noValidate>
          {formError && (
            <div
              role="alert"
              className="rounded-[10px] border border-destructive/20 bg-destructive/5 px-4 py-3 text-sm text-destructive"
            >
              {formError}
            </div>
          )}

          <div className="grid gap-5 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="technician-name">Technician name</Label>
              <Input
                id="technician-name"
                value={session.user.name ?? ""}
                readOnly
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="technician-email">Technician email</Label>
              <Input
                id="technician-email"
                value={session.user.email ?? ""}
                readOnly
              />
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="title">Title</Label>
              <Input
                id="title"
                placeholder="e.g. iPhone Screen Replacement"
                aria-invalid={Boolean(errors.title)}
                {...register("title")}
              />
              {errors.title && (
                <p className="text-xs text-destructive">{errors.title.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="category">Category</Label>
              <select
                id="category"
                className="flex h-10 w-full rounded-[10px] border border-input bg-white px-3 text-sm text-foreground outline-none focus:border-primary focus:ring-3 focus:ring-ring/20"
                aria-invalid={Boolean(errors.category)}
                {...register("category")}
              >
                {SERVICE_CATEGORIES.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
              {errors.category && (
                <p className="text-xs text-destructive">
                  {errors.category.message}
                </p>
              )}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <textarea
              id="description"
              rows={5}
              placeholder="Describe the repair, what is included, and any important conditions."
              className="w-full resize-y rounded-[10px] border border-input bg-white px-3.5 py-2.5 text-sm text-foreground outline-none placeholder:text-muted-foreground/75 focus:border-primary focus:ring-3 focus:ring-ring/20"
              aria-invalid={Boolean(errors.description)}
              {...register("description")}
            />
            {errors.description && (
              <p className="text-xs text-destructive">
                {errors.description.message}
              </p>
            )}
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            <div className="space-y-2">
              <Label htmlFor="basePrice">Base price (USD)</Label>
              <Input
                id="basePrice"
                type="number"
                min="0"
                step="0.01"
                placeholder="25"
                aria-invalid={Boolean(errors.basePrice)}
                {...register("basePrice", { valueAsNumber: true })}
              />
              {errors.basePrice && (
                <p className="text-xs text-destructive">
                  {errors.basePrice.message}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="estimatedDuration">Estimated duration</Label>
              <Input
                id="estimatedDuration"
                placeholder="2-3 hours"
                aria-invalid={Boolean(errors.estimatedDuration)}
                {...register("estimatedDuration")}
              />
              {errors.estimatedDuration && (
                <p className="text-xs text-destructive">
                  {errors.estimatedDuration.message}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="serviceMode">Service mode</Label>
              <select
                id="serviceMode"
                className="flex h-10 w-full rounded-[10px] border border-input bg-white px-3 text-sm text-foreground outline-none focus:border-primary focus:ring-3 focus:ring-ring/20"
                aria-invalid={Boolean(errors.serviceMode)}
                {...register("serviceMode")}
              >
                {SERVICE_MODES.map((mode) => (
                  <option key={mode} value={mode}>
                    {mode}
                  </option>
                ))}
              </select>
              {errors.serviceMode && (
                <p className="text-xs text-destructive">
                  {errors.serviceMode.message}
                </p>
              )}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="serviceArea">Service area</Label>
            <Input
              id="serviceArea"
              placeholder="e.g. Chattogram, Panchlaish"
              aria-invalid={Boolean(errors.serviceArea)}
              {...register("serviceArea")}
            />
            {errors.serviceArea && (
              <p className="text-xs text-destructive">
                {errors.serviceArea.message}
              </p>
            )}
          </div>

          <div className="space-y-3">
            <Label htmlFor="service-image">Service image</Label>
            {previewUrl ? (
              <div className="overflow-hidden rounded-[12px] border border-border bg-surface">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={previewUrl}
                  alt="Selected service preview"
                  className="aspect-[16/7] w-full object-cover"
                />
              </div>
            ) : (
              <label
                htmlFor="service-image"
                className="flex min-h-36 cursor-pointer flex-col items-center justify-center rounded-[12px] border border-dashed border-border bg-surface px-4 text-center transition-colors hover:border-primary/50"
              >
                <span className="flex size-10 items-center justify-center rounded-full bg-primary/10 text-primary">
                  <ImagePlus aria-hidden="true" className="size-5" />
                </span>
                <span className="mt-2 text-sm font-semibold text-foreground">
                  Choose a JPG, PNG, or WebP
                </span>
                <span className="mt-1 text-xs text-muted-foreground">
                  Maximum 5 MB
                </span>
              </label>
            )}
            <Input
              id="service-image"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleImageChange}
              className={previewUrl ? "file:mr-3" : "sr-only"}
            />
          </div>

          <div className="flex justify-end border-t border-border pt-5">
            <Button type="submit" disabled={busy} size="lg">
              {busy ? (
                <Loader2 aria-hidden="true" className="size-4 animate-spin" />
              ) : (
                <Upload aria-hidden="true" className="size-4" />
              )}
              {uploading
                ? "Uploading..."
                : isSubmitting
                  ? "Saving..."
                  : "Submit for approval"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
