import { timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import type { NextRequest } from "next/server";
import { allowedGithubId, githubReady, startSession } from "@/lib/auth";
import { callbackUrl, redirect, GH_TOKEN, GH_USER, STATE_COOKIE, STATE_PATH } from "@/lib/githubOAuth";

// Step 2 of "Sign in with GitHub": GitHub sends you back here with a code. Swap it for a token,
// read who you are, and start an admin session only for the allowed GitHub account.

const back = (origin: string, code: string) => redirect(`${origin}/admin?gh=${code}`, 303);

/** The session cookie is SameSite=Strict, so it isn't sent on a redirect that started at
 *  github.com. A tiny page that moves on to /admin makes the next request same-site. */
const signedIn = () =>
  new Response('<!doctype html><meta charset="utf-8"><meta name="robots" content="noindex"><meta http-equiv="refresh" content="0;url=/admin"><title>Signing in…</title><p>Signing in… <a href="/admin">Continue</a></p>', {
    headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store", "Referrer-Policy": "no-referrer" },
  });

export async function GET(request: NextRequest) {
  const origin = request.nextUrl.origin;
  const params = request.nextUrl.searchParams;
  const jar = await cookies();
  const expected = jar.get(STATE_COOKIE)?.value ?? "";
  jar.delete({ name: STATE_COOKIE, path: STATE_PATH });

  if (!githubReady()) return back(origin, "off");
  if (params.get("error")) return back(origin, "denied");
  const state = params.get("state") ?? "";
  const code = params.get("code") ?? "";
  const a = Buffer.from(state);
  const b = Buffer.from(expected);
  if (!code || !expected || a.length !== b.length || !timingSafeEqual(a, b)) return back(origin, "expired");

  try {
    const tokenRes = await fetch(GH_TOKEN, {
      method: "POST",
      headers: { Accept: "application/json", "Content-Type": "application/json" },
      body: JSON.stringify({
        client_id: process.env.GITHUB_OAUTH_CLIENT_ID!.trim(),
        client_secret: process.env.GITHUB_OAUTH_CLIENT_SECRET!.trim(),
        code,
        redirect_uri: callbackUrl(origin),
      }),
      cache: "no-store",
    });
    const { access_token } = (await tokenRes.json().catch(() => ({}))) as { access_token?: string };
    if (!access_token) return back(origin, "failed");

    const userRes = await fetch(GH_USER, {
      headers: { Authorization: `Bearer ${access_token}`, Accept: "application/vnd.github+json", "User-Agent": "portfolio-admin" },
      cache: "no-store",
    });
    const user = (await userRes.json().catch(() => ({}))) as { id?: number };
    if (!userRes.ok || typeof user.id !== "number") return back(origin, "failed");
    if (String(user.id) !== allowedGithubId()) return back(origin, "notallowed");
  } catch {
    return back(origin, "failed");
  }

  await startSession("github");
  return signedIn();
}
