import { NextResponse } from "next/server";
import { verifyAuthCookie } from "@/lib/auth/cookies";
import { listContents } from "@/lib/github/client";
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

  const { searchParams } = new URL(request.url);
  const owner = searchParams.get("owner");
  const repo = searchParams.get("repo");
  const path = searchParams.get("path") ?? "";
  const ref = searchParams.get("ref");
  if (!owner || !repo || !ref) {
    return NextResponse.json({ error: "Bad Request" }, { status: 400 });
  }

  try {
    const result = await listContents(token, owner, repo, path, ref);
    return NextResponse.json({ result });
  } catch {
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
