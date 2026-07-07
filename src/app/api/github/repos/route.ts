import { NextResponse } from "next/server";
import { verifyAuthCookie } from "@/lib/auth/cookies";
import { listRepos } from "@/lib/github/client";
import { getGitHubTokenFromRequest } from "@/lib/github/token";

export const runtime = "nodejs";

export async function GET(request: Request) {
  const authenticated = await verifyAuthCookie(request);
  if (!authenticated) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const token = getGitHubTokenFromRequest(request);
  if (!token) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const repos = await listRepos(token);
    return NextResponse.json({ repos });
  } catch {
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
