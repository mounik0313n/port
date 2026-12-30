import { Redis } from "@upstash/redis";

// Privacy-first page and event counts, stored in Upstash Redis (connect it in Vercel → Storage).
// Only counters are kept: page path, referring site, country (from Vercel's edge header),
// device type and named tool events, per day. No cookies, no IP addresses, no user IDs.
// Without Redis env vars every function is a no-op, so the site works the same.

const DAY_TTL = 60 * 60 * 24 * 400; // keep ~13 months
const KINDS = ["pv", "ref", "ctry", "dev", "ev"] as const;
type Kind = (typeof KINDS)[number];

let client: Redis | null | undefined;
export function analyticsRedis(): Redis | null {
  if (client !== undefined) return client;
  const url = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;
  client = url && token ? new Redis({ url, token, retry: { retries: 1 } }) : null;
  return client;
}
export const analyticsReady = () => analyticsRedis() !== null;

const day = (d = new Date()) => d.toISOString().slice(0, 10);
const key = (k: Kind, d: string) => `a:${k}:${d}`;

export type Hit = { path?: string; ref?: string; country?: string; device?: string; event?: string };

export async function record(hit: Hit) {
  const r = analyticsRedis();
  if (!r) return;
  const d = day();
  const p = r.pipeline();
  const add = (k: Kind, field: string | undefined) => {
    if (!field) return;
    p.hincrby(key(k, d), field, 1);
    p.expire(key(k, d), DAY_TTL);
  };
  if (hit.event) add("ev", hit.event);
  else {
    add("pv", hit.path);
    add("ref", hit.ref);
    add("ctry", hit.country);
    add("dev", hit.device);
  }
  await p.exec();
}

export type Summary = {
  days: { date: string; views: number }[];
  total: number;
  pages: [string, number][];
  referrers: [string, number][];
  countries: [string, number][];
  devices: [string, number][];
  events: [string, number][];
};

const top = (m: Map<string, number>, n = 15): [string, number][] => [...m.entries()].sort((a, b) => b[1] - a[1]).slice(0, n);

export async function summary(range: number): Promise<Summary | null> {
  const r = analyticsRedis();
  if (!r) return null;
  const dates = Array.from({ length: range }, (_, i) => day(new Date(Date.now() - (range - 1 - i) * 86_400_000)));
  const p = r.pipeline();
  for (const d of dates) for (const k of KINDS) p.hgetall(key(k, d));
  const res = (await p.exec()) as (Record<string, number | string> | null)[];
  const sums = Object.fromEntries(KINDS.map((k) => [k, new Map<string, number>()])) as Record<Kind, Map<string, number>>;
  const days: Summary["days"] = [];
  dates.forEach((date, i) => {
    let views = 0;
    KINDS.forEach((k, j) => {
      const h = res[i * KINDS.length + j] ?? {};
      for (const [f, v] of Object.entries(h)) {
        const n = Number(v) || 0;
        sums[k].set(f, (sums[k].get(f) ?? 0) + n);
        if (k === "pv") views += n;
      }
    });
    days.push({ date, views });
  });
  return {
    days,
    total: days.reduce((s, d) => s + d.views, 0),
    pages: top(sums.pv, 20),
    referrers: top(sums.ref),
    countries: top(sums.ctry, 10),
    devices: top(sums.dev, 5),
    events: top(sums.ev, 20),
  };
}
