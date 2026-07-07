import { NextResponse } from "next/server";
import { verifyAuthCookie } from "@/lib/auth/cookies";
import { buildTasksConfigCookieOptions, getTasksConfigFromRequest } from "@/lib/tasks/utils";
import type { TasksConfig } from "@/lib/tasks/types";

export const runtime = "nodejs";

export async function GET(request: Request) {
  const authenticated = await verifyAuthCookie(request);
  if (!authenticated) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const config = getTasksConfigFromRequest(request);
  return NextResponse.json({ config });
}

export async function POST(request: Request) {
  const authenticated = await verifyAuthCookie(request);
  if (!authenticated) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: TasksConfig;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Bad Request" }, { status: 400 });
  }

  if (!body.owner || !body.repo || !body.branch) {
    return NextResponse.json({ error: "Bad Request" }, { status: 400 });
  }

  const response = NextResponse.json({ ok: true });
  const cookieOptions = buildTasksConfigCookieOptions();
  response.cookies.set(cookieOptions.name, JSON.stringify(body), cookieOptions);
  return response;
}
