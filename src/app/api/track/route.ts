import { analyticsReady, record } from "@/lib/analytics";
import { content } from "@/lib/content";
import { isTrackEvent } from "@/lib/trackEvents";
import sitemap from "@/app/sitemap";

// Receives page views and tool events from the site (see components/site/Analytics.tsx).
// Stores counts only; nothing that identifies a visitor.

const BOT = /bot|crawl|spider|slurp|preview|headless|lighthouse|pingdom|monitor|curl|wget|python|axios|node-fetch|go-http/i;
const ownHost = (() => {
  try {
    return new URL(content.meta.url).host;
  } catch {
    return "";
  }
})();

// Only real pages are counted by name (anything else is "(other)"), so junk requests can't flood the stats.
let pages: Set<string> | null = null;
const knownPages = () =>
  (pages ??= new Set(sitemap().map((e) => { try { return new URL(e.url).pathname.replace(/\/+$/, "") || "/"; } catch { return ""; } })));

const cleanPath = (p: unknown) => {
  if (typeof p !== "string" || !p.startsWith("/") || p.length > 200) return undefined;
  const path = p.split(/[?#]/)[0].replace(/\/+$/, "") || "/";
  if (path.startsWith("/admin") || path.startsWith("/api")) return undefined;
  return knownPages().has(path) ? path : "(other)";
};

const refHost = (r: unknown) => {
  if (typeof r !== "string" || !r) return undefined;
  try {
    const h = new URL(r).host.replace(/^www\./, "");
    return h && h !== ownHost && h !== `www.${ownHost}` ? h.slice(0, 80) : undefined;
  } catch {
    return undefined;
  }
};

export async function POST(request: Request) {
  const ua = request.headers.get("user-agent") ?? "";
  if (!analyticsReady() || !ua || BOT.test(ua)) return new Response(null, { status: 204 });
  const body = (await request.json().catch(() => null)) as { p?: unknown; r?: unknown; e?: unknown } | null;
  if (!body) return new Response(null, { status: 204 });
  try {
    if (typeof body.e === "string") {
      if (isTrackEvent(body.e)) await record({ event: body.e });
    } else {
      const path = cleanPath(body.p);
      if (path) {
        const country = (request.headers.get("x-vercel-ip-country") ?? "").toUpperCase().slice(0, 2) || undefined;
        const device = /mobile|android|iphone|ipod/i.test(ua) ? "mobile" : /ipad|tablet/i.test(ua) ? "tablet" : "desktop";
        await record({ path, ref: refHost(body.r), country, device });
      }
    }
  } catch {
    /* analytics must never break the site */
  }
  return new Response(null, { status: 204 });
}
