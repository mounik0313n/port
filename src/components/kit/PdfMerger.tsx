"use client";
import { track } from "@/components/site/Analytics";
import { useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowUp, Download, FilePlus2, GripVertical, Loader2, RotateCw, Scissors, Trash2, Layers } from "lucide-react";
import { field, labelCls, panel, smallBtn } from "@/components/kit/ui";

type Item = { id: string; file: File; pages: number; range: string; rotate: number; error?: string };
type Mode = "merge" | "split";

const loadLib = () => import("pdf-lib");
const fmtSize = (n: number) => (n > 1048576 ? `${(n / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`);

/** "all" / "" → every page; "1-3, 5" → [0,1,2,4]. Returns an error string when invalid. */
export function parseRange(text: string, pages: number): number[] | string {
  const t = text.trim().toLowerCase();
  if (!t || t === "all") return Array.from({ length: pages }, (_, i) => i);
  const out: number[] = [];
  for (const part of t.split(",").map((p) => p.trim()).filter(Boolean)) {
    const m = part.match(/^(\d+)(?:\s*-\s*(\d+))?$/);
    if (!m) return `"${part}" isn't a page or range (use 1-3, 5).`;
    const a = Number(m[1]);
    const b = m[2] ? Number(m[2]) : a;
    if (a < 1 || b < 1 || a > pages || b > pages) return `Pages must be between 1 and ${pages}.`;
    if (a > b) return `"${part}" goes backwards.`;
    for (let i = a; i <= b; i++) out.push(i - 1);
  }
  return out.length ? out : "Choose at least one page.";
}

async function readPdf(file: File): Promise<{ pages: number } | { error: string }> {
  try {
    const { PDFDocument } = await loadLib();
    const doc = await PDFDocument.load(await file.arrayBuffer(), { ignoreEncryption: false });
    return { pages: doc.getPageCount() };
  } catch (e) {
    const msg = String((e as Error)?.message || e);
    return { error: /encrypt/i.test(msg) ? "This PDF is password-protected, so it can't be merged." : "This file couldn't be read as a PDF (damaged or not a PDF)." };
  }
}

export default function PdfMerger() {
  const [mode, setMode] = useState<Mode>("merge");
  const [items, setItems] = useState<Item[]>([]);
  const [name, setName] = useState("merged");
  const [busy, setBusy] = useState("");
  const [msg, setMsg] = useState("");
  const [over, setOver] = useState(false);
  const dragFrom = useRef<number | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const urls = useRef<string[]>([]);

  useEffect(() => () => urls.current.forEach((u) => URL.revokeObjectURL(u)), []);

  const add = async (list: FileList | File[]) => {
    const files = Array.from(list).filter((f) => f.type === "application/pdf" || /\.pdf$/i.test(f.name));
    if (!files.length) { setMsg("Only PDF files can be added."); return; }
    setBusy("Reading files…"); setMsg("");
    const read = await Promise.all(files.map(async (file) => {
      const r = await readPdf(file);
      return { id: `${file.name}-${file.size}-${Math.random().toString(36).slice(2, 8)}`, file, pages: "pages" in r ? r.pages : 0, range: "all", rotate: 0, error: "error" in r ? r.error : undefined } as Item;
    }));
    setItems((prev) => (mode === "split" ? read.slice(0, 1) : [...prev, ...read]));
    setBusy("");
  };

  const patch = (id: string, p: Partial<Item>) => setItems((prev) => prev.map((x) => (x.id === id ? { ...x, ...p } : x)));
  const move = (from: number, to: number) => setItems((prev) => {
    if (to < 0 || to >= prev.length || from === to) return prev;
    const next = [...prev];
    const [x] = next.splice(from, 1);
    next.splice(to, 0, x);
    return next;
  });

  const usable = items.filter((x) => !x.error);
  const rangeErrors = usable.map((x) => parseRange(x.range, x.pages)).filter((r): r is string => typeof r === "string");
  const total = items.reduce((s, x) => s + x.file.size, 0);
  const canRun = usable.length > 0 && rangeErrors.length === 0 && !busy && (mode === "split" || usable.length >= 1);

  const run = async () => {
    setMsg("");
    try {
      const { PDFDocument, degrees } = await loadLib();
      const out = await PDFDocument.create();
      for (let i = 0; i < usable.length; i++) {
        const x = usable[i];
        setBusy(`Adding ${i + 1} of ${usable.length}: ${x.file.name}`);
        const src = await PDFDocument.load(await x.file.arrayBuffer());
        const idx = parseRange(x.range, x.pages) as number[];
        const pages = await out.copyPages(src, idx);
        for (const p of pages) {
          if (x.rotate) p.setRotation(degrees((p.getRotation().angle + x.rotate) % 360));
          out.addPage(p);
        }
      }
      setBusy("Saving…");
      const bytes = await out.save();
      const url = URL.createObjectURL(new Blob([bytes as BlobPart], { type: "application/pdf" }));
      urls.current.push(url);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${(name.trim() || (mode === "split" ? "extracted" : "merged")).replace(/\.pdf$/i, "")}.pdf`;
      a.click();
      track("pdf:merge");
      setMsg(`Done: ${out.getPageCount()} pages, ${fmtSize(bytes.length)}. Check your downloads.`);
    } catch (e) {
      setMsg(`Something went wrong: ${(e as Error)?.message || e}`);
    } finally {
      setBusy("");
    }
  };

  const switchMode = (m: Mode) => { setMode(m); setItems((prev) => (m === "split" ? prev.slice(0, 1) : prev)); setName(m === "split" ? "extracted" : "merged"); setMsg(""); };

  return (
    <div className="grid gap-5 lg:grid-cols-[1.4fr_1fr]">
      <div className={panel}>
        <div role="tablist" aria-label="Mode" className="mb-4 inline-flex gap-1 rounded-full border border-[var(--line)] p-1">
          {([["merge", "Merge PDFs", Layers], ["split", "Extract pages", Scissors]] as const).map(([m, label, Icon]) => (
            <button key={m} role="tab" aria-selected={mode === m} onClick={() => switchMode(m)}
              className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm transition ${mode === m ? "bg-ink text-[var(--bg)]" : "text-ink/75 hover:text-ink"}`}>
              <Icon className="size-4" aria-hidden />{label}
            </button>
          ))}
        </div>

        <div
          onDragOver={(e) => { if (e.dataTransfer.types.includes("Files")) { e.preventDefault(); setOver(true); } }}
          onDragLeave={() => setOver(false)}
          onDrop={(e) => { if (e.dataTransfer.files.length) { e.preventDefault(); setOver(false); add(e.dataTransfer.files); } }}
          className={`grid place-items-center gap-2 rounded-2xl border-2 border-dashed p-6 text-center transition ${over ? "border-accent bg-[color-mix(in_oklab,var(--accent)_8%,transparent)]" : "border-[var(--line)]"}`}>
          <FilePlus2 className="size-7 text-accent" aria-hidden />
          <p className="text-sm text-ink/80">{mode === "split" ? "Drop one PDF here" : "Drop PDFs here"}, or</p>
          <button type="button" className="btn btn-accent !py-2 text-sm" onClick={() => input.current?.click()}>{mode === "split" ? "Choose a PDF" : "Add PDFs"}</button>
          <input ref={input} type="file" accept="application/pdf,.pdf" multiple={mode === "merge"} className="sr-only" aria-label="Choose PDF files"
            onChange={(e) => { if (e.target.files) add(e.target.files); e.target.value = ""; }} />
          <p className="text-xs text-muted">Files stay on this device. Nothing is uploaded.</p>
        </div>

        {items.length > 0 && (
          <ol className="mt-4 grid gap-2" aria-label="Files in order">
            {items.map((x, i) => {
              const r = x.error ? null : parseRange(x.range, x.pages);
              return (
                <li key={x.id} draggable={mode === "merge"}
                  onDragStart={() => { dragFrom.current = i; }}
                  onDragOver={(e) => { if (dragFrom.current !== null) e.preventDefault(); }}
                  onDrop={(e) => { if (dragFrom.current !== null) { e.preventDefault(); move(dragFrom.current, i); dragFrom.current = null; } }}
                  className="rounded-2xl border border-[var(--line)] bg-[var(--bg)] p-3">
                  <div className="flex items-center gap-2">
                    {mode === "merge" && <GripVertical className="size-4 shrink-0 cursor-grab text-muted" aria-hidden />}
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium">{i + 1}. {x.file.name}</span>
                      <span className="text-xs text-muted">{fmtSize(x.file.size)}{x.pages ? ` · ${x.pages} page${x.pages === 1 ? "" : "s"}` : ""}{x.rotate ? ` · rotated ${x.rotate}°` : ""}</span>
                    </span>
                    {mode === "merge" && <>
                      <button type="button" className={smallBtn} onClick={() => move(i, i - 1)} disabled={i === 0} aria-label={`Move ${x.file.name} up`}><ArrowUp className="size-3.5" /></button>
                      <button type="button" className={smallBtn} onClick={() => move(i, i + 1)} disabled={i === items.length - 1} aria-label={`Move ${x.file.name} down`}><ArrowDown className="size-3.5" /></button>
                    </>}
                    {!x.error && <button type="button" className={smallBtn} onClick={() => patch(x.id, { rotate: (x.rotate + 90) % 360 })} aria-label={`Rotate ${x.file.name} 90 degrees`}><RotateCw className="size-3.5" /></button>}
                    <button type="button" className={smallBtn} onClick={() => setItems((p) => p.filter((y) => y.id !== x.id))} aria-label={`Remove ${x.file.name}`}><Trash2 className="size-3.5" /></button>
                  </div>
                  {x.error ? <p className="mt-2 text-xs text-accent" role="alert">{x.error} It will be skipped.</p> : (
                    <label className={`${labelCls} mt-2`}>Pages (all, or like 1-3, 5)
                      <input className={field} value={x.range} onChange={(e) => patch(x.id, { range: e.target.value })} aria-invalid={typeof r === "string"} />
                      {typeof r === "string" && <span className="text-accent" role="alert">{r}</span>}
                    </label>
                  )}
                </li>
              );
            })}
          </ol>
        )}
      </div>

      <div className={`${panel} h-fit`}>
        <p className="label">{mode === "split" ? "Extract" : "Merge"}</p>
        <p className="mt-2 text-sm text-ink/80">
          {usable.length
            ? `${usable.length} file${usable.length === 1 ? "" : "s"}, ${usable.reduce((s, x) => { const r = parseRange(x.range, x.pages); return s + (Array.isArray(r) ? r.length : 0); }, 0)} pages selected · ${fmtSize(total)} in total`
            : mode === "split" ? "Add one PDF, then choose the pages to keep." : "Add two or more PDFs and put them in order."}
        </p>
        {total > 200 * 1048576 && <p className="mt-2 text-xs text-muted">That&apos;s a lot of data for a browser; on a phone, merge in smaller batches.</p>}
        <label className={`${labelCls} mt-4`}>File name
          <input className={field} value={name} onChange={(e) => setName(e.target.value)} />
        </label>
        <button type="button" onClick={run} disabled={!canRun} className="btn btn-accent mt-4 w-full justify-center disabled:opacity-50">
          {busy ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <Download className="size-4" aria-hidden />}
          {mode === "split" ? "Extract & download" : "Merge & download"}
        </button>
        <p className="mt-3 min-h-5 text-sm text-ink/80" aria-live="polite">{busy || msg}</p>
        <p className="mt-2 text-xs leading-relaxed text-muted">Built with pdf-lib in your browser. Form fields and bookmarks may not carry over; page content does.</p>
      </div>
    </div>
  );
}
