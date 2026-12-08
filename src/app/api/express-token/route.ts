import { SignJWT } from "jose";
import { NextResponse } from "next/server";
import { getServerSession } from "@/lib/auth";

export async function GET() {
  const session = await getServerSession();
  if (!session?.user) {
    return NextResponse.json(
      { success: false, message: "Unauthorized" },
      { status: 401, headers: { "Cache-Control": "no-store" } }
    );
  }

  const secret = process.env.JWT_SECRET?.trim();
  if (!secret) {
    return NextResponse.json(
      { success: false, message: "Server JWT configuration missing" },
      { status: 500, headers: { "Cache-Control": "no-store" } }
    );
  }

  const key = new TextEncoder().encode(secret);
  const role =
    typeof session.user.role === "string" && session.user.role
      ? session.user.role
      : "customer";

  const token = await new SignJWT({
    email: session.user.email,
    name: session.user.name,
    role,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(session.user.id)
    .setIssuedAt()
    .setExpirationTime("15m")
    .sign(key);

  return NextResponse.json(
    { success: true, token },
    { status: 200, headers: { "Cache-Control": "no-store" } }
  );
}
