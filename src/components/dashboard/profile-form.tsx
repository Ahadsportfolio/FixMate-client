"use client";

import { useEffect, useState, type ChangeEvent } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { CircleUserRound, Loader2, Upload } from "lucide-react";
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
import { authClient, useSession } from "@/lib/auth-client";
import { normalizeRole, ROLE_LABELS } from "@/lib/routes";

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const ACCEPTED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];

const profileSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Name must be at least 2 characters")
    .max(80, "Name must be 80 characters or fewer"),
  phone: z
    .string()
    .trim()
    .max(30, "Phone number must be 30 characters or fewer")
    .refine(
      (value) => !value || (/^\+?[0-9().\s-]+$/.test(value) && value.length >= 7),
      "Enter a valid phone number"
    ),
  area: z.string().trim().max(120, "Area must be 120 characters or fewer"),
  bio: z.string().trim().max(500, "Bio must be 500 characters or fewer"),
});

type ProfileValues = z.infer<typeof profileSchema>;

interface UpdatedProfile extends ProfileValues {
  image: string | null;
}

interface UploadResponse {
  success: boolean;
  data?: { url: string };
  message?: string;
}

async function uploadProfileImage(file: File): Promise<string> {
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
    throw new Error(payload?.message || "Could not upload the profile photo.");
  }

  return payload.data.url;
}

export function ProfileForm() {
  const { data: session, isPending } = useSession();
  const user = session?.user;
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ProfileValues>({
    resolver: zodResolver(profileSchema),
    mode: "onBlur",
    defaultValues: { name: "", phone: "", area: "", bio: "" },
  });
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [uploadedImageUrl, setUploadedImageUrl] = useState<string | null>(null);
  const [selectedPreview, setSelectedPreview] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    reset({
      name: user.name ?? "",
      phone: user.phone ?? "",
      area: user.area ?? "",
      bio: user.bio ?? "",
    });
  }, [reset, user]);

  useEffect(
    () => () => {
      if (selectedPreview?.startsWith("blob:")) {
        URL.revokeObjectURL(selectedPreview);
      }
    },
    [selectedPreview]
  );

  function handleImageChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0] ?? null;
    setFormError(null);
    setUploadedImageUrl(null);

    if (!file) {
      setSelectedImage(null);
      setSelectedPreview(null);
      return;
    }
    if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) {
      event.target.value = "";
      setSelectedImage(null);
      setSelectedPreview(null);
      setFormError("Choose a JPG, PNG, or WebP image.");
      return;
    }
    if (file.size > MAX_IMAGE_SIZE) {
      event.target.value = "";
      setSelectedImage(null);
      setSelectedPreview(null);
      setFormError("Profile photos must be 5 MB or smaller.");
      return;
    }

    setSelectedImage(file);
    setSelectedPreview(URL.createObjectURL(file));
  }

  async function onSubmit(values: ProfileValues) {
    if (!user) {
      setFormError("Your profile session has expired. Sign in again to continue.");
      return;
    }

    setFormError(null);
    try {
      let image = uploadedImageUrl ?? user.image ?? null;
      if (selectedImage && !uploadedImageUrl) {
        image = await uploadProfileImage(selectedImage);
        setUploadedImageUrl(image);
      }

      const savedProfile = await apiFetch<UpdatedProfile>("/api/users/profile", {
        method: "PATCH",
        body: { ...values, image },
      });

      reset({
        name: savedProfile.name,
        phone: savedProfile.phone,
        area: savedProfile.area,
        bio: savedProfile.bio,
      });
      setSelectedImage(null);
      setSelectedPreview(savedProfile.image);
      setUploadedImageUrl(null);

      const refreshedSession = await authClient.getSession();
      if (refreshedSession.error) {
        toast.error(
          "Profile saved, but your session could not refresh. Reload to see the new details."
        );
        return;
      }
      toast.success("Profile updated successfully.");
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Could not update your profile.";
      setFormError(message);
      toast.error(message);
    }
  }

  if (isPending) {
    return (
      <Card>
        <CardContent className="space-y-6 p-6 sm:p-8">
          <div className="h-20 w-20 animate-pulse rounded-full bg-muted" />
          <div className="grid gap-5 sm:grid-cols-2">
            {Array.from({ length: 4 }, (_, index) => (
              <div key={index} className="h-16 animate-pulse rounded-md bg-muted" />
            ))}
          </div>
          <div className="h-10 w-36 animate-pulse rounded-[10px] bg-muted" />
        </CardContent>
      </Card>
    );
  }

  if (!user) {
    return (
      <Card>
        <CardContent className="p-6 text-sm text-destructive sm:p-8">
          Your profile could not be loaded. Sign in again to continue.
        </CardContent>
      </Card>
    );
  }

  const role = normalizeRole(user.role);
  const imagePreview = selectedPreview ?? user.image ?? null;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Personal information</CardTitle>
        <CardDescription>
          Your email and account role are managed securely and cannot be changed here.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-7">
          <div className="flex flex-col gap-5 border-b border-border pb-7 sm:flex-row sm:items-center">
            {imagePreview ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={imagePreview}
                alt={`${user.name || "Your"} profile`}
                className="size-24 rounded-full border border-border object-cover"
              />
            ) : (
              <div className="flex size-24 items-center justify-center rounded-full bg-primary/10 text-primary">
                <CircleUserRound aria-hidden="true" className="size-12" />
              </div>
            )}
            <div className="min-w-0 flex-1 space-y-2">
              <Label htmlFor="profile-image">Profile photo</Label>
              <Input
                id="profile-image"
                type="file"
                accept={ACCEPTED_IMAGE_TYPES.join(",")}
                onChange={handleImageChange}
                aria-describedby="profile-image-help"
                className="h-auto cursor-pointer py-2 file:mr-3 file:cursor-pointer file:rounded-md file:border-0 file:bg-primary/10 file:px-3 file:py-1.5 file:text-sm file:font-semibold file:text-primary"
              />
              <p id="profile-image-help" className="text-xs text-muted-foreground">
                JPG, PNG, or WebP. Maximum file size: 5 MB.
              </p>
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="profile-name">Full name</Label>
              <Input
                id="profile-name"
                autoComplete="name"
                aria-invalid={Boolean(errors.name)}
                {...register("name")}
              />
              {errors.name && (
                <p className="text-xs font-medium text-destructive">
                  {errors.name.message}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="profile-email">Email address</Label>
              <Input
                id="profile-email"
                type="email"
                value={user.email}
                readOnly
                className="bg-muted/50"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="profile-phone">Phone number</Label>
              <Input
                id="profile-phone"
                type="tel"
                autoComplete="tel"
                aria-invalid={Boolean(errors.phone)}
                {...register("phone")}
              />
              {errors.phone && (
                <p className="text-xs font-medium text-destructive">
                  {errors.phone.message}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="profile-role">Account role</Label>
              <Input
                id="profile-role"
                value={ROLE_LABELS[role]}
                readOnly
                className="bg-muted/50"
              />
            </div>

            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="profile-area">Service area</Label>
              <Input
                id="profile-area"
                autoComplete="address-level2"
                placeholder="e.g. Dhanmondi, Dhaka"
                aria-invalid={Boolean(errors.area)}
                {...register("area")}
              />
              {errors.area && (
                <p className="text-xs font-medium text-destructive">
                  {errors.area.message}
                </p>
              )}
            </div>

            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="profile-bio">About you</Label>
              <textarea
                id="profile-bio"
                rows={4}
                maxLength={500}
                placeholder="Add a short introduction to your profile."
                aria-invalid={Boolean(errors.bio)}
                className="flex w-full rounded-[10px] border border-input bg-background px-3 py-2 text-sm leading-relaxed shadow-xs outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/40 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20"
                {...register("bio")}
              />
              {errors.bio && (
                <p className="text-xs font-medium text-destructive">
                  {errors.bio.message}
                </p>
              )}
            </div>
          </div>

          {formError && (
            <p role="alert" className="rounded-[10px] bg-destructive/10 p-3 text-sm text-destructive">
              {formError}
            </p>
          )}

          <div className="flex justify-end border-t border-border pt-5">
            <Button type="submit" disabled={isSubmitting} className="w-full sm:w-auto">
              {isSubmitting ? (
                <>
                  <Loader2 aria-hidden="true" className="size-4 animate-spin" />
                  Saving profile...
                </>
              ) : (
                <>
                  <Upload aria-hidden="true" className="size-4" />
                  Save changes
                </>
              )}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
