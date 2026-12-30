"use client";
import { track } from "@/components/site/Analytics";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ArrowDown, ArrowUp, ChevronDown, Download, Eye, FileJson, FileUp, Plus, RotateCcw, Sparkles, Trash2, X } from "lucide-react";
import { blankResume, emptyEntry, normalizeResume, sampleResume, type ResumeData, type ResumeEntry } from "@/lib/resumeData";
import { STORAGE } from "@/lib/studentKit";
import { useLocal } from "@/components/kit/useLocal";
import { field, labelCls, panel, smallBtn } from "@/components/kit/ui";
import ResumeSheet from "@/components/kit/ResumeSheet";

type ListKey = "education" | "experience" | "projects";
type SectionKey = ResumeData["order"][number];

const A4_WIDTH = 794; // px at 96 dpi

const LIST_LABELS: Record<ListKey, { item: string; title: string; org: string; location?: string; period: string; extra: string; add: string }> = {
  education: { item: "Education", title: "Degree", org: "School or college", location: "City", period: "Years", extra: "CGPA or %", add: "Add education" },
  experience: { item: "Role", title: "Role", org: "Company", location: "Location", period: "Dates", extra: "Team or note (optional)", add: "Add experience" },
  projects: { item: "Project", title: "Project", org: "Tech used", period: "Year", extra: "Link", add: "Add project" },
};

const SECTION_NAMES: Record<SectionKey, string> = {
  summary: "Summary", education: "Education", experience: "Experience", projects: "Projects", skills: "Skills", extras: "Extras",
};

// Print only the hidden full-size copy appended to <body>, so the page flows from the top over as many pages as it needs.
const PRINT_CSS = `#rb-print{display:none}
@media print{@page{size:A4;margin:12mm}html,body{background:#fff!important}body>*:not(#rb-print){display:none!important}#rb-print{display:block!important}#rb-sheet{box-shadow:none!important;transform:none!important;margin:0!important;padding:0!important;width:100%!important}}`;

function move<T>(list: T[], i: number, d: -1 | 1): T[] {
  const j = i + d;
  if (j < 0 || j >= list.length) return list;
  const next = [...list];
  [next[i], next[j]] = [next[j], next[i]];
  return next;
}

const str = (v: unknown) => (typeof v === "string" ? v : "");
const strs = (v: unknown) => (Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : []);
const toEntry = (v: unknown): ResumeEntry => {
  const o = (v && typeof v === "object" ? v : {}) as Record<string, unknown>;
  return { ...emptyEntry(), title: str(o.title), org: str(o.org), location: str(o.location), period: str(o.period), extra: str(o.extra), bullets: strs(o.bullets) };
};

/** Loose validation: keep what looks right, fill the rest from a blank résumé. */
function fromJson(raw: unknown): ResumeData | null {
  if (!raw || typeof raw !== "object") return null;
  const o = raw as Record<string, unknown>;
  const b = blankResume();
  const pairs = <K extends string, V extends string>(v: unknown, k: K, val: V) =>
    Array.isArray(v) ? v.filter((x) => x && typeof x === "object").map((x) => ({ [k]: str((x as Record<string, unknown>)[k]), [val]: str((x as Record<string, unknown>)[val]) }) as Record<K | V, string>) : null;
  const order = strs(o.order).filter((k): k is SectionKey => k in SECTION_NAMES);
  return {
    name: str(o.name), headline: str(o.headline), email: str(o.email), phone: str(o.phone), location: str(o.location), summary: str(o.summary),
    links: pairs(o.links, "label", "url") ?? b.links,
    education: Array.isArray(o.education) ? o.education.map(toEntry) : b.education,
    experience: Array.isArray(o.experience) ? o.experience.map(toEntry) : b.experience,
    projects: Array.isArray(o.projects) ? o.projects.map(toEntry) : b.projects,
    skills: pairs(o.skills, "label", "value") ?? b.skills,
    extras: Array.isArray(o.extras)
      ? o.extras.filter((x) => x && typeof x === "object").map((x) => ({ heading: str((x as Record<string, unknown>).heading), lines: strs((x as Record<string, unknown>).lines) }))
      : b.extras,
    order: order.length === b.order.length && new Set(order).size === order.length ? order : b.order,
    template: o.template === "modern" ? "modern" : "classic",
    font: o.font === "serif" ? "serif" : "sans",
  };
}

function Group({ title, open, onToggle, children }: { title: string; open: boolean; onToggle: () => void; children: React.ReactNode }) {
  const id = useId();
  return (
    <section className={panel}>
      <h3>
        <button type="button" aria-expanded={open} aria-controls={id} onClick={onToggle} className="flex w-full items-center justify-between gap-3 text-left text-sm font-semibold">
          {title}
          <ChevronDown className={`size-4 shrink-0 text-muted transition ${open ? "rotate-180" : ""}`} aria-hidden />
        </button>
      </h3>
      <div id={id} hidden={!open} className="mt-4 grid gap-3">{children}</div>
    </section>
  );
}

function IconBtn({ label, onClick, children, disabled }: { label: string; onClick: () => void; children: React.ReactNode; disabled?: boolean }) {
  return (
    <button type="button" aria-label={label} title={label} onClick={onClick} disabled={disabled}
      className="grid size-7 place-items-center rounded-full border border-[var(--line)] text-ink/70 transition hover:border-accent hover:text-ink disabled:opacity-30">
      {children}
    </button>
  );
}

function Text({ label, value, onChange, className = "", ...rest }: { label: string; value: string; onChange: (v: string) => void; className?: string } & Omit<React.InputHTMLAttributes<HTMLInputElement>, "value" | "onChange">) {
  return (
    <label className={`${labelCls} ${className}`}>
      {label}
      <input className={field} value={value} onChange={(e) => onChange(e.target.value)} {...rest} />
    </label>
  );
}

function EntriesEditor({ kind, list, onChange }: { kind: ListKey; list: ResumeEntry[]; onChange: (l: ResumeEntry[]) => void }) {
  const L = LIST_LABELS[kind];
  const set = (i: number, patch: Partial<ResumeEntry>) => onChange(list.map((e, j) => (j === i ? { ...e, ...patch } : e)));
  return (
    <>
      {kind === "experience" && (
        <p className="rounded-xl border border-dashed border-[var(--line)] px-3 py-2 text-xs text-muted">
          <Sparkles className="mr-1 inline size-3.5 text-accent" aria-hidden />
          Bullet tip: action verb + what you did + result with a number. &ldquo;Built a Power BI dashboard that cut reporting time by 80%.&rdquo;
        </p>
      )}
      {list.map((e, i) => (
        <div key={i} className="grid gap-3 rounded-2xl border border-[var(--line)] p-3">
          <div className="flex items-center justify-between gap-2">
            <p className="label">{L.item} {i + 1}</p>
            <div className="flex gap-1">
              <IconBtn label={`Move ${L.item.toLowerCase()} ${i + 1} up`} onClick={() => onChange(move(list, i, -1))} disabled={i === 0}><ArrowUp className="size-3.5" /></IconBtn>
              <IconBtn label={`Move ${L.item.toLowerCase()} ${i + 1} down`} onClick={() => onChange(move(list, i, 1))} disabled={i === list.length - 1}><ArrowDown className="size-3.5" /></IconBtn>
              <IconBtn label={`Remove ${L.item.toLowerCase()} ${i + 1}`} onClick={() => onChange(list.filter((_, j) => j !== i))}><Trash2 className="size-3.5" /></IconBtn>
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <Text label={L.title} value={e.title} onChange={(v) => set(i, { title: v })} />
            <Text label={L.org} value={e.org} onChange={(v) => set(i, { org: v })} />
            {L.location && <Text label={L.location} value={e.location} onChange={(v) => set(i, { location: v })} />}
            <Text label={L.period} value={e.period} onChange={(v) => set(i, { period: v })} placeholder={kind === "experience" ? "Jun 2025 – Aug 2025" : undefined} />
            <Text label={L.extra} value={e.extra} onChange={(v) => set(i, { extra: v })} className={L.location ? "sm:col-span-2" : ""} />
          </div>
          <fieldset className="grid gap-2">
            <legend className="mb-1.5 text-xs font-medium text-ink/80">Bullets</legend>
            {e.bullets.map((b, k) => (
              <div key={k} className="flex items-start gap-2">
                <textarea aria-label={`${L.item} ${i + 1}, bullet ${k + 1}`} rows={2} className={`${field} resize-y`} value={b}
                  onChange={(ev) => set(i, { bullets: e.bullets.map((x, m) => (m === k ? ev.target.value : x)) })} />
                <IconBtn label={`Remove bullet ${k + 1}`} onClick={() => set(i, { bullets: e.bullets.filter((_, m) => m !== k) })}><X className="size-3.5" /></IconBtn>
              </div>
            ))}
            <button type="button" className={`${smallBtn} w-fit`} onClick={() => set(i, { bullets: [...e.bullets, ""] })}><Plus className="size-3.5" /> Add bullet</button>
          </fieldset>
        </div>
      ))}
      <button type="button" className={`${smallBtn} w-fit`} onClick={() => onChange([...list, emptyEntry()])}><Plus className="size-3.5" /> {L.add}</button>
    </>
  );
}

export default function ResumeBuilder() {
  const [saved, setR, loaded] = useLocal<ResumeData>(STORAGE.resume, sampleResume());
  // Older saves have no template field: fill anything missing from a blank résumé (classic by default).
  const r = useMemo(() => normalizeResume(saved), [saved]);
  const [open, setOpen] = useState<Record<string, boolean>>({ basics: true });
  const [scale, setScale] = useState(0.6);
  const [sheetH, setSheetH] = useState(1123);
  const [note, setNote] = useState("");
  const wrapRef = useRef<HTMLDivElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const up = <K extends keyof ResumeData>(k: K, v: ResumeData[K]) => setR((prev) => ({ ...normalizeResume(prev), [k]: v }));
  const toggle = (k: string) => setOpen((o) => ({ ...o, [k]: !o[k] }));

  // Fit the A4 preview to its column.
  useEffect(() => {
    const wrap = wrapRef.current, sheet = sheetRef.current;
    if (!wrap || !sheet) return;
    const ro = new ResizeObserver(() => {
      setScale(Math.min(1, wrap.clientWidth / A4_WIDTH));
      setSheetH(sheet.offsetHeight);
    });
    ro.observe(wrap);
    ro.observe(sheet);
    return () => ro.disconnect();
  }, []);

  const flash = (msg: string) => { setNote(msg); setTimeout(() => setNote(""), 2500); };

  const print = () => {
    const title = document.title;
    document.title = `${r.name.trim() || "Resume"} Resume`;
    track("resume:pdf");
    window.print();
    document.title = title;
  };

  const exportJson = () => {
    track("resume:json");
    const blob = new Blob([JSON.stringify(r, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `${(r.name.trim() || "resume").replace(/[^a-z0-9]+/gi, "-").toLowerCase()}-resume.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };

  const importJson = async (file: File | undefined) => {
    if (!file) return;
    try {
      const next = fromJson(JSON.parse(await file.text()));
      if (!next) throw new Error("bad");
      setR(next);
      flash("Imported.");
    } catch {
      flash("That file isn't a résumé backup from this tool.");
    }
    if (fileRef.current) fileRef.current.value = "";
  };

  return (
    <div>
      <style>{PRINT_CSS}</style>
      {loaded && createPortal(<div id="rb-print" aria-hidden><ResumeSheet r={r} id="rb-sheet" print /></div>, document.body)}

      <div className="glass mb-5 flex flex-wrap items-center gap-2 !rounded-full p-1.5" role="toolbar" aria-label="Résumé actions">
        <button type="button" className="btn btn-accent !py-1.5 text-sm" onClick={print}><Download className="size-4" /> Download PDF</button>
        <button type="button" className={smallBtn} onClick={() => setR(sampleResume())}><Sparkles className="size-3.5" /> Load sample</button>
        <button type="button" className={smallBtn} onClick={() => { if (confirm("Clear the whole résumé? This can't be undone (export a JSON backup first if you need it).")) setR(blankResume()); }}><RotateCcw className="size-3.5" /> Clear</button>
        <button type="button" className={smallBtn} onClick={exportJson}><FileJson className="size-3.5" /> Export JSON</button>
        <button type="button" className={smallBtn} onClick={() => fileRef.current?.click()}><FileUp className="size-3.5" /> Import JSON</button>
        <input ref={fileRef} type="file" accept="application/json,.json" className="hidden" aria-label="Import a résumé JSON backup" onChange={(e) => importJson(e.target.files?.[0])} />
        <a href="#rb-preview" className={`${smallBtn} lg:hidden`}><Eye className="size-3.5" /> Preview</a>
        <p className="ml-auto px-3 text-xs text-muted" aria-live="polite">{note || "Saved in this browser only"}</p>
      </div>

      <fieldset className="mb-5 flex flex-wrap items-center gap-3">
        <legend className="sr-only">Template</legend>
        <span aria-hidden className="label">Template</span>
        <div className="glass inline-flex !rounded-full p-1">
          {([["classic", "Classic (LaTeX style)"], ["modern", "Modern"]] as const).map(([t, label]) => (
            <label key={t} className={`cursor-pointer rounded-full px-3.5 py-1.5 text-sm transition has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-accent ${r.template === t ? "bg-ink text-[var(--bg)]" : "text-ink/75 hover:text-ink"}`}>
              <input type="radio" name="rb-template" value={t} checked={r.template === t} onChange={() => up("template", t)} className="sr-only" />
              {label}
            </label>
          ))}
        </div>
        <p className="text-xs text-muted">{r.template === "classic" ? "Serif, centred header, ruled headings: the format most engineering CVs use." : "Left-aligned header with a headline; choose sans or serif under Layout."}</p>
      </fieldset>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div className="grid content-start gap-3">
          <Group title="Basics" open={!!open.basics} onToggle={() => toggle("basics")}>
            <div className="grid gap-3 sm:grid-cols-2">
              <Text label="Full name" value={r.name} onChange={(v) => up("name", v)} autoComplete="name" />
              <Text label="Headline (optional)" value={r.headline} onChange={(v) => up("headline", v)} placeholder="CSE student · Data & AI" />
              <Text label="Email" type="email" value={r.email} onChange={(v) => up("email", v)} autoComplete="email" />
              <Text label="Phone" type="tel" value={r.phone} onChange={(v) => up("phone", v)} autoComplete="tel" />
              <Text label="Location" value={r.location} onChange={(v) => up("location", v)} className="sm:col-span-2" />
            </div>
            {r.links.map((l, i) => (
              <div key={i} className="grid grid-cols-[8rem_minmax(0,1fr)_auto] items-end gap-2">
                <Text label={`Link ${i + 1} name`} value={l.label} onChange={(v) => up("links", r.links.map((x, j) => (j === i ? { ...x, label: v } : x)))} />
                <Text label={`Link ${i + 1} address`} value={l.url} placeholder="linkedin.com/in/you" onChange={(v) => up("links", r.links.map((x, j) => (j === i ? { ...x, url: v } : x)))} />
                <div className="pb-1.5"><IconBtn label={`Remove link ${i + 1}`} onClick={() => up("links", r.links.filter((_, j) => j !== i))}><X className="size-3.5" /></IconBtn></div>
              </div>
            ))}
            <button type="button" className={`${smallBtn} w-fit`} onClick={() => up("links", [...r.links, { label: "", url: "" }])}><Plus className="size-3.5" /> Add link</button>
          </Group>

          <Group title="Summary" open={!!open.summary} onToggle={() => toggle("summary")}>
            <label className={labelCls}>
              Two lines: who you are, your best proof, what you want
              <textarea rows={4} className={`${field} resize-y`} value={r.summary} onChange={(e) => up("summary", e.target.value)} />
            </label>
            <p className={`text-right text-xs tabular-nums ${r.summary.length > 300 ? "text-accent" : "text-muted"}`}>{r.summary.length} / 300 characters</p>
          </Group>

          {(["education", "experience", "projects"] as const).map((k) => (
            <Group key={k} title={`${SECTION_NAMES[k]} (${r[k].length})`} open={!!open[k]} onToggle={() => toggle(k)}>
              <EntriesEditor kind={k} list={r[k]} onChange={(l) => up(k, l)} />
            </Group>
          ))}

          <Group title="Skills" open={!!open.skills} onToggle={() => toggle("skills")}>
            {r.skills.map((s, i) => (
              <div key={i} className="grid grid-cols-[8rem_minmax(0,1fr)_auto] items-end gap-2">
                <Text label={`Group ${i + 1}`} value={s.label} onChange={(v) => up("skills", r.skills.map((x, j) => (j === i ? { ...x, label: v } : x)))} />
                <Text label="Skills, comma separated" value={s.value} onChange={(v) => up("skills", r.skills.map((x, j) => (j === i ? { ...x, value: v } : x)))} />
                <div className="pb-1.5"><IconBtn label={`Remove skill group ${i + 1}`} onClick={() => up("skills", r.skills.filter((_, j) => j !== i))}><X className="size-3.5" /></IconBtn></div>
              </div>
            ))}
            <button type="button" className={`${smallBtn} w-fit`} onClick={() => up("skills", [...r.skills, { label: "", value: "" }])}><Plus className="size-3.5" /> Add skill group</button>
          </Group>

          <Group title="Achievements, certifications & more" open={!!open.extras} onToggle={() => toggle("extras")}>
            {r.extras.map((x, i) => (
              <div key={i} className="grid gap-2 rounded-2xl border border-[var(--line)] p-3">
                <div className="flex items-end gap-2">
                  <Text label={`Section ${i + 1} heading`} value={x.heading} className="flex-1" onChange={(v) => up("extras", r.extras.map((y, j) => (j === i ? { ...y, heading: v } : y)))} />
                  <div className="pb-1.5"><IconBtn label={`Remove section ${i + 1}`} onClick={() => up("extras", r.extras.filter((_, j) => j !== i))}><Trash2 className="size-3.5" /></IconBtn></div>
                </div>
                {x.lines.map((l, k) => (
                  <div key={k} className="flex items-center gap-2">
                    <input aria-label={`${x.heading || `Section ${i + 1}`}, line ${k + 1}`} className={field} value={l}
                      onChange={(e) => up("extras", r.extras.map((y, j) => (j === i ? { ...y, lines: y.lines.map((z, m) => (m === k ? e.target.value : z)) } : y)))} />
                    <IconBtn label={`Remove line ${k + 1}`} onClick={() => up("extras", r.extras.map((y, j) => (j === i ? { ...y, lines: y.lines.filter((_, m) => m !== k) } : y)))}><X className="size-3.5" /></IconBtn>
                  </div>
                ))}
                <button type="button" className={`${smallBtn} w-fit`} onClick={() => up("extras", r.extras.map((y, j) => (j === i ? { ...y, lines: [...y.lines, ""] } : y)))}><Plus className="size-3.5" /> Add line</button>
              </div>
            ))}
            <button type="button" className={`${smallBtn} w-fit`} onClick={() => up("extras", [...r.extras, { heading: "", lines: [""] }])}><Plus className="size-3.5" /> Add section</button>
          </Group>

          <Group title="Layout" open={!!open.layout} onToggle={() => toggle("layout")}>
            <ol className="grid gap-1.5">
              {r.order.map((k, i) => (
                <li key={k} className="flex items-center justify-between rounded-xl border border-[var(--line)] px-3 py-1.5 text-sm">
                  {SECTION_NAMES[k]}
                  <span className="flex gap-1">
                    <IconBtn label={`Move ${SECTION_NAMES[k]} up`} onClick={() => up("order", move(r.order, i, -1))} disabled={i === 0}><ArrowUp className="size-3.5" /></IconBtn>
                    <IconBtn label={`Move ${SECTION_NAMES[k]} down`} onClick={() => up("order", move(r.order, i, 1))} disabled={i === r.order.length - 1}><ArrowDown className="size-3.5" /></IconBtn>
                  </span>
                </li>
              ))}
            </ol>
            {r.template === "modern" && <fieldset className="flex flex-wrap items-center gap-3 text-sm">
              <legend className="mb-1.5 text-xs font-medium text-ink/80">Font</legend>
              {(["sans", "serif"] as const).map((f) => (
                <label key={f} className="flex items-center gap-1.5">
                  <input type="radio" name="rb-font" checked={r.font === f} onChange={() => up("font", f)} className="accent-[var(--accent)]" />
                  {f === "sans" ? "Sans (Arial)" : "Serif (Georgia)"}
                </label>
              ))}
            </fieldset>}
          </Group>
        </div>

        <div id="rb-preview" className="scroll-mt-20 lg:sticky lg:top-20 lg:max-h-[calc(100dvh-6rem)] lg:self-start lg:overflow-y-auto">
          <p className="label mb-2">Live preview · A4</p>
          <div ref={wrapRef} className="w-full overflow-hidden rounded-xl" style={{ height: sheetH * scale }}>
            <div ref={sheetRef} style={{ transform: `scale(${scale})`, transformOrigin: "top left", width: A4_WIDTH }}>
              <ResumeSheet r={r} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
