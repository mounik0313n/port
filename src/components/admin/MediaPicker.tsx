"use client";
import { useEffect, useMemo, useState } from "react";
import { FileText, Loader2, RefreshCw, Search, X } from "lucide-react";

export type MediaFile = { url: string; preview: string; size?: number };

// One shared request for the whole admin session; refreshed after uploads or on demand.
let cache: Promise<MediaFile[]> | null = null;
export function loadMedia(force = false) {
  if (!cache || force) {
    cache = fetch("/api/admin/media", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : { files: [] }))
      .then((j: { files?: MediaFile[] }) => j.files || [])
      .catch(() => []);
  }
  return cache;
}
export const invalidateMedia = () => { cache = null; };

const isPdf = (u: string) => /\.pdf($|\?)/i.test(u);

export default function MediaPicker({ onPick, onClose, current }: { onPick: (f: MediaFile) => void; onClose: () => void; current?: string }) {
  const [files, setFiles] = useState<MediaFile[] | null>(null);
  const [q, setQ] = useState("");
  const [kind, setKind] = useState<"all" | "image" | "pdf">("all");

  useEffect(() => {
    let live = true;
    loadMedia().then((f) => { if (live) setFiles(f); });
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", esc);
    return () => { live = false; window.removeEventListener("keydown", esc); };
  }, [onClose]);

  const shown = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return (files || []).filter((f) =>
      (!needle || f.url.toLowerCase().includes(needle)) &&
      (kind === "all" || (kind === "pdf" ? isPdf(f.url) : !isPdf(f.url))));
  }, [files, q, kind]);

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/40 p-3 backdrop-blur-sm" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div role="dialog" aria-modal="true" aria-label="Media library" className="flex max-h-[85dvh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-black/10 bg-[#f4f4f2] shadow-2xl">
        <div className="flex flex-wrap items-center gap-2 border-b border-black/10 p-3">
          <span className="rounded-full bg-black px-3 py-1 font-mono text-xs font-bold tracking-wider text-white">MEDIA</span>
          <label className="flex min-w-0 flex-1 items-center gap-2 rounded-xl border border-black/10 bg-white px-3 py-2">
            <Search className="size-4 shrink-0 text-black/40" />
            <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search files" aria-label="Search files" className="w-full min-w-0 bg-transparent text-sm outline-none" />
          </label>
          <div className="flex rounded-xl border border-black/10 bg-white p-0.5 text-xs">
            {(["all", "image", "pdf"] as const).map((k) => (
              <button key={k} type="button" onClick={() => setKind(k)} className={`rounded-lg px-2.5 py-1.5 capitalize ${kind === k ? "bg-black text-white" : "text-black/60"}`}>{k === "pdf" ? "PDF" : k}</button>
            ))}
          </div>
          <button type="button" aria-label="Refresh list" title="Refresh list" onClick={() => { setFiles(null); loadMedia(true).then(setFiles); }} className="grid size-9 place-items-center rounded-xl border border-black/10 bg-white"><RefreshCw className="size-4" /></button>
          <button type="button" aria-label="Close media library" title="Close" onClick={onClose} className="grid size-9 place-items-center rounded-xl border border-black/10 bg-white"><X className="size-4" /></button>
        </div>
        <div className="overflow-y-auto p-3">
          {files === null ? (
            <Loader2 className="mx-auto my-12 size-6 animate-spin text-black/40" />
          ) : shown.length === 0 ? (
            <p className="py-12 text-center text-sm text-black/50">{files.length ? "No files match." : "No files found. Upload one first; on Vercel the list may be empty until the next deploy."}</p>
          ) : (
            <ul className="grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-5">
              {shown.map((f) => {
                const name = f.url.split("/").pop() || f.url;
                const sel = f.url === current;
                return (
                  <li key={f.url}>
                    <button type="button" onClick={() => onPick(f)} title={f.url} aria-label={`Use ${name}`}
                      className={`group block w-full overflow-hidden rounded-xl border bg-white text-left transition hover:border-[var(--accent)] ${sel ? "border-[var(--accent)] ring-2 ring-[var(--accent)]/30" : "border-black/10"}`}>
                      <span className="grid aspect-square place-items-center overflow-hidden bg-[repeating-conic-gradient(#eee_0_25%,#fff_0_50%)] bg-[length:12px_12px]">
                        {isPdf(f.url) ? (
                          <span className="flex flex-col items-center gap-1 text-red-600"><FileText className="size-8" /><span className="text-[10px] font-bold">PDF</span></span>
                        ) : (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={f.preview || f.url} alt="" loading="lazy" className="size-full object-cover transition group-hover:scale-105" />
                        )}
                      </span>
                      <span className="block truncate px-2 py-1.5 text-[11px] text-black/60">{name}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
        <p className="border-t border-black/10 px-3 py-2 text-[11px] text-black/45">{files ? `${shown.length} of ${files.length} files` : "Loading…"} · from /media and /uploads · Esc to close</p>
      </div>
    </div>
  );
}
