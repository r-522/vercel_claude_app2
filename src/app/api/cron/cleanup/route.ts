import { NextResponse } from "next/server";
import { cleanupExpiredEntries } from "@/lib/auth/rate-limiter";

export const runtime = "nodejs";

function isAuthorizedCronRequest(request: Request): boolean {
  const cronSecret = process.env.CRON_SECRET;
  if (!cronSecret) {
    return false;
  }
  const authHeader = request.headers.get("authorization");
  return authHeader === `Bearer ${cronSecret}`;
}

export async function POST(request: Request) {
  if (!isAuthorizedCronRequest(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const removed = cleanupExpiredEntries();
  return NextResponse.json({ removed });
}
