import { NextResponse } from "next/server";
import { getServerSession } from "@/lib/auth";

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const ACCEPTED_IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

interface ImgBBResponse {
  success?: boolean;
  data?: { url?: string };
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
      { success: false, message: "Profile photo uploads are not configured." },
      { status: 503 }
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
  if (!ACCEPTED_IMAGE_TYPES.has(image.type)) {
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

  const uploadData = new FormData();
  const fileName =
    image.name.replace(/[^a-zA-Z0-9._-]/g, "_").slice(0, 100) || "profile-image";
  uploadData.append("image", image, fileName);

  let response: Response;
  try {
    const uploadUrl = new URL("https://api.imgbb.com/1/upload");
    uploadUrl.searchParams.set("key", apiKey);
    response = await fetch(uploadUrl, { method: "POST", body: uploadData });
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

  return NextResponse.json(
    { success: true, data: { url: payload.data.url } },
    { headers: { "Cache-Control": "no-store" } }
  );
}
