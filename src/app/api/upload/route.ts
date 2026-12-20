import { NextResponse } from "next/server";
import { getServerSession } from "@/lib/auth";
import {
  ACCEPTED_IMAGE_TYPES,
  MAX_IMAGE_SIZE,
} from "@/lib/image-upload";

const MAX_MULTIPART_SIZE = MAX_IMAGE_SIZE + 64 * 1024;
const IMGBB_IMAGE_HOSTS = new Set(["i.ibb.co", "i.ibb.co.com"]);

interface ImgBBResponse {
  success?: boolean;
  data?: { url?: string };
}

async function hasValidImageSignature(file: File): Promise<boolean> {
  const bytes = new Uint8Array(await file.slice(0, 12).arrayBuffer());
  if (file.type === "image/jpeg") {
    return bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  }
  if (file.type === "image/png") {
    return (
      bytes[0] === 0x89 &&
      bytes[1] === 0x50 &&
      bytes[2] === 0x4e &&
      bytes[3] === 0x47 &&
      bytes[4] === 0x0d &&
      bytes[5] === 0x0a &&
      bytes[6] === 0x1a &&
      bytes[7] === 0x0a
    );
  }
  return (
    file.type === "image/webp" &&
    String.fromCharCode(...bytes.slice(0, 4)) === "RIFF" &&
    String.fromCharCode(...bytes.slice(8, 12)) === "WEBP"
  );
}

export async function POST(request: Request) {
  const session = await getServerSession();
  if (!session?.user) {
    return NextResponse.json(
      { success: false, message: "Authentication required" },
      { status: 401 }
    );
  }

  const apiKey = process.env.IMGBB_API_KEY?.trim();
  if (!apiKey) {
    return NextResponse.json(
      { success: false, message: "Image uploads are not configured." },
      { status: 503 }
    );
  }

  const contentLength = Number(request.headers.get("content-length"));
  if (Number.isFinite(contentLength) && contentLength > MAX_MULTIPART_SIZE) {
    return NextResponse.json(
      { success: false, message: "Image must be 5 MB or smaller." },
      { status: 413 }
    );
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json(
      { success: false, message: "Upload an image file to continue." },
      { status: 400 }
    );
  }

  const image = formData.get("image");
  if (!(image instanceof File)) {
    return NextResponse.json(
      { success: false, message: "Upload an image file to continue." },
      { status: 400 }
    );
  }
  if (!(ACCEPTED_IMAGE_TYPES as readonly string[]).includes(image.type)) {
    return NextResponse.json(
      { success: false, message: "Choose a JPG, PNG, or WebP image." },
      { status: 415 }
    );
  }
  if (image.size < 1 || image.size > MAX_IMAGE_SIZE) {
    return NextResponse.json(
      { success: false, message: "Image must be larger than 0 bytes and no more than 5 MB." },
      { status: 413 }
    );
  }
  if (!(await hasValidImageSignature(image))) {
    return NextResponse.json(
      { success: false, message: "The selected file is not a valid image." },
      { status: 415 }
    );
  }

  const uploadData = new FormData();
  const fileName =
    image.name.replace(/[^a-zA-Z0-9._-]/g, "_").slice(0, 100) || "profile-image";
  uploadData.append("image", image, fileName);

  let response: Response;
  try {
    const uploadUrl = new URL("https://api.imgbb.com/1/upload");
    uploadUrl.searchParams.set("key", apiKey);
    response = await fetch(uploadUrl, {
      method: "POST",
      body: uploadData,
      signal: AbortSignal.timeout(15_000),
    });
  } catch {
    return NextResponse.json(
      { success: false, message: "Image hosting is temporarily unavailable." },
      { status: 502 }
    );
  }

  const payload = (await response.json().catch(() => null)) as
    | ImgBBResponse
    | null;
  if (!response.ok || !payload?.success || !payload.data?.url) {
    return NextResponse.json(
      { success: false, message: "The image could not be uploaded. Try again." },
      { status: 502 }
    );
  }
  let imageUrl: URL;
  try {
    imageUrl = new URL(payload.data.url);
  } catch {
    return NextResponse.json(
      { success: false, message: "Image hosting returned an invalid image URL." },
      { status: 502 }
    );
  }
  if (
    imageUrl.protocol !== "https:" ||
    !IMGBB_IMAGE_HOSTS.has(imageUrl.hostname)
  ) {
    return NextResponse.json(
      { success: false, message: "Image hosting returned an unsupported image URL." },
      { status: 502 }
    );
  }

  return NextResponse.json(
    { success: true, data: { url: imageUrl.toString() } },
    { headers: { "Cache-Control": "no-store" } }
  );
}
