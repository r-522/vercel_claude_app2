import { NextResponse } from "next/server";
import { verifyAuthCookie } from "@/lib/auth/cookies";
import { buildGitHubTokenCookieOptions } from "@/lib/github/token";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const authenticated = await verifyAuthCookie(request);
  if (!authenticated) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const response = NextResponse.json({ ok: true });
  const cookieOptions = buildGitHubTokenCookieOptions();
  response.cookies.set(cookieOptions.name, "", { ...cookieOptions, maxAge: 0 });
  return response;
}
