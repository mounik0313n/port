"use client";
import { track } from "@/components/site/Analytics";
import { useEffect, useMemo, useState } from "react";
import { Check, Pencil, Plus, Printer, RotateCcw, Trash2 } from "lucide-react";
import { useLocal } from "@/components/kit/useLocal";
import { STORAGE } from "@/lib/studentKit";
import { bigNumber, field, labelCls, panel, smallBtn } from "@/components/kit/ui";
import { TEMPLATES, modulesFor, type Level } from "./roadmaps";

type Mod = { id: string; title: string; hours: number; topics: string[]; build: string; checkpoint: string };
type State = { templateId: string; level: Level; start: string; hours: number; target: string; modules: Mod[]; done: Record<number, boolean>; edited: boolean };

const uid = () => Math.random().toString(36).slice(2, 9);
const today = () => new Date().toISOString().slice(0, 10);
const fromTemplate = (id: string, level: Level): Mod[] => {
  const t = TEMPLATES.find((x) => x.id === id) ?? TEMPLATES[0];
  return modulesFor(t, level).map((x) => ({ ...x, id: uid() }));
};
const initial = (): State => ({ templateId: "data-analyst", level: "beginner", start: "", hours: 10, target: "", modules: [], done: {}, edited: false });

const DAY = 86400000;
const fmt = (d: Date) => d.toLocaleDateString("en-GB", { day: "numeric", month: "short" });
const parse = (s: string) => { const t = Date.parse(s); return Number.isNaN(t) ? null : new Date(t); };

type Week = { n: number; from: Date; to: Date; parts: { mod: Mod; hours: number; first: boolean; last: boolean }[] };

function schedule(mods: Mod[], perWeek: number, start: Date): Week[] {
  const weeks: Week[] = [];
  let cur: Week | null = null;
  let room = 0;
  const open = () => {
    const n = weeks.length;
    cur = { n: n + 1, from: new Date(start.getTime() + n * 7 * DAY), to: new Date(start.getTime() + (n * 7 + 6) * DAY), parts: [] };
    weeks.push(cur);
    room = perWeek;
  };
  for (const mod of mods) {
    let left = Math.max(1, mod.hours);
    let first = true;
    while (left > 0) {
      if (!cur || room <= 0.01) open();
      const take = Math.min(left, room);
      left -= take;
      room -= take;
      cur!.parts.push({ mod, hours: Math.round(take * 10) / 10, first, last: left <= 0.01 });
      first = false;
    }
  }
  return weeks;
}

export default function RoadmapMaker() {
  const [s, set, loaded] = useLocal<State>(STORAGE.roadmap, initial());
  const [editing, setEditing] = useState<string | null>(null);
  const patch = (p: Partial<State>) => set((prev) => ({ ...prev, ...p }));
  // First visit: fill from the default template once storage has loaded.
  const empty = loaded && !s.edited && s.modules.length === 0 && s.templateId !== "blank";
  useEffect(() => {
    if (empty) set((prev) => ({ ...prev, modules: fromTemplate(prev.templateId, prev.level) }));
  }, [empty, set]);
  const mods = s.modules;
  const startIso = s.start || today();
  const startDate = useMemo(() => parse(startIso) ?? new Date(), [startIso]);
  const weeks = useMemo(() => schedule(mods, Math.max(1, s.hours), startDate), [mods, s.hours, startDate]);
  const total = mods.reduce((a, x) => a + Math.max(1, x.hours), 0);
  const doneCount = weeks.filter((w) => s.done[w.n]).length;
  const target = parse(s.target);
  const weeksToTarget = target ? Math.max(0, Math.ceil((target.getTime() - startDate.getTime()) / (7 * DAY))) : 0;
  const needed = target && weeksToTarget > 0 ? Math.ceil(total / weeksToTarget) : 0;

  const pick = (templateId: string, level: Level) => {
    if (s.edited && !confirm("Replace your edited roadmap with this template?")) return;
    patch({ templateId, level, modules: fromTemplate(templateId, level), done: {}, edited: false });
  };
  const editMod = (id: string, p: Partial<Mod>) => patch({ modules: mods.map((x) => (x.id === id ? { ...x, ...p } : x)), edited: true });
  const removeMod = (id: string) => patch({ modules: mods.filter((x) => x.id !== id), edited: true });
  const addMod = () => {
    const m: Mod = { id: uid(), title: "New module", hours: 10, topics: ["What to learn"], build: "What you will build", checkpoint: "How you will check it" };
    patch({ modules: [...mods, m], edited: true });
    setEditing(m.id);
  };
  const printIt = () => { track("roadmap:print"); window.print(); };

  const tpl = TEMPLATES.find((x) => x.id === s.templateId);

  return (
    <div className="grid gap-5 lg:grid-cols-[340px_1fr]">
      <style>{`#roadmap-sheet{display:none}@media print{@page{size:A4;margin:14mm}body *{visibility:hidden!important}#roadmap-sheet,#roadmap-sheet *{visibility:visible!important}#roadmap-sheet{display:block!important;position:absolute;left:0;top:0;width:100%;background:#fff;color:#111;font:10.5pt/1.45 Georgia,serif}}`}</style>

      <div className="space-y-4 lg:sticky lg:top-24 lg:self-start">
        <div className={`${panel} grid gap-3`}>
          <label className={labelCls}>Goal
            <select className={field} value={s.templateId} onChange={(e) => pick(e.target.value, s.level)}>
              {TEMPLATES.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
            </select>
          </label>
          {tpl && <p className="text-xs text-muted">{tpl.goal}</p>}
          <div role="radiogroup" aria-label="Your level" className="grid grid-cols-2 gap-2">
            {(["beginner", "intermediate"] as Level[]).map((l) => (
              <button key={l} role="radio" aria-checked={s.level === l} onClick={() => pick(s.templateId, l)}
                className={`rounded-xl border px-3 py-2 text-sm capitalize transition ${s.level === l ? "border-transparent bg-ink text-[var(--bg)]" : "border-[var(--line)]"}`}>{l}</button>
            ))}
          </div>
          <label className={labelCls}>Start date<input type="date" className={field} value={s.start || today()} onChange={(e) => patch({ start: e.target.value })} /></label>
          <label className={labelCls}>Hours per week: <span className="text-accent">{s.hours} h</span>
            <input type="range" min={3} max={40} value={s.hours} onChange={(e) => patch({ hours: Number(e.target.value) })} className="accent-[var(--accent)]" />
          </label>
          <label className={labelCls}>Target date (optional)<input type="date" className={field} value={s.target} onChange={(e) => patch({ target: e.target.value })} /></label>
          {target && (
            <p aria-live="polite" className={`text-xs ${needed > 40 || weeksToTarget === 0 ? "text-accent" : "text-ink/80"}`}>
              {weeksToTarget === 0 ? "The target date is before or at the start date." : `To finish by then you need about ${needed} h a week.${needed > 40 ? " That's more than 40 h: move the date or cut modules." : ""}`}
            </p>
          )}
        </div>
        <div className={panel} aria-live="polite">
          <p className="label">Your plan</p>
          <p className={`${bigNumber} mt-1`}>{weeks.length} <span className="text-base font-normal text-muted">weeks</span></p>
          <p className="text-sm text-ink/75">{total} hours · {mods.length} modules · ends {weeks.length ? fmt(weeks[weeks.length - 1].to) : "-"}</p>
          <div className="mt-3 h-2 overflow-hidden rounded-full bg-[var(--line)]"><div className="h-full bg-accent transition-all" style={{ width: `${weeks.length ? (doneCount / weeks.length) * 100 : 0}%` }} /></div>
          <p className="mt-1.5 text-xs text-muted">{doneCount} of {weeks.length} weeks done</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button className={smallBtn} onClick={printIt}><Printer className="size-3.5" /> Print / PDF</button>
            <button className={smallBtn} onClick={addMod}><Plus className="size-3.5" /> Add module</button>
            <button className={smallBtn} onClick={() => { if (confirm("Reset to the template? Your edits and ticks will be lost.")) patch({ modules: fromTemplate(s.templateId, s.level), done: {}, edited: false }); }}><RotateCcw className="size-3.5" /> Reset</button>
          </div>
          <p className="mt-3 text-xs leading-relaxed text-muted">Hours are honest estimates for focused study plus building. Check 3–5 real job posts for your role and adjust.</p>
        </div>
      </div>

      <ol className="space-y-3">
        {weeks.length === 0 && <li className={`${panel} text-sm text-muted`}>No modules yet. Click Add module to start your own roadmap.</li>}
        {weeks.map((w) => (
          <li key={w.n} className={`${panel} ${s.done[w.n] ? "opacity-60" : ""}`}>
            <div className="flex flex-wrap items-center gap-3">
              <span className="font-dot text-2xl font-black text-accent">W{w.n}</span>
              <span className="text-sm text-muted">{fmt(w.from)} – {fmt(w.to)}</span>
              <label className="ml-auto flex cursor-pointer items-center gap-2 text-sm">
                <input type="checkbox" checked={!!s.done[w.n]} onChange={(e) => patch({ done: { ...s.done, [w.n]: e.target.checked } })} className="size-4 accent-[var(--accent)]" /> Done
              </label>
            </div>
            <div className="mt-3 space-y-3">
              {w.parts.map(({ mod, hours, first, last }) => (
                <div key={mod.id + w.n} className="rounded-xl border border-[var(--line)] p-3">
                  {editing === mod.id ? (
                    <div className="grid gap-2">
                      <label className={labelCls}>Module<input className={field} value={mod.title} onChange={(e) => editMod(mod.id, { title: e.target.value })} /></label>
                      <label className={labelCls}>Hours<input type="number" min={1} className={field} value={mod.hours} onChange={(e) => editMod(mod.id, { hours: Math.max(1, Number(e.target.value) || 1) })} /></label>
                      <label className={labelCls}>Topics (one per line)<textarea rows={3} className={field} value={mod.topics.join("\n")} onChange={(e) => editMod(mod.id, { topics: e.target.value.split("\n") })} /></label>
                      <label className={labelCls}>Build<input className={field} value={mod.build} onChange={(e) => editMod(mod.id, { build: e.target.value })} /></label>
                      <label className={labelCls}>Checkpoint<input className={field} value={mod.checkpoint} onChange={(e) => editMod(mod.id, { checkpoint: e.target.value })} /></label>
                      <div className="flex gap-2">
                        <button className="btn btn-accent !px-3 !py-1.5 text-xs" onClick={() => setEditing(null)}><Check className="size-3.5" /> Done editing</button>
                        <button className={smallBtn} onClick={() => { removeMod(mod.id); setEditing(null); }}><Trash2 className="size-3.5" /> Remove module</button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="flex items-start justify-between gap-2">
                        <p className="font-semibold">{mod.title} <span className="font-normal text-muted">· {hours} h{!(first && last) ? (first ? " (starts)" : last ? " (finishes)" : " (continues)") : ""}</span></p>
                        <button className="text-muted hover:text-accent" aria-label={`Edit ${mod.title}`} onClick={() => setEditing(mod.id)}><Pencil className="size-4" /></button>
                      </div>
                      {first && <ul className="mt-1.5 list-disc space-y-0.5 pl-5 text-sm text-ink/80">{mod.topics.filter(Boolean).map((t) => <li key={t}>{t}</li>)}</ul>}
                      {last && (
                        <dl className="mt-2 grid gap-1 text-sm">
                          <div><dt className="inline font-medium text-accent">Build: </dt><dd className="inline text-ink/85">{mod.build}</dd></div>
                          <div><dt className="inline font-medium text-accent">Checkpoint: </dt><dd className="inline text-ink/85">{mod.checkpoint}</dd></div>
                        </dl>
                      )}
                    </>
                  )}
                </div>
              ))}
            </div>
          </li>
        ))}
      </ol>

      <div id="roadmap-sheet" aria-hidden>
        <p role="heading" aria-level={2} style={{ fontSize: "18pt", fontWeight: 700, margin: "0 0 4pt" }}>{tpl?.name ?? "My"} roadmap</p>
        <p style={{ margin: "0 0 10pt" }}>{s.level} · {s.hours} h/week · {total} h · {weeks.length} weeks from {fmt(startDate)}</p>
        {weeks.map((w) => (
          <div key={w.n} style={{ breakInside: "avoid", borderTop: "1px solid #999", padding: "5pt 0" }}>
            <strong>{s.done[w.n] ? "☑" : "☐"} Week {w.n} ({fmt(w.from)} – {fmt(w.to)})</strong>
            {w.parts.map(({ mod, hours, first, last }) => (
              <div key={mod.id} style={{ marginLeft: "12pt" }}>
                {mod.title} · {hours} h{first ? `: ${mod.topics.filter(Boolean).join("; ")}` : ""}
                {last && <div>Build: {mod.build}. Checkpoint: {mod.checkpoint}</div>}
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
