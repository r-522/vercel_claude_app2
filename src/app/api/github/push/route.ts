import { NextResponse } from "next/server";
import { verifyAuthCookie } from "@/lib/auth/cookies";
import { pushChanges } from "@/lib/github/client";
import { getGitHubTokenFromRequest } from "@/lib/github/token";
import type { PushChangesRequest } from "@/lib/github/types";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const authenticated = await verifyAuthCookie(request);
  if (!authenticated) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const token = getGitHubTokenFromRequest(request);
  if (!token) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: PushChangesRequest;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Bad Request" }, { status: 400 });
  }

  if (!body.owner || !body.repo || !body.baseBranch || !body.newBranch || !Array.isArray(body.changes)) {
    return NextResponse.json({ error: "Bad Request" }, { status: 400 });
  }

  try {
    const result = await pushChanges(token, body);
    return NextResponse.json(result);
  } catch {
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
