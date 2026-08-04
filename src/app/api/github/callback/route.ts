import { NextResponse } from "next/server";

function getRedirectUri(request: Request) {
  return process.env.GITHUB_REDIRECT_URI || `${new URL(request.url).origin}/api/github/callback`;
}

export async function GET(request: Request) {
  const requestUrl = new URL(request.url);
  const code = requestUrl.searchParams.get("code");
  const state = requestUrl.searchParams.get("state");
  const expectedState = request.headers.get("cookie")?.match(/(?:^|;\s*)github_oauth_state=([^;]+)/)?.[1];
  const clientId = process.env.GITHUB_CLIENT_ID;
  const clientSecret = process.env.GITHUB_CLIENT_SECRET;
  const profileUrl = new URL("/profile", requestUrl.origin);

  if (!code || !state || !expectedState || state !== expectedState || !clientId || !clientSecret) {
    profileUrl.searchParams.set("github", "error");
    return NextResponse.redirect(profileUrl);
  }

  const tokenResponse = await fetch("https://github.com/login/oauth/access_token", {
    method: "POST",
    headers: { Accept: "application/json", "Content-Type": "application/json" },
    body: JSON.stringify({ client_id: clientId, client_secret: clientSecret, code, redirect_uri: getRedirectUri(request) }),
    cache: "no-store",
  });
  const tokenPayload = (await tokenResponse.json()) as { access_token?: string };

  if (!tokenResponse.ok || !tokenPayload.access_token) {
    profileUrl.searchParams.set("github", "error");
    return NextResponse.redirect(profileUrl);
  }

  profileUrl.searchParams.set("github", "connected");
  const response = NextResponse.redirect(profileUrl);
  response.cookies.delete("github_oauth_state");
  response.cookies.set("github_access_token", tokenPayload.access_token, {
    httpOnly: true,
    maxAge: 60 * 60 * 24 * 30,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
  });
  return response;
}
