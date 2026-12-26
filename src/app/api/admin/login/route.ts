import { credentialsMatch, MIN_PASSWORD, passwordTooWeak, startSession } from "@/lib/auth";

// Failed attempts per IP. Lockout grows: 5 fails → 5 min, 10 → 30 min, 15+ → 2 h.
// (In memory, so it resets when the server restarts; the slow response below still caps guessing.)
const attempts = new Map<string, { count: number; until: number }>();
const lockFor = (n: number) => (n >= 15 ? 120 : n >= 10 ? 30 : n >= 5 ? 5 : 0) * 60_000;
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

export async function POST(request: Request) {
  if (!process.env.ADMIN_PASSWORD) {
    return Response.json({ error: "Admin is not configured: set ADMIN_PASSWORD." }, { status: 503 });
  }
  if (passwordTooWeak()) {
    return Response.json({ error: `ADMIN_PASSWORD is too short. Use at least ${MIN_PASSWORD} characters in Vercel, then redeploy.` }, { status: 503 });
  }
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const entry = attempts.get(ip);
  if (entry && entry.until > Date.now()) {
    const mins = Math.ceil((entry.until - Date.now()) / 60_000);
    return Response.json({ error: `Too many attempts. Try again in ${mins} minute${mins === 1 ? "" : "s"}.` }, { status: 429 });
  }
  const { user = "", password = "" } = (await request.json().catch(() => ({}))) as { user?: string; password?: string };
  if (!password || !credentialsMatch(String(user), String(password))) {
    const count = (entry?.count ?? 0) + 1;
    attempts.set(ip, { count, until: Date.now() + lockFor(count) });
    await wait(700);
    return Response.json({ error: "Wrong username or password." }, { status: 401 });
  }
  attempts.delete(ip);
  await startSession();
  return Response.json({ ok: true });
}
