import { NextResponse } from "next/server";
import { buildAuthCookieOptions, createAuthToken } from "@/lib/auth/cookies";
import { checkRateLimit, getClientIp } from "@/lib/auth/rate-limiter";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const ip = getClientIp(request);

  if (!checkRateLimit(ip)) {
    return NextResponse.json({ error: "Too many attempts" }, { status: 429 });
  }

  let body: { code?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Bad Request" }, { status: 400 });
  }

  const accessCode = process.env.ACCESS_CODE;
  if (!accessCode) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const submittedCode = typeof body.code === "string" ? body.code : "";
  if (submittedCode !== accessCode) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const token = await createAuthToken();
  const response = NextResponse.json({ ok: true });
  const cookieOptions = buildAuthCookieOptions();
  response.cookies.set(cookieOptions.name, token, cookieOptions);
  return response;
}
