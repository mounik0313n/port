import "server-only";

// GitHub's OAuth endpoints. GITHUB_OAUTH_TEST_BASE points them at a local mock for testing and is
// ignored on Vercel, so a stray env var can never send a real sign-in anywhere else.
const testBase = !process.env.VERCEL ? process.env.GITHUB_OAUTH_TEST_BASE?.replace(/\/$/, "") : "";
export const GH_AUTHORIZE = `${testBase || "https://github.com"}/login/oauth/authorize`;
export const GH_TOKEN = `${testBase || "https://github.com"}/login/oauth/access_token`;
export const GH_USER = `${testBase || "https://api.github.com"}/user`;

export const STATE_COOKIE = "gh_oauth_state";
export const STATE_PATH = "/api/admin/github";

/** Where GitHub sends you back. Must sit under the OAuth app's callback URL. */
export const callbackUrl = (origin: string) => `${origin}${STATE_PATH}/callback`;

/** A 303 with mutable headers, so cookies set during the request are added to it
 *  (Response.redirect's headers are read-only). */
export const redirect = (url: string, status = 303) => new Response(null, { status, headers: { Location: url, "Cache-Control": "no-store" } });
