"use client";
import { Check, Plus, RotateCcw, Trash2, X } from "lucide-react";
import { useLocal } from "@/components/kit/useLocal";
import { STORAGE } from "@/lib/studentKit";
import { bigNumber, field, labelCls, panel, smallBtn } from "@/components/kit/ui";
import { UniversityPicker, useUniversity } from "@/components/kit/CgpaCalculator";

type SubjectRow = { name: string; attended: string; held: string };
type State = {
  mode: "overall" | "subjects";
  attended: string;
  held: string;
  /** Target as typed; used only while targetFor is the selected preset, else the preset's minimum. */
  target: string;
  targetFor: string;
  left: string;
  subjects: SubjectRow[];
};
const blankRow = (): SubjectRow => ({ name: "", attended: "", held: "" });
const initial: State = { mode: "overall", attended: "", held: "", target: "", targetFor: "", left: "", subjects: Array.from({ length: 5 }, blankRow) };

const EPS = 1e-9;
const toInt = (s: string) => (s.trim() === "" ? NaN : Math.floor(Number(s)));
const pct = (n: number) => `${(Math.round(n * 10000) / 100).toFixed(2)}%`;
const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "es"}`;

/** Classes you can miss (y ≥ 0) or must attend in a row (x > 0) to hold target p. */
function standing(a: number, h: number, p: number) {
  const current = a / h;
  if (p >= 1) return { current, canMiss: 0, mustAttend: a === h ? 0 : Infinity };
  if (current >= p - EPS) return { current, canMiss: Math.max(0, Math.floor(a / p - h + EPS)), mustAttend: 0 };
  return { current, canMiss: 0, mustAttend: Math.ceil((p * h - a) / (1 - p) - EPS) };
}

export default function AttendanceCalculator() {
  const [s, set] = useLocal<State>(STORAGE.attendance, initial);
  const { preset, setId } = useUniversity();
  const patch = (p: Partial<State>) => set((prev) => ({ ...prev, ...p }));
  const rule = preset.attendance;

  const targetText = s.targetFor === preset.id && s.target.trim() ? s.target : String(rule.min);
  const t = Number(targetText);
  const p = t / 100;
  const condMin = rule.condonationMin;

  const a = toInt(s.attended);
  const h = toInt(s.held);
  const L = toInt(s.left);

  let error = "";
  if (s.mode === "overall" && (s.attended.trim() || s.held.trim())) {
    if (!(h > 0)) error = "Classes held must be more than 0.";
    else if (!(a >= 0)) error = "Classes attended can't be negative.";
    else if (a > h) error = "Classes attended can't be more than classes held.";
  }
  if (!error && !(t > 0 && t <= 100)) error = "Target must be between 1 and 100%.";
  const ready = s.mode === "overall" && !error && h > 0 && a >= 0;
  const st = ready ? standing(a, h, p) : null;

  let verdict: { good: boolean; text: string } | null = null;
  if (st) {
    if (p >= 1) verdict = a === h ? { good: true, text: "You're at 100%. Missing any class drops you below it." } : { good: false, text: "100% isn't reachable any more: you've already missed a class." };
    else if (st.mustAttend === 0) verdict = { good: true, text: st.canMiss > 0 ? `You can miss ${plural(st.canMiss, "class")} and stay at or above ${t}%.` : `You're right at ${t}%. Missing the next class takes you below it.` };
    else verdict = { good: false, text: `Attend ${plural(st.mustAttend, "class")} in a row to reach ${t}%.` };
  }
  const inCondonation = st && condMin !== undefined && st.current * 100 >= condMin - EPS && st.current < p - EPS;

  const hasLeft = ready && L > 0;
  const best = hasLeft ? (a + L) / (h + L) : 0;
  const worst = hasLeft ? a / (h + L) : 0;
  const need = hasLeft ? Math.max(0, Math.ceil(p * (h + L) - a - EPS)) : 0;

  const mark = (attended: boolean) => {
    const A = Number.isFinite(a) && a >= 0 ? a : 0;
    const H = Number.isFinite(h) && h >= 0 ? h : 0;
    patch({ attended: String(A + (attended ? 1 : 0)), held: String(H + 1), left: L > 0 ? String(L - 1) : s.left });
  };

  // Subject-wise rows.
  const rows = s.subjects.map((r) => {
    const ra = toInt(r.attended), rh = toInt(r.held);
    const ok = rh > 0 && ra >= 0 && ra <= rh;
    return { ...r, ok, bad: !ok && !!(r.attended.trim() || r.held.trim()), st: ok && t > 0 && t <= 100 ? standing(ra, rh, p) : null };
  });
  const totA = rows.reduce((n, r) => n + (r.ok ? toInt(r.attended) : 0), 0);
  const totH = rows.reduce((n, r) => n + (r.ok ? toInt(r.held) : 0), 0);
  const below = rows.filter((r) => r.st && r.st.current < p - EPS).length;
  const editRow = (i: number, q: Partial<SubjectRow>) => set((prev) => ({ ...prev, subjects: prev.subjects.map((r, j) => (j === i ? { ...r, ...q } : r)) }));

  const barPct = st ? Math.min(100, st.current * 100) : 0;
  const targetPct = Math.min(100, Math.max(0, t));

  return (
    <div className="grid gap-5">
      <UniversityPicker preset={preset} onChange={(id) => { setId(id); patch({ targetFor: "", target: "" }); }} focus="attendance" />

      <div className={`${panel} grid gap-2 text-sm`}>
        <p className="label">{preset.short}: attendance rule</p>
        <p className="leading-relaxed text-ink/85">
          Minimum <span className="font-semibold">{rule.min}%</span>{rule.perSubject ? " in each subject" : " overall"}
          {condMin !== undefined && <>; condonation possible from <span className="font-semibold">{condMin}%</span></>}. {rule.rule}
        </p>
        {rule.perSubject && s.mode === "overall" && (
          <p className="text-xs text-accent">This rule applies to each subject separately. Use Subject-wise so one weak subject doesn&apos;t hide behind a good average.</p>
        )}
      </div>

      <div role="tablist" aria-label="Mode" className="inline-flex w-fit rounded-full border border-[var(--line)] p-1">
        {(["overall", "subjects"] as const).map((m) => (
          <button key={m} role="tab" aria-selected={s.mode === m} onClick={() => patch({ mode: m })}
            className={`rounded-full px-4 py-1.5 text-sm transition ${s.mode === m ? "bg-ink text-[var(--bg)]" : "text-ink/70 hover:text-ink"}`}>
            {m === "overall" ? "Overall" : "Subject-wise"}
          </button>
        ))}
      </div>

      {s.mode === "overall" ? (
        <div className="grid gap-5 lg:grid-cols-[1fr_1.2fr]">
          <div className={`${panel} grid content-start gap-4`}>
            <div className="grid grid-cols-2 gap-3">
              <label className={labelCls}>Classes attended
                <input className={`${field} tabular-nums`} inputMode="numeric" placeholder="45" value={s.attended} onChange={(e) => patch({ attended: e.target.value })} />
              </label>
              <label className={labelCls}>Classes held
                <input className={`${field} tabular-nums`} inputMode="numeric" placeholder="60" value={s.held} onChange={(e) => patch({ held: e.target.value })} />
              </label>
              <label className={labelCls}>Target %
                <input className={`${field} tabular-nums`} inputMode="decimal" value={targetText} onChange={(e) => patch({ target: e.target.value, targetFor: preset.id })} />
              </label>
              <label className={labelCls}>Classes left (optional)
                <input className={`${field} tabular-nums`} inputMode="numeric" placeholder="30" value={s.left} onChange={(e) => patch({ left: e.target.value })} />
              </label>
            </div>
            {error && <p className="text-xs text-accent">{error}</p>}
            <div>
              <p className="label">Mark today</p>
              <div className="mt-2 flex flex-wrap gap-2">
                <button type="button" className={smallBtn} onClick={() => mark(true)}><Check className="size-3.5" /> Attended</button>
                <button type="button" className={smallBtn} onClick={() => mark(false)}><X className="size-3.5" /> Missed</button>
                <button type="button" className={smallBtn} onClick={() => patch({ attended: "", held: "", left: "" })}><RotateCcw className="size-3.5" /> Reset</button>
              </div>
            </div>
          </div>

          <div className="grid content-start gap-4" aria-live="polite">
            <div className={panel}>
              <p className="label">Current attendance</p>
              <p className={`${bigNumber} mt-2`}>{st ? pct(st.current) : "—"}</p>
              <div className="relative mt-4 h-3 rounded-full bg-[var(--line)]" role="img" aria-label={st ? `Attendance ${pct(st.current)}, target ${t}%` : "No data yet"}>
                <div className={`h-full rounded-full transition-[width] duration-500 ${st && st.mustAttend === 0 ? "bg-accent" : "bg-ink/40"}`} style={{ width: `${barPct}%` }} />
                <span aria-hidden className="absolute -top-1 h-5 w-0.5 rounded bg-ink" style={{ left: `calc(${targetPct}% - 1px)` }} />
              </div>
              <p className="mt-1.5 text-right text-xs text-muted tabular-nums">target {Number.isFinite(t) ? t : "—"}%</p>
              {verdict ? (
                <p className={`mt-3 text-lg font-medium ${verdict.good ? "text-ink" : "text-accent"}`}>{verdict.text}</p>
              ) : (
                <p className="mt-3 text-sm text-muted">Enter classes attended and held to see where you stand.</p>
              )}
              {inCondonation && <p className="mt-2 text-sm text-ink/80">You are in the condonation band ({condMin}–{t}%). You may be able to apply, usually with a medical certificate or fee; ask your department before exams.</p>}
              {st && <p className="mt-1 text-sm text-muted tabular-nums">{a} of {h} classes attended.</p>}
            </div>

            {hasLeft && (
              <div className={`${panel} grid gap-3 sm:grid-cols-3`}>
                <div><p className="label">Attend all {L}</p><p className="mt-1 text-2xl font-semibold tabular-nums">{pct(best)}</p></div>
                <div><p className="label">Miss all {L}</p><p className="mt-1 text-2xl font-semibold tabular-nums">{pct(worst)}</p></div>
                <div>
                  <p className="label">To finish at {t}%</p>
                  <p className="mt-1 text-sm leading-snug">
                    {need > L ? <span className="text-accent">Not reachable, even attending all {L}.</span> : need === 0 ? "You're safe even if you miss them all." : <>Attend at least <span className="font-semibold tabular-nums">{need}</span> of {L}.</>}
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className={`${panel} grid gap-3`}>
          <div className="flex flex-wrap items-end justify-between gap-3">
            <label className={`${labelCls} w-32`}>Target %
              <input className={`${field} tabular-nums`} inputMode="decimal" value={targetText} onChange={(e) => patch({ target: e.target.value, targetFor: preset.id })} />
            </label>
            <p className="text-sm text-ink/80" aria-live="polite">
              {totH > 0 ? <>Overall {pct(totA / totH)} · <span className={below ? "font-medium text-accent" : ""}>{below ? `${below} subject${below > 1 ? "s" : ""} below ${t}%` : `every subject at ${t}% or above`}</span></> : "Add each subject's classes attended and held."}
            </p>
          </div>
          <div className="hidden grid-cols-[1fr_5rem_5rem_6rem_1fr_2rem] gap-2 px-1 text-xs text-muted md:grid">
            <span>Subject</span><span>Attended</span><span>Held</span><span>%</span><span>Status</span><span />
          </div>
          {rows.map((r, i) => {
            const low = r.st && r.st.current < p - EPS;
            return (
              <div key={i} className="grid grid-cols-[1fr_4.5rem_4.5rem_2rem] items-center gap-2 border-b border-[var(--line)] pb-3 md:grid-cols-[1fr_5rem_5rem_6rem_1fr_2rem] md:border-0 md:pb-0">
                <input className={field} aria-label={`Subject ${i + 1} name`} placeholder={`Subject ${i + 1}`} value={r.name} onChange={(e) => editRow(i, { name: e.target.value })} />
                <input className={`${field} tabular-nums`} aria-label={`Subject ${i + 1} attended`} inputMode="numeric" placeholder="30" value={r.attended} onChange={(e) => editRow(i, { attended: e.target.value })} />
                <input className={`${field} tabular-nums`} aria-label={`Subject ${i + 1} held`} inputMode="numeric" placeholder="40" value={r.held} onChange={(e) => editRow(i, { held: e.target.value })} />
                <button type="button" aria-label={`Remove subject ${i + 1}`} className="grid size-8 place-items-center rounded-full text-muted hover:text-accent disabled:opacity-30 md:order-last" disabled={s.subjects.length <= 1}
                  onClick={() => patch({ subjects: s.subjects.filter((_, j) => j !== i) })}><Trash2 className="size-4" /></button>
                <span className={`col-span-2 text-sm font-semibold tabular-nums md:col-span-1 ${low ? "text-accent" : ""}`}>{r.st ? pct(r.st.current) : "—"}</span>
                <span className={`col-span-2 text-xs md:col-span-1 ${low ? "text-accent" : "text-muted"}`}>
                  {r.bad ? "Check the numbers" : !r.st ? "" : p >= 1 ? (r.st.mustAttend === 0 ? "At 100%" : "Below 100%") : low ? `Attend ${plural(r.st.mustAttend, "class")} in a row` : r.st.canMiss > 0 ? `Can miss ${plural(r.st.canMiss, "class")}` : "Right at the line"}
                </span>
              </div>
            );
          })}
          <div className="flex flex-wrap gap-2">
            <button type="button" className={smallBtn} onClick={() => patch({ subjects: [...s.subjects, blankRow()] })}><Plus className="size-3.5" /> Add subject</button>
            <button type="button" className={smallBtn} onClick={() => patch({ subjects: Array.from({ length: 5 }, blankRow) })}><RotateCcw className="size-3.5" /> Clear</button>
          </div>
        </div>
      )}
    </div>
  );
}
