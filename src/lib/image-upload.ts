export const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
export const ACCEPTED_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
] as const;

interface UploadResponse {
  success?: boolean;
  data?: { url?: string };
  message?: string;
}

export function getImageFileError(file: File): string | null {
  if (!(ACCEPTED_IMAGE_TYPES as readonly string[]).includes(file.type)) {
    return "Choose a JPG, PNG, or WebP image.";
  }
  if (file.size < 1) {
    return "Choose an image larger than 0 bytes.";
  }
  if (file.size > MAX_IMAGE_SIZE) {
    return "Images must be 5 MB or smaller.";
  }
  return null;
}

export async function uploadImage(file: File): Promise<string> {
  const fileError = getImageFileError(file);
  if (fileError) {
    throw new Error(fileError);
  }

  const formData = new FormData();
  formData.append("image", file);

  let response: Response;
  try {
    response = await fetch("/api/upload", {
      method: "POST",
      body: formData,
      credentials: "include",
    });
  } catch {
    throw new Error("Image upload failed. Check your connection and try again.");
  }

  const payload = (await response.json().catch(() => null)) as
    | UploadResponse
    | null;
  if (!response.ok || !payload?.success || !payload.data?.url) {
    throw new Error(payload?.message || "Could not upload the image. Try again.");
  }
  return payload.data.url;
}
