"use client";
import { useCallback, useRef, useState } from "react";
import { ArrowDown, ArrowUp, ChevronDown, Copy, FileText, FolderOpen, Loader2, Plus, Trash2, Upload, Wand2, X } from "lucide-react";
import MediaPicker, { invalidateMedia, type MediaFile } from "./MediaPicker";

// A recursive form that edits any JSON value. The field type is inferred from the
// value and its key, so new fields in content/site.json appear here automatically.

type Json = string | number | boolean | null | Json[] | { [k: string]: Json };
type Obj = { [k: string]: Json };

// Any key containing one of these words is an image / file slot (portraitMono, ogImage, coverImage…).
const MEDIA_WORDS = /(image|logo|portrait|cover|photo|avatar|icon|banner|ogimage)/i;
// …except descriptive siblings like imageAlt or coverCaption.
const NOT_MEDIA = /(alt|caption|credit|label|title|text|color|colour|size|width|height|position|fit)$/i;
/** Fields that take one of a fixed set of values get a dropdown. */
const CHOICES: Record<string, string[]> = {
  visual: ["crystal", "globe", "avatar"],
  photo: ["card", "chip", "none"],
  font: ["Inter", "Urbanist", "Space Grotesk", "Poppins", "Geist"],
  defaultMode: ["system", "dark", "light"],
  activeKit: ["Ember Studio", "Sandstone", "Renewal", "Golden Hour", "Midnight", "rotate"],
  medal: ["gold", "silver", "bronze", "podium", "honour"],
  symbol: ["discover", "prototype", "data", "deploy", "measure", "learn"],
};

export const isMediaKey = (key: string) => /^cv$/i.test(key) || (MEDIA_WORDS.test(key) && !NOT_MEDIA.test(key));

const LONG_KEYS = /^(summary|description|intro|answer|text|a|excerpt|greeting|fallback|paragraph|seoDescription|subtitle)$/i;
const COLOR_KEYS = /^(accent|accent2|color|onAccent|accentLight|onAccentLight|darkBg|darkSurface|darkInk|lightBg|lightSurface|lightInk)$/i;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export const pretty = (key: string) =>
  key.replace(/([a-z])([A-Z])/g, "$1 $2").replace(/^./, (c) => c.toUpperCase()).replace(/\bUrl\b/, "URL").replace(/\bCv\b/, "CV").replace(/\bSeo\b/, "SEO").replace(/\bOg\b/, "OG");

export const slugify = (s: string) =>
  s.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/&/g, " and ").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80);

const today = () => new Date().toISOString().slice(0, 10);

// Full item shapes for lists that may start empty, so "Add" gives every field.
const TEMPLATES: Record<string, () => Json> = {
  caseStudies: () => ({
    slug: "", title: "", summary: "", client: "", role: "", period: "", cover: "",
    tags: [], stack: [], metrics: [{ value: "", label: "" }], body: "", links: [{ label: "", url: "" }],
    published: false, featured: false, seoTitle: "", seoDescription: "",
  }),
  blog: () => ({ slug: "", title: "", summary: "", date: today(), cover: "", tags: [], body: "", published: false, seoTitle: "", seoDescription: "" }),
  metrics: () => ({ value: "", label: "" }),
  links: () => ({ label: "", url: "" }),
};

function blankLike(v: Json): Json {
  if (typeof v === "string") return "";
  if (typeof v === "number") return 0;
  if (typeof v === "boolean") return false;
  if (Array.isArray(v)) return [];
  if (v && typeof v === "object") return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, blankLike(x)]));
  return null;
}

function newItem(name: string, items: Json[]): Json {
  const tpl = TEMPLATES[name]?.();
  const fromFirst = items[0] !== undefined ? blankLike(items[0]) : undefined;
  if (tpl && typeof tpl === "object" && !Array.isArray(tpl) && fromFirst && typeof fromFirst === "object" && !Array.isArray(fromFirst)) {
    return { ...fromFirst, ...tpl };
  }
  return tpl ?? fromFirst ?? { title: "" };
}

function itemTitle(v: Json, i: number) {
  if (v && typeof v === "object" && !Array.isArray(v)) {
    for (const k of ["title", "name", "role", "label", "q", "group", "degree", "caption", "id"]) {
      const x = (v as Obj)[k];
      if (typeof x === "string" && x) return x;
    }
    const first = Object.values(v).find((x) => typeof x === "string" && x);
    if (typeof first === "string") return first.slice(0, 60);
  }
  if (typeof v === "string" && v) return v.slice(0, 60);
  return `Item ${i + 1}`;
}

const input = "w-full rounded-xl border border-black/10 bg-white px-3 py-2 text-sm outline-none transition focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent)]/20";
const smallBtn = "inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs disabled:opacity-50";

function MediaInput({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const ref = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [fresh, setFresh] = useState<Record<string, string>>({});
  const [picking, setPicking] = useState(false);
  const [over, setOver] = useState(false);
  const closePicker = useCallback(() => setPicking(false), []);

  async function upload(file: File) {
    setBusy(true);
    setErr("");
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const json = await res.json().catch(() => ({ error: `Upload failed (${res.status})` }));
      if (!res.ok) return setErr(json.error || "Upload failed");
      setFresh((f) => ({ ...f, [json.url]: json.preview }));
      invalidateMedia();
      onChange(json.url);
    } catch {
      setErr("Upload failed: network error");
    } finally {
      setBusy(false);
    }
  }
  function pick(f: MediaFile) {
    if (f.preview && f.preview !== f.url) setFresh((x) => ({ ...x, [f.url]: f.preview }));
    onChange(f.url);
    setPicking(false);
  }
  const isPdf = /\.pdf($|\?)/i.test(value);
  return (
    <div
      className={`flex items-start gap-3 rounded-xl transition ${over ? "bg-[var(--accent)]/10 ring-2 ring-[var(--accent)]/40" : ""}`}
      onDragOver={(e) => { if (e.dataTransfer.types.includes("Files")) { e.preventDefault(); setOver(true); } }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => { e.preventDefault(); setOver(false); const f = e.dataTransfer.files?.[0]; if (f) upload(f); }}
    >
      <div className="grid size-16 shrink-0 place-items-center overflow-hidden rounded-xl border border-black/10 bg-[repeating-conic-gradient(#eee_0_25%,#fff_0_50%)] bg-[length:12px_12px]">
        {value && !isPdf ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={fresh[value] || value} alt="" className="size-full object-cover" />
        ) : isPdf ? (
          <span className="flex flex-col items-center text-red-600"><FileText className="size-6" /><span className="text-[9px] font-bold">PDF</span></span>
        ) : (
          <span className="text-[10px] text-black/40">none</span>
        )}
      </div>
      <div className="min-w-0 flex-1 space-y-1.5">
        <input className={input} value={value} onChange={(e) => onChange(e.target.value)} placeholder="/media/… or https://… (or drop a file here)" aria-label="File URL" />
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" onClick={() => ref.current?.click()} disabled={busy} className={`${smallBtn} bg-black text-white`}>
            {busy ? <Loader2 className="size-3.5 animate-spin" /> : <Upload className="size-3.5" />} Upload
          </button>
          <button type="button" onClick={() => setPicking(true)} className={`${smallBtn} border border-black/10 bg-white`}>
            <FolderOpen className="size-3.5" /> Pick
          </button>
          {value && <a href={fresh[value] || value} target="_blank" rel="noopener noreferrer" className="text-xs text-black/50 underline-offset-2 hover:underline">Open</a>}
          {value && <button type="button" onClick={() => onChange("")} className="text-xs text-black/50 hover:text-red-600">Clear</button>}
          {err && <span className="text-xs text-red-600">{err}</span>}
        </div>
        <input ref={ref} type="file" accept="image/*,.svg,.ico,.avif,.pdf" hidden onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ""; if (f) upload(f); }} />
      </div>
      {picking && <MediaPicker current={value} onPick={pick} onClose={closePicker} />}
    </div>
  );
}

function MediaList({ name, items, onChange }: { name: string; items: string[]; onChange: (v: Json) => void }) {
  const move = (i: number, d: number) => {
    const j = i + d;
    if (j < 0 || j >= items.length) return;
    const next = [...items];
    [next[i], next[j]] = [next[j], next[i]];
    onChange(next);
  };
  return (
    <div>
      <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-black/55">{pretty(name)} · {items.length}</span>
      <div className="space-y-2">
        {items.map((url, i) => (
          <div key={i} className="flex items-start gap-1 rounded-2xl border border-black/10 bg-white/70 p-2">
            <div className="min-w-0 flex-1"><MediaInput value={url} onChange={(v) => onChange(items.map((x, k) => (k === i ? v : x)))} /></div>
            <div className="flex flex-col">
              <IconBtn label={`Move image ${i + 1} up`} onClick={() => move(i, -1)}><ArrowUp className="size-3.5" /></IconBtn>
              <IconBtn label={`Move image ${i + 1} down`} onClick={() => move(i, 1)}><ArrowDown className="size-3.5" /></IconBtn>
              <IconBtn label={`Remove image ${i + 1}`} danger onClick={() => onChange(items.filter((_, k) => k !== i))}><X className="size-3.5" /></IconBtn>
            </div>
          </div>
        ))}
      </div>
      <button type="button" onClick={() => onChange([...items, ""])} className="mt-2 inline-flex items-center gap-1.5 rounded-xl border border-dashed border-black/20 px-3 py-2 text-sm text-black/60 transition hover:border-[var(--accent)] hover:text-[var(--accent)]">
        <Plus className="size-4" /> Add image
      </button>
    </div>
  );
}

export default function Field({ name, value, onChange, depth = 0, sibling }: { name: string; value: Json; onChange: (v: Json) => void; depth?: number; sibling?: Obj }) {
  const label = <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-black/55">{pretty(name)}</span>;

  if (typeof value === "boolean") {
    return (
      <div className="flex items-center justify-between gap-3 rounded-xl border border-black/10 bg-white px-3 py-2.5">
        <span className="text-sm font-medium">{pretty(name)}</span>
        <button type="button" role="switch" aria-checked={value} aria-label={pretty(name)} onClick={() => onChange(!value)}
          className={`relative h-6 w-11 shrink-0 rounded-full transition ${value ? "bg-[var(--accent)]" : "bg-black/20"}`}>
          <span className={`absolute top-0.5 size-5 rounded-full bg-white shadow transition ${value ? "left-[22px]" : "left-0.5"}`} />
        </button>
      </div>
    );
  }

  if (typeof value === "number") {
    return <label className="block">{label}<input type="number" className={input} value={value} onChange={(e) => onChange(e.target.value === "" ? 0 : Number(e.target.value))} /></label>;
  }

  if (typeof value === "string") {
    const choices = CHOICES[name];
    if (choices) {
      return (
        <label className="block">{label}
          <select className={input} value={value} onChange={(e) => onChange(e.target.value)}>
            {!choices.includes(value) && <option value={value}>{value || "(none)"}</option>}
            {choices.map((o) => <option key={o} value={o}>{o}</option>)}
          </select>
        </label>
      );
    }
    if (isMediaKey(name)) return <div>{label}<MediaInput value={value} onChange={onChange} /></div>;
    if (COLOR_KEYS.test(name)) {
      return (
        <label className="block">{label}
          <span className="flex gap-2">
            <input type="color" aria-label={`${pretty(name)} picker`} value={/^#[0-9a-f]{6}$/i.test(value) ? value : "#000000"} onChange={(e) => onChange(e.target.value)} className="h-10 w-14 cursor-pointer rounded-lg border border-black/10 bg-white p-1" />
            <input className={input} value={value} onChange={(e) => onChange(e.target.value)} />
          </span>
        </label>
      );
    }
    if (/date$/i.test(name) && DATE_RE.test(value)) {
      return <label className="block">{label}<input type="date" className={input} value={value} onChange={(e) => onChange(e.target.value)} /></label>;
    }
    if (name === "slug") {
      const title = typeof sibling?.title === "string" ? sibling.title : typeof sibling?.name === "string" ? sibling.name : "";
      const bad = value !== "" && value !== slugify(value);
      return (
        <label className="block">{label}
          <span className="flex gap-2">
            <input className={`${input} font-mono`} value={value} onChange={(e) => onChange(e.target.value)} placeholder="my-page-url" />
            <button type="button" disabled={!title} onClick={() => onChange(slugify(title))} title="Make the slug from the title"
              className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-black/10 bg-white px-3 text-xs disabled:opacity-40">
              <Wand2 className="size-3.5" /> From title
            </button>
          </span>
          {bad && <span className="mt-1 block text-[11px] text-amber-700">Use lowercase letters, numbers and hyphens only (suggested: {slugify(value) || "…"}).</span>}
        </label>
      );
    }
    if (name === "body") {
      return (
        <label className="block">{label}
          <textarea className={`${input} min-h-[340px] resize-y font-mono text-[13px] leading-relaxed`} value={value} onChange={(e) => onChange(e.target.value)} spellCheck />
          <span className="mt-1 block text-[11px] text-black/45">## Heading · - bullet · blank line = new paragraph · {value.trim() ? value.trim().split(/\s+/).length : 0} words</span>
        </label>
      );
    }
    const long = LONG_KEYS.test(name) || value.length > 90;
    return (
      <label className="block">{label}
        {long ? (
          <textarea className={`${input} min-h-[96px] resize-y leading-relaxed`} value={value} onChange={(e) => onChange(e.target.value)} />
        ) : (
          <input className={input} value={value} onChange={(e) => onChange(e.target.value)} />
        )}
        {/^seoTitle$/i.test(name) && <Counter n={value.length} max={60} />}
        {/^seoDescription$/i.test(name) && <Counter n={value.length} max={160} />}
      </label>
    );
  }

  if (Array.isArray(value)) {
    if (/^images$/i.test(name) && value.every((x) => typeof x === "string")) {
      return <MediaList name={name} items={value as string[]} onChange={onChange} />;
    }
    const primitive = value.length === 0 ? isPrimitiveListName(name) : value.every((x) => typeof x !== "object" || x === null);
    if (primitive) {
      return (
        <label className="block">{label}
          <textarea className={`${input} min-h-[96px] resize-y font-mono text-[13px]`} value={(value as Json[]).join("\n")}
            onChange={(e) => onChange(e.target.value.split("\n"))}
            onBlur={(e) => onChange(e.target.value.split("\n").map((s) => s.trim()).filter(Boolean))} />
          <span className="mt-1 block text-[11px] text-black/45">One item per line</span>
        </label>
      );
    }
    return <ObjectList name={name} items={value} onChange={onChange} depth={depth} />;
  }

  if (value && typeof value === "object") {
    return (
      <fieldset className={depth > 0 ? "space-y-3" : "space-y-4"}>
        {depth > 0 && name && <legend className="mb-2 text-xs font-semibold uppercase tracking-wide text-black/55">{pretty(name)}</legend>}
        <div className="grid gap-3 md:grid-cols-2">
          {Object.entries(value).map(([k, v]) => {
            const wide = (typeof v === "string" && (LONG_KEYS.test(k) || k === "body" || v.length > 90 || isMediaKey(k))) || (typeof v === "object" && v !== null);
            return (
              <div key={k} className={wide ? "md:col-span-2" : ""}>
                <Field name={k} value={v} depth={depth + 1} sibling={value} onChange={(nv) => onChange({ ...value, [k]: nv })} />
              </div>
            );
          })}
        </div>
      </fieldset>
    );
  }
  return null;
}

function Counter({ n, max }: { n: number; max: number }) {
  return <span className={`mt-1 block text-[11px] ${n > max ? "text-amber-700" : "text-black/45"}`}>{n}/{max} characters{n === 0 ? " · empty uses the default" : ""}</span>;
}

function isPrimitiveListName(name: string) {
  return /^(points|tags|items|keywords|paragraphs|focus|taglines|suggestions|hideRepos|stack|images|highlights|bullets)$/i.test(name);
}

function ObjectList({ name, items, onChange, depth }: { name: string; items: Json[]; onChange: (v: Json) => void; depth: number }) {
  const [openIdx, setOpenIdx] = useState<number | null>(items.length <= 1 ? 0 : null);
  const move = (i: number, d: number) => {
    const j = i + d;
    if (j < 0 || j >= items.length) return;
    const next = [...items];
    [next[i], next[j]] = [next[j], next[i]];
    onChange(next);
    setOpenIdx(j);
  };
  const add = () => {
    onChange([...items, newItem(name, items)]);
    setOpenIdx(items.length);
  };
  return (
    <div>
      {depth > 0 && <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-black/55">{pretty(name)} · {items.length}</span>}
      <div className="space-y-2">
        {items.map((it, i) => {
          const open = openIdx === i;
          const draft = it && typeof it === "object" && !Array.isArray(it) && (it as Obj).published === false;
          return (
            <div key={i} className={`rounded-2xl border bg-white/70 transition ${open ? "border-[var(--accent)]/40 shadow-sm" : "border-black/10"}`}>
              <div className="flex items-center gap-1 p-2 pl-3">
                <button type="button" aria-expanded={open} onClick={() => setOpenIdx(open ? null : i)} className="flex min-w-0 flex-1 items-center gap-2 text-left text-sm font-medium">
                  <ChevronDown className={`size-4 shrink-0 transition ${open ? "" : "-rotate-90"}`} />
                  <span className="truncate">{itemTitle(it, i)}</span>
                  {draft && <span className="shrink-0 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold uppercase text-amber-800">Draft</span>}
                </button>
                <IconBtn label="Move up" onClick={() => move(i, -1)}><ArrowUp className="size-3.5" /></IconBtn>
                <IconBtn label="Move down" onClick={() => move(i, 1)}><ArrowDown className="size-3.5" /></IconBtn>
                <IconBtn label="Duplicate" onClick={() => { const n = [...items]; n.splice(i + 1, 0, structuredClone(it)); onChange(n); setOpenIdx(i + 1); }}><Copy className="size-3.5" /></IconBtn>
                <IconBtn label="Delete" danger onClick={() => { if (confirm(`Delete "${itemTitle(it, i)}"?`)) { onChange(items.filter((_, k) => k !== i)); setOpenIdx(null); } }}><Trash2 className="size-3.5" /></IconBtn>
              </div>
              {open && (
                <div className="border-t border-black/5 p-3">
                  <Field name="" value={it} depth={depth + 1} onChange={(nv) => onChange(items.map((x, k) => (k === i ? nv : x)))} />
                </div>
              )}
            </div>
          );
        })}
      </div>
      <button type="button" onClick={add} className="mt-2 inline-flex items-center gap-1.5 rounded-xl border border-dashed border-black/20 px-3 py-2 text-sm text-black/60 transition hover:border-[var(--accent)] hover:text-[var(--accent)]">
        <Plus className="size-4" /> Add {singular(name)}
      </button>
    </div>
  );
}

function singular(name: string) {
  const p = pretty(name).toLowerCase();
  if (!p) return "item";
  if (/studies$/.test(p)) return p.replace(/studies$/, "study");
  if (p === "blog") return "post";
  return p.replace(/ies$/, "y").replace(/s$/, "");
}

function IconBtn({ children, label, onClick, danger }: { children: React.ReactNode; label: string; onClick: () => void; danger?: boolean }) {
  return (
    <button type="button" title={label} aria-label={label} onClick={onClick}
      className={`grid size-7 shrink-0 place-items-center rounded-lg text-black/45 transition hover:bg-black/5 ${danger ? "hover:text-red-600" : "hover:text-black"}`}>
      {children}
    </button>
  );
}
