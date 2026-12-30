import { randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import type { NextRequest } from "next/server";
import { githubReady } from "@/lib/auth";
import { callbackUrl, redirect, GH_AUTHORIZE, STATE_COOKIE, STATE_PATH } from "@/lib/githubOAuth";

// Step 1 of "Sign in with GitHub": send you to GitHub with a one-time state value.
export async function GET(request: NextRequest) {
  const origin = request.nextUrl.origin;
  if (!githubReady()) return redirect(`${origin}/admin?gh=off`, 303);
  const state = randomBytes(24).toString("hex");
  (await cookies()).set(STATE_COOKIE, state, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax", // must survive the trip back from github.com
    path: STATE_PATH,
    maxAge: 600,
  });
  const url = new URL(GH_AUTHORIZE);
  url.searchParams.set("client_id", process.env.GITHUB_OAUTH_CLIENT_ID!.trim());
  url.searchParams.set("redirect_uri", callbackUrl(origin));
  url.searchParams.set("state", state);
  url.searchParams.set("allow_signup", "false");
  // No scope: only your public profile (id and username) is read.
  return redirect(url.toString(), 303);
}
