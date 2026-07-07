import { GITHUB_TOKEN_COOKIE_NAME } from "@/lib/constants";
import { GITHUB_TOKEN_COOKIE_MAX_AGE_SECONDS } from "@/lib/github/constants";

export function buildGitHubTokenCookieOptions() {
  return {
    name: GITHUB_TOKEN_COOKIE_NAME,
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: GITHUB_TOKEN_COOKIE_MAX_AGE_SECONDS,
  };
}

export function getGitHubTokenFromRequest(request: Request): string | null {
  const cookieHeader = request.headers.get("cookie");
  if (!cookieHeader) {
    return null;
  }
  const parts = cookieHeader.split(";");
  for (const part of parts) {
    const [rawKey, ...rawValue] = part.trim().split("=");
    if (rawKey === GITHUB_TOKEN_COOKIE_NAME) {
      return decodeURIComponent(rawValue.join("="));
    }
  }
  return null;
}
