import { isAdmin } from "@/lib/auth";
import { analyticsReady, summary } from "@/lib/analytics";

export async function GET(request: Request) {
  if (!(await isAdmin())) return Response.json({ error: "Sign in first." }, { status: 401 });
  if (!analyticsReady()) return Response.json({ ready: false });
  const range = Math.min(90, Math.max(1, Number(new URL(request.url).searchParams.get("days")) || 30));
  try {
    return Response.json({ ready: true, range, ...(await summary(range)) });
  } catch (err) {
    return Response.json({ ready: true, error: `Could not read analytics: ${(err as Error).message}` }, { status: 502 });
  }
}
