import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";

function getRedirectUri(request: Request) {
  return process.env.GITHUB_REDIRECT_URI || `${new URL(request.url).origin}/api/github/callback`;
}

export async function GET(request: Request) {
  const clientId = process.env.GITHUB_CLIENT_ID;
  if (!clientId) {
    return Response.json({ error: "GitHub OAuth is not configured." }, { status: 503 });
  }

  const state = randomUUID();
  const authorizationUrl = new URL("https://github.com/login/oauth/authorize");
  authorizationUrl.searchParams.set("client_id", clientId);
  authorizationUrl.searchParams.set("redirect_uri", getRedirectUri(request));
  authorizationUrl.searchParams.set("scope", "read:user repo");
  authorizationUrl.searchParams.set("state", state);

  const response = NextResponse.redirect(authorizationUrl);
  response.cookies.set("github_oauth_state", state, {
    httpOnly: true,
    maxAge: 600,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
  });
  return response;
}
