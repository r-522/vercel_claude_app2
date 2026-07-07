import { NextResponse } from "next/server";
import { buildAuthCookieOptions } from "@/lib/auth/cookies";

export const runtime = "nodejs";

export async function POST() {
  const response = NextResponse.json({ ok: true });
  const cookieOptions = buildAuthCookieOptions();
  response.cookies.set(cookieOptions.name, "", { ...cookieOptions, maxAge: 0 });
  return response;
}
