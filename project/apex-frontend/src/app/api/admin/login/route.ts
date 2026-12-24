import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { adminCookieName, adminSessionSeconds, createAdminSession } from "@/lib/admin-auth";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { username?: string; password?: string };
    const expectedUsername = process.env.ADMIN_USERNAME ?? "apex-curator";
    const expectedPassword = process.env.ADMIN_PASSWORD ?? "U1aX5v%p00uEQ5dqd1jz#k";

    if (body.username !== expectedUsername || body.password !== expectedPassword) {
      return NextResponse.json({ ok: false, message: "Invalid credentials" }, { status: 401 });
    }

    const store = await cookies();
    store.set(adminCookieName, createAdminSession(), {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      path: "/",
      maxAge: adminSessionSeconds,
    });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false, message: "Invalid request" }, { status: 400 });
  }
}
