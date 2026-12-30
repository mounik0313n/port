"use client";
import { useMemo, useState } from "react";
import { AlertTriangle, ExternalLink, Plus, Trash2 } from "lucide-react";
import { useLocal } from "@/components/kit/useLocal";
import { STORAGE } from "@/lib/studentKit";
import { DEFAULT_PRESET, DISCLAIMER, PRESETS, PRESET_GROUPS, findPreset, type Confidence, type Preset } from "@/lib/universities";
import { bigNumber, field, labelCls, panel, smallBtn } from "@/components/kit/ui";

// ---- Shared with the Attendance calculator ---------------------------------------

/** The university choice, shared by the CGPA and Attendance tools. */
export function useUniversity() {
  const [id, setId, loaded] = useLocal<string>(STORAGE.university, DEFAULT_PRESET);
  return { preset: findPreset(id), setId, loaded };
}

export function ConfidenceBadge({ level }: { level: Confidence }) {
  return level === "official"
    ? <span className="chip chip-accent">Official source</span>
    : <span className="chip">Secondary source: verify</span>;
}

/** Filterable university select, plus sources and the disclaimer. */
export function UniversityPicker({ preset, onChange, focus }: { preset: Preset; onChange: (id: string) => void; focus: "grades" | "attendance" }) {
  const [q, setQ] = useState("");
  const shown = useMemo(() => {
    const t = q.trim().toLowerCase();
    return t ? PRESETS.filter((p) => `${p.short} ${p.full}`.toLowerCase().includes(t)) : PRESETS;
  }, [q]);
  const level = focus === "attendance" ? preset.attendance.confidence : preset.confidence;
  return (
    <div className={`${panel} grid gap-3`}>
      <div className="grid gap-3 sm:grid-cols-[1fr_1.4fr]">
        <label className={labelCls}>Find your university
          <input type="search" className={field} placeholder="VTU, Anna, JNTUH, LPU…" value={q} onChange={(e) => setQ(e.target.value)} />
        </label>
        <label className={labelCls}>University or board
          <select className={field} value={preset.id} onChange={(e) => onChange(e.target.value)}>
            {!shown.some((p) => p.id === preset.id) && <option value={preset.id}>{preset.full}</option>}
            {PRESET_GROUPS.map((grp) => {
              const items = shown.filter((p) => p.group === grp);
              return items.length ? (
                <optgroup key={grp} label={grp}>
                  {items.map((p) => <option key={p.id} value={p.id}>{p.full}</option>)}
                </optgroup>
              ) : null;
            })}
          </select>
        </label>
      </div>
      <div className="flex flex-wrap items-center gap-2 text-xs">
        <ConfidenceBadge level={level} />
        <span className="text-muted">Checked Dec 2026</span>
        {preset.sources.map((s) => (
          <a key={s.url} href={s.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-ink/80 underline underline-offset-4 hover:text-accent">
            {s.label} <ExternalLink className="size-3" aria-hidden />
          </a>
        ))}
        {!preset.sources.length && <span className="text-muted">No published rule found; values are estimates.</span>}
      </div>
      <Disclaimer />
    </div>
  );
}

export function Disclaimer() {
  return (
    <p role="note" className="flex gap-2.5 rounded-xl border border-accent/50 bg-accent/5 p-3 text-sm leading-relaxed text-ink/85">
      <AlertTriangle className="mt-0.5 size-4 shrink-0 text-accent" aria-hidden />
      <span>{DISCLAIMER}</span>
    </p>
  );
}

// ---- CGPA calculator ---------------------------------------------------------------

type Subject = { name: string; credits: string; grade: string };
type Semester = { sgpa: string; credits: string };
type ScaleRow = { grade: string; points: string };
type State = {
  mode: "letter" | "points";
  /** Grade table as edited by the student, valid only while scaleFor is the selected preset. */
  scale: ScaleRow[];
  scaleFor: string;
  formula: string;
  multiplier: string;
  subjects: Subject[];
  semesters: Semester[];
  plan: { target: string; done: string; current: string; left: string };
  working: boolean;
};

const blankSubject = (): Subject => ({ name: "", credits: "", grade: "" });
const blankSemester = (): Semester => ({ sgpa: "", credits: "" });
const initial: State = {
  mode: "letter",
  scale: [],
  scaleFor: "",
  formula: "",
  multiplier: "10",
  subjects: Array.from({ length: 6 }, blankSubject),
  semesters: Array.from({ length: 8 }, blankSemester),
  plan: { target: "", done: "", current: "", left: "" },
  working: false,
};

const num = (s: string) => (s.trim() === "" ? NaN : Number(s));
const isBlank = (...xs: string[]) => xs.every((x) => !x.trim());
const fmt = (n: number) => (Math.round(n * 100) / 100).toFixed(2);
const short = (n: number) => String(Math.round(n * 100) / 100);
const presetRows = (p: Preset): ScaleRow[] => p.grades.map((x) => ({ grade: x.grade, points: String(x.points) }));

type Calc = { value: number | null; credits: number; invalid: number; terms: { c: number; g: number }[] };

/** Credit-weighted average of valid rows; counts non-blank rows that were skipped. */
function weighted(rows: { c: number; g: number; blank: boolean }[]): Calc {
  let sumC = 0, sumCG = 0, invalid = 0;
  const terms: { c: number; g: number }[] = [];
  for (const r of rows) {
    if (r.blank) continue;
    if (!(r.c > 0) || !(r.g >= 0 && r.g <= 10)) { invalid++; continue; }
    sumC += r.c;
    sumCG += r.c * r.g;
    terms.push({ c: r.c, g: r.g });
  }
  return { value: sumC > 0 ? sumCG / sumC : null, credits: sumC, invalid, terms };
}

function Working({ calc, what }: { calc: Calc; what: string }) {
  if (calc.value === null) return null;
  const sumCG = calc.terms.reduce((s, t) => s + t.c * t.g, 0);
  return (
    <div className="mt-3 rounded-xl border border-[var(--line)] p-3 font-mono text-xs leading-relaxed text-ink/80">
      <p>{what} = Σ(credits × points) ÷ Σ credits</p>
      <p className="mt-1 break-words">= ({calc.terms.map((t) => `${short(t.c)}×${short(t.g)}`).join(" + ")}) ÷ ({calc.terms.map((t) => short(t.c)).join(" + ")})</p>
      <p className="mt-1">= {short(sumCG)} ÷ {short(calc.credits)} = <span className="font-semibold text-ink">{fmt(calc.value)}</span></p>
    </div>
  );
}

export default function CgpaCalculator() {
  const [s, set] = useLocal<State>(STORAGE.cgpa, initial);
  const { preset, setId } = useUniversity();
  const [tab, setTab] = useState<"sgpa" | "cgpa" | "plan">("sgpa");

  // The edited grade table and formula belong to one preset; for any other preset use its defaults.
  const own = s.scaleFor === preset.id;
  const scale = own && s.scale.length ? s.scale : presetRows(preset);
  const formulaId = own && s.formula ? s.formula : preset.formulas[0].id;
  const formula = preset.formulas.find((f) => f.id === formulaId);

  const patch = (p: Partial<State>) => set((prev) => ({ ...prev, ...p }));
  /** Edits that belong to the current preset pin it (so they are kept). */
  const pin = (p: Partial<State>) => set((prev) => ({ ...prev, scale, formula: formulaId, scaleFor: preset.id, ...p }));
  const pickUniversity = (id: string) => {
    setId(id);
    patch({ scaleFor: "", scale: [], formula: "", subjects: s.subjects.map((r) => ({ ...r, grade: s.mode === "points" ? r.grade : "" })) });
  };

  const gradePoint = (grade: string) => {
    if (s.mode === "points") return num(grade);
    const hit = scale.find((r) => r.grade === grade);
    return hit ? num(hit.points) : NaN;
  };

  const sgpa = weighted(s.subjects.map((r) => ({ c: num(r.credits), g: gradePoint(r.grade), blank: isBlank(r.credits, r.grade) })));
  const cgpa = weighted(s.semesters.map((r) => ({ c: num(r.credits), g: num(r.sgpa), blank: isBlank(r.credits, r.sgpa) })));
  const shown = tab === "cgpa" ? cgpa : sgpa;

  const toPercent = (v: number): number | null => {
    if (formulaId === "custom") { const m = num(s.multiplier); return m > 0 ? v * m : null; }
    return formula?.fn ? formula.fn(v) : null;
  };
  const pct = shown.value !== null ? toPercent(shown.value) : null;

  // Target planner: defaults come from the CGPA tab.
  const P = s.plan;
  const curr = P.current.trim() ? num(P.current) : cgpa.value ?? NaN;
  const done = P.done.trim() ? num(P.done) : cgpa.credits || NaN;
  const target = num(P.target);
  const left = num(P.left);
  const planReady = curr >= 0 && curr <= 10 && done >= 0 && target > 0 && target <= 10 && left > 0;
  const needed = planReady ? (target * (done + left) - curr * done) / left : null;

  const editSubject = (i: number, p: Partial<Subject>) => set((prev) => ({ ...prev, subjects: prev.subjects.map((r, j) => (j === i ? { ...r, ...p } : r)) }));
  const editSemester = (i: number, p: Partial<Semester>) => set((prev) => ({ ...prev, semesters: prev.semesters.map((r, j) => (j === i ? { ...r, ...p } : r)) }));
  const editScale = (i: number, p: Partial<ScaleRow>) => pin({ scale: scale.map((r, j) => (j === i ? { ...r, ...p } : r)) });

  const useSgpa = () => {
    if (sgpa.value === null) return;
    set((prev) => {
      const semesters = [...prev.semesters];
      let i = semesters.findIndex((r) => isBlank(r.sgpa, r.credits));
      if (i === -1) { semesters.push(blankSemester()); i = semesters.length - 1; }
      semesters[i] = { sgpa: fmt(sgpa.value!), credits: String(sgpa.credits) };
      return { ...prev, semesters };
    });
    setTab("cgpa");
  };

  const tabBtn = (id: typeof tab, label: string) => (
    <button key={id} role="tab" id={`tab-${id}`} aria-selected={tab === id} aria-controls={`panel-${id}`} onClick={() => setTab(id)}
      className={`rounded-full px-4 py-1.5 text-sm transition ${tab === id ? "bg-ink text-[var(--bg)]" : "text-ink/70 hover:text-ink"}`}>
      {label}
    </button>
  );
  const removeBtn = (label: string, disabled: boolean, onClick: () => void) => (
    <button type="button" aria-label={label} className="grid size-8 place-items-center rounded-full text-muted hover:text-accent disabled:opacity-30" disabled={disabled} onClick={onClick}><Trash2 className="size-4" /></button>
  );

  return (
    <div className="grid gap-5">
      <UniversityPicker preset={preset} onChange={pickUniversity} focus="grades" />

      <div className="grid gap-5 lg:grid-cols-[1.5fr_1fr]">
        <div className={panel}>
          <div role="tablist" aria-label="Calculator" className="mb-5 inline-flex flex-wrap rounded-full border border-[var(--line)] p-1">
            {tabBtn("sgpa", "SGPA")}
            {tabBtn("cgpa", "CGPA")}
            {tabBtn("plan", "Target planner")}
          </div>

          {tab === "sgpa" && (
            <div role="tabpanel" id="panel-sgpa" aria-labelledby="tab-sgpa" className="grid gap-3">
              <div className="flex flex-wrap items-center gap-2 text-sm">
                <span className="text-xs text-muted">Enter</span>
                {(["letter", "points"] as const).map((m) => (
                  <button key={m} type="button" aria-pressed={s.mode === m} onClick={() => patch({ mode: m, subjects: s.subjects.map((r) => ({ ...r, grade: "" })) })}
                    className={`chip ${s.mode === m ? "chip-accent" : ""}`}>{m === "letter" ? "Grade letters" : "Grade points"}</button>
                ))}
              </div>
              <div className="hidden grid-cols-[1fr_5.5rem_7rem_2rem] gap-2 px-1 text-xs text-muted sm:grid">
                <span>Subject (optional)</span><span>Credits</span><span>{s.mode === "points" ? "Grade point" : "Grade"}</span><span />
              </div>
              {s.subjects.map((r, i) => (
                <div key={i} className="grid grid-cols-[1fr_5.5rem_7rem_2rem] items-center gap-2">
                  <input className={field} aria-label={`Subject ${i + 1} name`} placeholder={`Subject ${i + 1}`} value={r.name} onChange={(e) => editSubject(i, { name: e.target.value })} />
                  <input className={`${field} tabular-nums`} aria-label={`Subject ${i + 1} credits`} inputMode="decimal" placeholder="3" value={r.credits} onChange={(e) => editSubject(i, { credits: e.target.value })} />
                  {s.mode === "points" ? (
                    <input className={`${field} tabular-nums`} aria-label={`Subject ${i + 1} grade point`} inputMode="decimal" placeholder="0–10" value={r.grade} onChange={(e) => editSubject(i, { grade: e.target.value })} />
                  ) : (
                    <select className={field} aria-label={`Subject ${i + 1} grade`} value={r.grade} onChange={(e) => editSubject(i, { grade: e.target.value })}>
                      <option value="">—</option>
                      {scale.filter((x) => x.grade.trim()).map((x) => <option key={x.grade} value={x.grade}>{x.grade} ({x.points})</option>)}
                    </select>
                  )}
                  {removeBtn(`Remove subject ${i + 1}`, s.subjects.length <= 1, () => patch({ subjects: s.subjects.filter((_, j) => j !== i) }))}
                </div>
              ))}
              <div className="flex flex-wrap gap-2">
                <button type="button" className={smallBtn} onClick={() => patch({ subjects: [...s.subjects, blankSubject()] })}><Plus className="size-3.5" /> Add subject</button>
                <button type="button" className={smallBtn} onClick={() => patch({ subjects: Array.from({ length: 6 }, blankSubject) })}>Clear</button>
              </div>

              {s.mode === "letter" && (
                <details className="mt-2 rounded-xl border border-[var(--line)] p-3">
                  <summary className="cursor-pointer text-sm font-medium">Grade table for {preset.short} <span className="text-muted">(edit to match your grade card)</span></summary>
                  <div className="mt-3 grid gap-2">
                    {scale.map((r, i) => (
                      <div key={i} className="grid grid-cols-[1fr_1fr_2rem] items-center gap-2">
                        <input className={field} aria-label={`Grade ${i + 1} letter`} value={r.grade} onChange={(e) => editScale(i, { grade: e.target.value })} />
                        <input className={`${field} tabular-nums`} aria-label={`Grade ${i + 1} points`} inputMode="decimal" value={r.points} onChange={(e) => editScale(i, { points: e.target.value })} />
                        {removeBtn(`Remove grade ${r.grade || i + 1}`, scale.length <= 1, () => pin({ scale: scale.filter((_, j) => j !== i) }))}
                      </div>
                    ))}
                    <div className="flex flex-wrap gap-2">
                      <button type="button" className={smallBtn} onClick={() => pin({ scale: [...scale, { grade: "", points: "" }] })}><Plus className="size-3.5" /> Add grade</button>
                      <button type="button" className={smallBtn} onClick={() => patch({ scaleFor: "", scale: [] })}>Reset to {preset.short}</button>
                    </div>
                    <p className="text-xs text-muted">Pass mark: grade point {preset.passPoint}. Failed subjects usually count once you clear them; follow your university&apos;s rule.</p>
                  </div>
                </details>
              )}
            </div>
          )}

          {tab === "cgpa" && (
            <div role="tabpanel" id="panel-cgpa" aria-labelledby="tab-cgpa" className="grid gap-3">
              <div className="grid grid-cols-[4.5rem_1fr_1fr_2rem] gap-2 px-1 text-xs text-muted">
                <span>Semester</span><span>SGPA</span><span>Credits</span><span />
              </div>
              {s.semesters.map((r, i) => (
                <div key={i} className="grid grid-cols-[4.5rem_1fr_1fr_2rem] items-center gap-2">
                  <span className="px-1 text-sm text-muted tabular-nums">Sem {i + 1}</span>
                  <input className={`${field} tabular-nums`} aria-label={`Semester ${i + 1} SGPA`} inputMode="decimal" placeholder="8.5" value={r.sgpa} onChange={(e) => editSemester(i, { sgpa: e.target.value })} />
                  <input className={`${field} tabular-nums`} aria-label={`Semester ${i + 1} credits`} inputMode="decimal" placeholder="22" value={r.credits} onChange={(e) => editSemester(i, { credits: e.target.value })} />
                  {removeBtn(`Remove semester ${i + 1}`, s.semesters.length <= 1, () => patch({ semesters: s.semesters.filter((_, j) => j !== i) }))}
                </div>
              ))}
              <div className="flex flex-wrap gap-2">
                <button type="button" className={smallBtn} onClick={() => patch({ semesters: [...s.semesters, blankSemester()] })}><Plus className="size-3.5" /> Add semester</button>
                <button type="button" className={smallBtn} disabled={sgpa.value === null} onClick={useSgpa}>Use SGPA from the SGPA tab</button>
                <button type="button" className={smallBtn} onClick={() => patch({ semesters: Array.from({ length: 8 }, blankSemester) })}>Clear</button>
              </div>
              <p className="text-xs text-muted">CGPA is credit-weighted: a 26-credit semester counts more than an 18-credit one. If your university prints only SGPAs, use each semester&apos;s total credits from the grade card.</p>
            </div>
          )}

          {tab === "plan" && (
            <div role="tabpanel" id="panel-plan" aria-labelledby="tab-plan" className="grid gap-3">
              <p className="text-sm text-ink/80">What SGPA do you need in the remaining semesters to finish with a target CGPA?</p>
              <div className="grid grid-cols-2 gap-3">
                <label className={labelCls}>Target CGPA
                  <input className={`${field} tabular-nums`} inputMode="decimal" placeholder="8.0" value={P.target} onChange={(e) => patch({ plan: { ...P, target: e.target.value } })} />
                </label>
                <label className={labelCls}>Current CGPA
                  <input className={`${field} tabular-nums`} inputMode="decimal" placeholder={cgpa.value !== null ? fmt(cgpa.value) : "7.2"} value={P.current} onChange={(e) => patch({ plan: { ...P, current: e.target.value } })} />
                </label>
                <label className={labelCls}>Credits completed
                  <input className={`${field} tabular-nums`} inputMode="decimal" placeholder={cgpa.credits ? String(cgpa.credits) : "120"} value={P.done} onChange={(e) => patch({ plan: { ...P, done: e.target.value } })} />
                </label>
                <label className={labelCls}>Credits remaining
                  <input className={`${field} tabular-nums`} inputMode="decimal" placeholder="40" value={P.left} onChange={(e) => patch({ plan: { ...P, left: e.target.value } })} />
                </label>
              </div>
              <p className="text-xs text-muted">Current CGPA and credits fill in from the CGPA tab when left empty.</p>
            </div>
          )}

          {tab !== "plan" && shown.invalid > 0 && (
            <p className="mt-3 text-xs text-accent">
              {shown.invalid} row{shown.invalid > 1 ? "s" : ""} skipped: credits must be above 0 and {tab === "sgpa" ? "grade points" : "SGPA"} between 0 and 10.
            </p>
          )}
        </div>

        <div className="grid content-start gap-4">
          {tab === "plan" ? (
            <div className={panel} aria-live="polite">
              <p className="label">SGPA needed in each remaining semester</p>
              <p className={`${bigNumber} mt-2`}>{needed !== null ? fmt(Math.max(0, needed)) : "—"}</p>
              {needed !== null && (
                <p className={`mt-3 text-sm ${needed > 10 ? "text-accent" : "text-ink/80"}`}>
                  {needed > 10 ? `Not reachable: you would need ${fmt(needed)}, above the maximum of 10. Aim for ${fmt((curr * done + 10 * left) / (done + left))}, the best possible.`
                    : needed <= 0 ? "You are already there, even with low grades ahead (as long as you pass)."
                    : needed > 9 ? "Possible, but it needs near-perfect grades every semester."
                    : `Average ${fmt(needed)} or more across the remaining ${short(left)} credits.`}
                </p>
              )}
              {needed !== null && <p className="mt-2 font-mono text-xs text-muted">({short(target)} × {short(done + left)} − {short(curr)} × {short(done)}) ÷ {short(left)}</p>}
              {needed === null && <p className="mt-3 text-sm text-muted">Enter a target, credits remaining and your current CGPA.</p>}
            </div>
          ) : (
            <div className={panel} aria-live="polite">
              <p className="label">{tab === "sgpa" ? "Your SGPA" : "Your CGPA"}</p>
              <p className={`${bigNumber} mt-2`}>{shown.value !== null ? fmt(shown.value) : "—"}</p>
              <p className="mt-1 text-sm text-muted tabular-nums">Total credits: {short(shown.credits || 0)}</p>
              {pct !== null && <p className="mt-4 text-lg tabular-nums">≈ <span className="font-semibold">{fmt(pct)}%</span> <span className="text-sm text-muted">({formulaId === "custom" ? `× ${s.multiplier}` : formula?.label})</span></p>}
              {shown.value !== null && pct === null && formula && !formula.fn && <p className="mt-4 text-sm text-ink/80">{formula.text}</p>}
              {shown.value === null && <p className="mt-3 text-sm text-muted">Enter credits and {tab === "sgpa" ? "grades" : "SGPAs"} to see the result.</p>}
              {shown.value !== null && (
                <button type="button" className={`${smallBtn} mt-4`} aria-expanded={s.working} onClick={() => patch({ working: !s.working })}>{s.working ? "Hide working" : "Show working"}</button>
              )}
              {s.working && <Working calc={shown} what={tab === "sgpa" ? "SGPA" : "CGPA"} />}
            </div>
          )}

          <div className={`${panel} grid gap-3`}>
            <label className={labelCls}>Percentage formula
              <select className={field} value={formulaId} onChange={(e) => pin({ formula: e.target.value })}>
                {preset.formulas.map((f) => <option key={f.id} value={f.id}>{f.label}</option>)}
                <option value="custom">Custom multiplier</option>
              </select>
            </label>
            {formulaId === "custom" ? (
              <label className={labelCls}>CGPA ×
                <input className={`${field} tabular-nums`} inputMode="decimal" value={s.multiplier} onChange={(e) => patch({ multiplier: e.target.value })} />
              </label>
            ) : formula && (
              <>
                <p className="text-sm leading-relaxed text-ink/80">{formula.text}</p>
                <ConfidenceBadge level={formula.confidence} />
              </>
            )}
            {preset.gpaNote && <p className="text-xs leading-relaxed text-muted">{preset.gpaNote}</p>}
          </div>
        </div>
      </div>
    </div>
  );
}
