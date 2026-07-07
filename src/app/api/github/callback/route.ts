import { NextResponse } from "next/server";
import { GITHUB_OAUTH_STATE_COOKIE_NAME } from "@/lib/constants";
import { exchangeCodeForToken } from "@/lib/github/client";
import { buildGitHubTokenCookieOptions } from "@/lib/github/token";

export const runtime = "nodejs";

export async function GET(request: Request) {
  const requestUrl = new URL(request.url);
  const code = requestUrl.searchParams.get("code");
  const state = requestUrl.searchParams.get("state");

  const cookieHeader = request.headers.get("cookie") ?? "";
  const expectedState = cookieHeader
    .split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${GITHUB_OAUTH_STATE_COOKIE_NAME}=`))
    ?.split("=")[1];

  if (!code || !state || !expectedState || state !== expectedState) {
    return NextResponse.redirect(new URL("/?github_error=1", requestUrl.origin));
  }

  const clientId = process.env.GITHUB_CLIENT_ID;
  const clientSecret = process.env.GITHUB_CLIENT_SECRET;
  if (!clientId || !clientSecret) {
    return NextResponse.redirect(new URL("/?github_error=1", requestUrl.origin));
  }

  try {
    const accessToken = await exchangeCodeForToken(clientId, clientSecret, code);
    const response = NextResponse.redirect(new URL("/", requestUrl.origin));
    const tokenCookieOptions = buildGitHubTokenCookieOptions();
    response.cookies.set(tokenCookieOptions.name, accessToken, tokenCookieOptions);
    response.cookies.set(GITHUB_OAUTH_STATE_COOKIE_NAME, "", { ...tokenCookieOptions, maxAge: 0 });
    return response;
  } catch {
    return NextResponse.redirect(new URL("/?github_error=1", requestUrl.origin));
  }
}
