"use client";
import { useCallback, useEffect, useState } from "react";
import { Loader2, RefreshCw } from "lucide-react";
import { TRACK_EVENTS } from "@/lib/trackEvents";

type Row = [string, number];
type Data = {
  ready: boolean;
  error?: string;
  range?: number;
  total?: number;
  days?: { date: string; views: number }[];
  pages?: Row[];
  referrers?: Row[];
  countries?: Row[];
  devices?: Row[];
  events?: Row[];
};

const RANGES = [7, 30, 90];
const card = "rounded-2xl border border-black/10 bg-white p-4";
const fmt = (n: number) => n.toLocaleString("en-IN");
const country = (code: string) => {
  try {
    return new Intl.DisplayNames(["en"], { type: "region" }).of(code) ?? code;
  } catch {
    return code;
  }
};

function Table({ title, rows, label = (k: string) => k, empty }: { title: string; rows?: Row[]; label?: (k: string) => string; empty: string }) {
  const max = Math.max(1, ...(rows ?? []).map((r) => r[1]));
  return (
    <section className={card}>
      <h2 className="text-sm font-semibold">{title}</h2>
      {rows?.length ? (
        <ul className="mt-3 space-y-1.5 text-sm">
          {rows.map(([k, v]) => (
            <li key={k} className="relative flex items-center justify-between gap-3 overflow-hidden rounded-lg px-2 py-1">
              <span className="absolute inset-y-0 left-0 rounded-lg bg-[var(--accent)]/10" style={{ width: `${(v / max) * 100}%` }} aria-hidden />
              <span className="relative min-w-0 truncate" title={k}>{label(k)}</span>
              <span className="relative shrink-0 tabular-nums text-black/60">{fmt(v)}</span>
            </li>
          ))}
        </ul>
      ) : <p className="mt-3 text-sm text-black/45">{empty}</p>}
    </section>
  );
}

export default function AnalyticsPanel() {
  const [range, setRange] = useState(30);
  const [data, setData] = useState<Data | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async (days: number) => {
    setBusy(true);
    try {
      const r = await fetch(`/api/admin/analytics?days=${days}`, { cache: "no-store" });
      setData((await r.json()) as Data);
    } catch {
      setData({ ready: true, error: "Could not load analytics. Check your connection." });
    } finally {
      setBusy(false);
    }
  }, []);
  // eslint-disable-next-line react-hooks/set-state-in-effect -- fetch the chosen range when it changes
  useEffect(() => { load(range); }, [load, range]);

  if (!data) return <p className="flex items-center gap-2 text-sm text-black/55"><Loader2 className="size-4 animate-spin" /> Loading…</p>;

  if (!data.ready) {
    return (
      <div className={`${card} max-w-2xl space-y-3 text-sm leading-relaxed`}>
        <p className="font-semibold">Analytics is not connected yet</p>
        <p className="text-black/70">Visits are counted in a free Upstash Redis database. Connect one once:</p>
        <ol className="list-decimal space-y-1.5 pl-5 text-black/80">
          <li>In Vercel, open your project → <b>Storage</b> → <b>Create Database</b> → <b>Upstash for Redis</b> (free plan).</li>
          <li>Connect it to this project for <b>Production</b>. Vercel adds the keys for you.</li>
          <li>Redeploy (Deployments → ⋯ → Redeploy). Visits are counted from then on.</li>
        </ol>
        <p className="text-black/55">Only counts are stored: page, referring site, country, device type and tool actions. No cookies, no IP addresses.</p>
      </div>
    );
  }

  const days = data.days ?? [];
  const peak = Math.max(1, ...days.map((d) => d.views));
  const today = days.at(-1)?.views ?? 0;
  const kitViews = (data.pages ?? []).filter(([p]) => p.startsWith("/student-kit")).reduce((s, [, v]) => s + v, 0);
  const actions = (data.events ?? []).reduce((s, [, v]) => s + v, 0);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        {RANGES.map((r) => (
          <button key={r} onClick={() => setRange(r)} aria-pressed={range === r}
            className={`rounded-xl border px-3 py-1.5 text-sm ${range === r ? "border-black bg-black text-white" : "border-black/10 bg-white hover:bg-black/5"}`}>
            Last {r} days
          </button>
        ))}
        <button onClick={() => load(range)} className="ml-auto grid size-9 place-items-center rounded-xl border border-black/10 bg-white" aria-label="Refresh analytics" title="Refresh">
          {busy ? <Loader2 className="size-4 animate-spin" /> : <RefreshCw className="size-4" />}
        </button>
      </div>
      {data.error && <p className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{data.error}</p>}

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {[
          ["Page views", data.total ?? 0],
          ["Today", today],
          ["Student Kit views", kitViews],
          ["Tool actions", actions],
        ].map(([l, v]) => (
          <div key={l as string} className={card}>
            <p className="text-xs text-black/50">{l}</p>
            <p className="mt-1 text-2xl font-semibold tabular-nums">{fmt(v as number)}</p>
          </div>
        ))}
      </div>

      <section className={card}>
        <h2 className="text-sm font-semibold">Page views per day</h2>
        <div className="mt-4 flex h-36 items-end gap-[2px]" role="img" aria-label={`Daily page views over the last ${range} days, peak ${peak}`}>
          {days.map((d) => (
            <div key={d.date} className="group relative flex h-full flex-1 items-end">
              <div className="w-full rounded-t bg-[var(--accent)]/80 transition group-hover:bg-[var(--accent)]" style={{ height: `${Math.max(d.views ? 3 : 0, (d.views / peak) * 100)}%` }} />
              <span className="pointer-events-none absolute -top-7 left-1/2 hidden -translate-x-1/2 whitespace-nowrap rounded bg-black px-1.5 py-0.5 text-[11px] text-white group-hover:block">{d.date.slice(5)}: {d.views}</span>
            </div>
          ))}
        </div>
        <div className="mt-1 flex justify-between text-[11px] text-black/40"><span>{days[0]?.date}</span><span>{days.at(-1)?.date}</span></div>
      </section>

      <div className="grid gap-4 lg:grid-cols-2">
        <Table title="Top pages" rows={data.pages} empty="No visits yet." />
        <Table title="Tool actions" rows={data.events} label={(k) => TRACK_EVENTS[k as keyof typeof TRACK_EVENTS] ?? k} empty="No downloads, shares or lookups yet." />
        <Table title="Referring sites" rows={data.referrers} empty="No visits from other sites yet (direct visits and apps like WhatsApp often send no referrer)." />
        <Table title="Countries" rows={data.countries} label={country} empty="No data yet." />
        <Table title="Devices" rows={data.devices} empty="No data yet." />
      </div>
      <p className="text-xs text-black/45">Counts only, no cookies or IP addresses. Bots, admin pages and visitors with Do Not Track on are not counted. Dates are UTC.</p>
    </div>
  );
}
