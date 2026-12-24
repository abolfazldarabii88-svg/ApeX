import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { adminCookieName, verifyAdminSession } from "@/lib/admin-auth";

export async function GET() {
  const store = await cookies();
  return NextResponse.json({ authenticated: verifyAdminSession(store.get(adminCookieName)?.value) });
}
