import { canRecover, resetPassword, startSession } from "@/lib/auth";

// Forgot password: the recovery key from Vercel (ADMIN_RECOVERY_KEY) sets a new password.
// Wrong keys per IP: 5 in a row locks this endpoint for 30 minutes, 10 for 6 hours.
// (In memory, so it resets when the server restarts; the key is 24+ random characters,
// so guessing it is hopeless anyway, and the slow reply below caps the rate further.)
const fails = new Map<string, { count: number; until: number }>();
const lockFor = (n: number) => (n >= 10 ? 360 : n >= 5 ? 30 : 0) * 60_000;
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

export async function POST(request: Request) {
  if (!canRecover()) {
    return Response.json({ error: "Password reset isn't set up. Add ADMIN_RECOVERY_KEY in Vercel and redeploy." }, { status: 503 });
  }
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const entry = fails.get(ip);
  if (entry && entry.until > Date.now()) {
    const mins = Math.ceil((entry.until - Date.now()) / 60_000);
    return Response.json({ error: `Too many wrong keys. Try again in ${mins} minute${mins === 1 ? "" : "s"}.` }, { status: 429 });
  }

  const { key = "", next = "" } = (await request.json().catch(() => ({}))) as { key?: string; next?: string };
  try {
    const result = await resetPassword(String(key), String(next));
    if (!result.ok) {
      if (result.error.startsWith("That recovery key")) {
        const count = (entry?.count ?? 0) + 1;
        fails.set(ip, { count, until: Date.now() + lockFor(count) });
        await wait(700);
      }
      return Response.json({ error: result.error }, { status: 400 });
    }
    fails.delete(ip);
    await startSession(); // signed in with the new password; every other session is signed out
    return Response.json(result);
  } catch (err) {
    return Response.json({ error: (err as Error).message }, { status: 500 });
  }
}
