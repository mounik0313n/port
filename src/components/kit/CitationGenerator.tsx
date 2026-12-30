"use client";
import { track } from "@/components/site/Analytics";
import { useMemo, useState } from "react";
import { ArrowDown, ArrowUp, Check, Copy, Loader2, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { useLocal } from "@/components/kit/useLocal";
import { STORAGE } from "@/lib/studentKit";
import { field, labelCls, panel, smallBtn } from "@/components/kit/ui";
import { STYLES, TYPES, emptyRef, fetchDoi, format, toHtml, toText, type Ref, type Seg, type SourceType, type Style } from "./citations";

type State = { style: Style; list: Ref[]; draft: Ref };
const initial: State = { style: "ieee", list: [], draft: emptyRef() };

type F = keyof Omit<Ref, "id" | "type">;
const LABELS: Record<SourceType, Partial<Record<F, string>>> = {
  journal: { authors: "Authors", title: "Article title", container: "Journal", year: "Year", volume: "Volume", issue: "Issue", pages: "Pages", doi: "DOI", url: "URL (if no DOI)" },
  conference: { authors: "Authors", title: "Paper title", container: "Proceedings / conference name", editors: "Editors (optional)", publisher: "Publisher", place: "Conference location", year: "Year", pages: "Pages", doi: "DOI" },
  book: { authors: "Authors", title: "Book title", publisher: "Publisher", place: "City", year: "Year", doi: "DOI", url: "URL" },
  chapter: { authors: "Chapter authors", title: "Chapter title", container: "Book title", editors: "Editors", publisher: "Publisher", place: "City", year: "Year", pages: "Pages", doi: "DOI" },
  web: { authors: "Authors (or organisation)", title: "Page title", container: "Website name", year: "Year", url: "URL", accessed: "Date accessed" },
};
const MULTI: F[] = ["authors", "editors"];

function Rendered({ segs }: { segs: Seg[] }) {
  return <>{segs.map((s, i) => (s.i ? <em key={i}>{s.t}</em> : <span key={i}>{s.t}</span>))}</>;
}

async function copy(segs: Seg[][], numbered: boolean, rich: boolean) {
  const prefix = (i: number) => (numbered ? `[${i + 1}] ` : "");
  const text = segs.map((s, i) => prefix(i) + toText(s)).join("\n");
  if (rich && typeof ClipboardItem !== "undefined" && navigator.clipboard?.write) {
    const html = segs.map((s, i) => `<p>${prefix(i)}${toHtml(s)}</p>`).join("");
    await navigator.clipboard.write([new ClipboardItem({ "text/html": new Blob([html], { type: "text/html" }), "text/plain": new Blob([text], { type: "text/plain" }) })]);
  } else await navigator.clipboard.writeText(text);
}

export default function CitationGenerator() {
  const [s, set] = useLocal<State>(STORAGE.citations, initial);
  const [doiState, setDoiState] = useState<{ busy: boolean; error: string }>({ busy: false, error: "" });
  const [copied, setCopied] = useState("");
  const patch = (p: Partial<State>) => set((prev) => ({ ...prev, ...p }));
  const d = s.draft;
  const setD = (p: Partial<Ref>) => patch({ draft: { ...d, ...p } });
  const editingIndex = s.list.findIndex((x) => x.id === d.id);
  const preview = format(d, s.style);
  const numbered = s.style === "ieee";

  const shown = useMemo(() => {
    const rows = s.list.map((r, i) => ({ r, i, segs: format(r, s.style) })).filter((x) => x.segs.length);
    return numbered ? rows : [...rows].sort((a, b) => toText(a.segs).localeCompare(toText(b.segs), "en", { sensitivity: "base" }));
  }, [s.list, s.style, numbered]);

  const fetchIt = async () => {
    track("citation:doi");
    setDoiState({ busy: true, error: "" });
    try {
      const data = await fetchDoi(d.doi);
      setD(data);
      setDoiState({ busy: false, error: "" });
    } catch (e) {
      setDoiState({ busy: false, error: e instanceof Error ? e.message : "Lookup failed." });
    }
  };
  const save = () => {
    if (!preview.length) return;
    patch(editingIndex >= 0 ? { list: s.list.map((x) => (x.id === d.id ? d : x)), draft: emptyRef(d.type) } : { list: [...s.list, d], draft: emptyRef(d.type) });
  };
  const move = (i: number, by: number) => {
    const j = i + by; if (j < 0 || j >= s.list.length) return;
    const list = [...s.list]; [list[i], list[j]] = [list[j], list[i]]; patch({ list });
  };
  const doCopy = async (key: string, segs: Seg[][], rich: boolean) => {
    try { await copy(segs, numbered, rich); setCopied(key); setTimeout(() => setCopied(""), 1500); } catch { setCopied("error"); }
  };

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <div className={`${panel} grid content-start gap-3`}>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className={labelCls}>Style<select className={field} value={s.style} onChange={(e) => patch({ style: e.target.value as Style })}>{STYLES.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</select></label>
          <label className={labelCls}>Source type<select className={field} value={d.type} onChange={(e) => setD({ type: e.target.value as SourceType })}>{TYPES.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</select></label>
        </div>
        <div className="flex items-end gap-2">
          <label className={`${labelCls} flex-1`}>DOI<input className={field} value={d.doi} onChange={(e) => setD({ doi: e.target.value })} placeholder="10.1007/…" /></label>
          <button className="btn btn-dark !px-3 !py-2 text-sm" onClick={fetchIt} disabled={!d.doi.trim() || doiState.busy}>{doiState.busy ? <Loader2 className="size-4 animate-spin" /> : <Search className="size-4" />} Fetch</button>
        </div>
        <p className="text-xs text-muted" aria-live="polite">{doiState.error ? <span className="text-accent">{doiState.error}</span> : "Fetch fills the fields from Crossref; only the DOI is sent. Always check the result."}</p>
        {(Object.keys(LABELS[d.type]) as F[]).filter((k) => k !== "doi").map((k) => (
          <label key={k} className={labelCls}>{LABELS[d.type][k]}
            {MULTI.includes(k)
              ? <textarea rows={3} className={field} value={d[k]} onChange={(e) => setD({ [k]: e.target.value })} placeholder="One per line: Last, First M." />
              : <input type={k === "accessed" ? "date" : "text"} className={field} value={d[k]} onChange={(e) => setD({ [k]: e.target.value })} />}
          </label>
        ))}
        <div className="rounded-xl bg-[#fff] p-3 text-sm leading-relaxed text-[#111]" aria-live="polite">
          {preview.length ? <Rendered segs={preview} /> : <span className="text-[#777]">Your reference appears here as you type.</span>}
        </div>
        <div className="flex flex-wrap gap-2">
          <button className="btn btn-accent !py-2 text-sm" onClick={save} disabled={!preview.length}>{editingIndex >= 0 ? <><Check className="size-4" /> Update reference</> : <><Plus className="size-4" /> Add to list</>}</button>
          <button className={smallBtn} onClick={() => doCopy("one", [preview], false)} disabled={!preview.length}><Copy className="size-3.5" /> {copied === "one" ? "Copied" : "Copy"}</button>
          <button className={smallBtn} onClick={() => setD({ ...emptyRef(d.type) })}>Clear form</button>
        </div>
      </div>

      <div className={`${panel} content-start`}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="label">Reference list · {s.list.length}</p>
          <div className="flex flex-wrap gap-2">
            <button className={smallBtn} disabled={!shown.length} onClick={() => doCopy("all", shown.map((x) => x.segs), false)}><Copy className="size-3.5" /> {copied === "all" ? "Copied" : "Copy all"}</button>
            <button className={smallBtn} disabled={!shown.length} onClick={() => doCopy("rich", shown.map((x) => x.segs), true)}><Copy className="size-3.5" /> {copied === "rich" ? "Copied" : "Copy with formatting"}</button>
          </div>
        </div>
        {copied === "error" && <p className="mt-2 text-xs text-accent">Your browser blocked the clipboard. Select the text and copy it instead.</p>}
        <p className="mt-2 text-xs text-muted">{numbered ? "IEEE numbers references in the order you cite them; use the arrows to match your text." : "Sorted alphabetically, as this style expects."}</p>
        {shown.length === 0 ? <p className="mt-4 text-sm text-muted">No references yet. Add one from the form.</p> : (
          <ol className="mt-4 space-y-2 rounded-xl bg-[#fff] p-4 text-sm leading-relaxed text-[#111]">
            {shown.map(({ r, i, segs }, n) => (
              <li key={r.id} className="group flex gap-2">
                {numbered && <span className="shrink-0 tabular-nums">[{n + 1}]</span>}
                <span className={`min-w-0 flex-1 ${numbered ? "" : "pl-6 -indent-6"}`}><Rendered segs={segs} /></span>
                <span className="flex shrink-0 gap-1 text-[#666]">
                  {numbered && <><button aria-label="Move up" onClick={() => move(i, -1)}><ArrowUp className="size-3.5" /></button><button aria-label="Move down" onClick={() => move(i, 1)}><ArrowDown className="size-3.5" /></button></>}
                  <button aria-label="Edit reference" onClick={() => patch({ draft: r })}><Pencil className="size-3.5" /></button>
                  <button aria-label="Remove reference" onClick={() => patch({ list: s.list.filter((x) => x.id !== r.id) })}><Trash2 className="size-3.5" /></button>
                </span>
              </li>
            ))}
          </ol>
        )}
        <p className="mt-3 text-xs text-muted">Check each reference against your department&apos;s or journal&apos;s guide: house styles differ in small ways.</p>
      </div>
    </div>
  );
}
