import { changePassword, isAdmin, startSession } from "@/lib/auth";

// Wrong "current password" attempts per IP: 5 in a row locks this endpoint for 15 minutes.
const fails = new Map<string, { count: number; until: number }>();
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

export async function POST(request: Request) {
  if (!(await isAdmin())) return Response.json({ error: "Sign in again first." }, { status: 401 });
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const entry = fails.get(ip);
  if (entry && entry.until > Date.now()) return Response.json({ error: "Too many wrong attempts. Try again in 15 minutes." }, { status: 429 });

  const { current = "", next = "" } = (await request.json().catch(() => ({}))) as { current?: string; next?: string };
  try {
    const result = await changePassword(String(current), String(next));
    if (!result.ok) {
      if (result.error.startsWith("Current")) {
        const count = (entry?.count ?? 0) + 1;
        fails.set(ip, { count, until: count >= 5 ? Date.now() + 15 * 60_000 : 0 });
        await wait(700);
      }
      return Response.json({ error: result.error }, { status: 400 });
    }
    fails.delete(ip);
    await startSession(); // the old session was tied to the old password; keep this one signed in
    return Response.json(result);
  } catch (err) {
    return Response.json({ error: (err as Error).message }, { status: 500 });
  }
}
