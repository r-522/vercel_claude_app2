import { NextResponse } from "next/server";
import { verifyAuthCookie } from "@/lib/auth/cookies";
import { getAuthenticatedUser } from "@/lib/github/client";
import { getGitHubTokenFromRequest } from "@/lib/github/token";

export const runtime = "nodejs";

export async function GET(request: Request) {
  const authenticated = await verifyAuthCookie(request);
  if (!authenticated) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const token = getGitHubTokenFromRequest(request);
  if (!token) {
    return NextResponse.json({ connected: false });
  }

  try {
    const user = await getAuthenticatedUser(token);
    return NextResponse.json({ connected: true, login: user.login });
  } catch {
    return NextResponse.json({ connected: false });
  }
}
