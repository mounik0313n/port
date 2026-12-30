"use client";
import { useDeferredValue, useMemo } from "react";
import { Info, Plus, Trash2 } from "lucide-react";
import { useLocal } from "@/components/kit/useLocal";
import { STORAGE } from "@/lib/studentKit";
import { bigNumber, field, labelCls, panel, smallBtn } from "@/components/kit/ui";
import { compare, segments, ugcLevel } from "./similarity";

type State = { draft: string; sources: { name: string; text: string }[]; k: number; ignoreQuotes: boolean; ignoreReferences: boolean };
const initial: State = { draft: "", sources: [{ name: "Source 1", text: "" }], k: 7, ignoreQuotes: true, ignoreReferences: true };

// One colour per source (cycled), readable in light and dark mode.
const COLORS = ["#f59e0b", "#38bdf8", "#f472b6", "#a3e635", "#c084fc", "#fb7185"];
const color = (i: number) => COLORS[i % COLORS.length];
const words = (s: string) => (s.match(/\S+/g) ?? []).length;

export default function SimilarityChecker() {
  const [s, set] = useLocal<State>(STORAGE.similarity, initial);
  const patch = (p: Partial<State>) => set((prev) => ({ ...prev, ...p }));
  const setSource = (i: number, p: Partial<State["sources"][number]>) => patch({ sources: s.sources.map((x, j) => (j === i ? { ...x, ...p } : x)) });

  const input = useDeferredValue(s);
  const ready = input.draft.trim().length > 0 && input.sources.some((x) => x.text.trim());
  const result = useMemo(
    () => (ready ? compare(input.draft, input.sources.map((x, i) => ({ name: x.name || `Source ${i + 1}`, text: x.text })), { k: input.k, ignoreQuotes: input.ignoreQuotes, ignoreReferences: input.ignoreReferences }) : null),
    [ready, input],
  );
  const segs = useMemo(() => (result ? segments(input.draft, result) : []), [result, input.draft]);
  const stale = input !== s;

  return (
    <div className="space-y-5">
      <div className={`${panel} flex gap-3 text-sm leading-relaxed`} role="note">
        <Info className="mt-0.5 size-5 shrink-0 text-accent" aria-hidden />
        <div className="space-y-1.5 text-ink/85">
          <p><strong>What this is:</strong> it compares your draft only with the sources you paste here. It does <strong>not</strong> search the internet or databases, and it is <strong>not</strong> Turnitin or iThenticate. A low score here does not mean a low score there.</p>
          <p className="text-muted">Use it to catch accidental copying from what you read, then quote and cite, or rewrite in your own words. Your text stays in this browser.</p>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <div className="space-y-4">
          <label className={labelCls}>Your draft <span className="font-normal text-muted">{words(s.draft)} words</span>
            <textarea rows={12} className={field} value={s.draft} onChange={(e) => patch({ draft: e.target.value })} placeholder="Paste your report, paper or assignment text." />
          </label>
          {s.sources.map((src, i) => (
            <div key={i} className={`${panel} grid gap-2`} style={{ borderLeft: `4px solid ${color(i)}` }}>
              <div className="flex items-end gap-2">
                <label className={`${labelCls} flex-1`}>Source name<input className={field} value={src.name} onChange={(e) => setSource(i, { name: e.target.value })} /></label>
                {s.sources.length > 1 && <button className={smallBtn} aria-label={`Remove ${src.name || `source ${i + 1}`}`} onClick={() => patch({ sources: s.sources.filter((_, j) => j !== i) })}><Trash2 className="size-3.5" /></button>}
              </div>
              <label className={labelCls}>Source text <span className="font-normal text-muted">{words(src.text)} words</span>
                <textarea rows={5} className={field} value={src.text} onChange={(e) => setSource(i, { text: e.target.value })} placeholder="Paste the text of a paper, web page or report you used." />
              </label>
            </div>
          ))}
          <button className={smallBtn} onClick={() => patch({ sources: [...s.sources, { name: `Source ${s.sources.length + 1}`, text: "" }] })}><Plus className="size-3.5" /> Add source</button>
          <div className={`${panel} grid gap-3 text-sm`}>
            <label className={labelCls}>Match length (words in a row)
              <select className={field} value={s.k} onChange={(e) => patch({ k: Number(e.target.value) })}>
                <option value={5}>5 words (strict)</option><option value={7}>7 words (balanced)</option><option value={10}>10 words (lenient)</option>
              </select>
            </label>
            <label className="flex items-center gap-2"><input type="checkbox" className="size-4 accent-[var(--accent)]" checked={s.ignoreQuotes} onChange={(e) => patch({ ignoreQuotes: e.target.checked })} /> Ignore text inside quotation marks</label>
            <label className="flex items-center gap-2"><input type="checkbox" className="size-4 accent-[var(--accent)]" checked={s.ignoreReferences} onChange={(e) => patch({ ignoreReferences: e.target.checked })} /> Ignore the References / Bibliography section</label>
          </div>
        </div>

        <div className="space-y-4" aria-live="polite" aria-busy={stale}>
          {!result ? (
            <div className={`${panel} text-sm text-muted`}>Paste your draft and at least one source to see the overlap.</div>
          ) : (
            <>
              <div className={panel}>
                <p className="label">Similarity with your sources</p>
                <p className={`${bigNumber} mt-1`}>{result.overall.toFixed(1)}%</p>
                <p className="text-sm text-ink/75">{result.counted} of {result.totalWords} words checked{result.counted < result.totalWords ? " (quotes or references skipped)" : ""}</p>
                <p className="mt-2 text-xs text-muted">UGC Regulations 2018 (for research documents in Indian HEIs): {ugcLevel(result.overall)}. Your institution or journal may set its own limit.</p>
                <ul className="mt-4 space-y-2">
                  {result.sources.map((r, i) => (
                    <li key={i} className="text-sm">
                      <div className="flex items-center justify-between gap-2"><span className="flex items-center gap-2"><span className="size-3 rounded-sm" style={{ background: color(i) }} aria-hidden />{r.name}</span><span className="tabular-nums">{r.percent.toFixed(1)}%</span></div>
                      <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-[var(--line)]"><div className="h-full" style={{ width: `${Math.min(100, r.percent)}%`, background: color(i) }} /></div>
                    </li>
                  ))}
                </ul>
              </div>
              <div className={panel}>
                <p className="label">Your draft, highlighted</p>
                <div className="mt-2 max-h-[28rem] overflow-auto whitespace-pre-wrap rounded-xl bg-[#fff] p-4 text-sm leading-relaxed text-[#111]">
                  {segs.map((g, i) =>
                    g.source >= 0 ? <mark key={i} style={{ background: `${color(g.source)}66`, color: "#111" }} title={result.sources[g.source]?.name}>{g.text}</mark>
                      : g.excluded ? <span key={i} className="text-[#888]">{g.text}</span> : <span key={i}>{g.text}</span>,
                  )}
                </div>
                <p className="mt-2 text-xs text-muted">Grey text was skipped (quotes or references). A highlight shows the first source it matches.</p>
              </div>
              {result.sources.some((r) => r.runs.length) && (
                <div className={panel}>
                  <p className="label">Longest matches</p>
                  <ul className="mt-2 space-y-3">
                    {result.sources.flatMap((r, i) => r.runs.slice(0, 3).map((run, j) => (
                      <li key={`${i}-${j}`} className="text-sm" style={{ borderLeft: `3px solid ${color(i)}`, paddingLeft: 10 }}>
                        <span className="text-xs text-muted">{r.name} · {run.words} words</span>
                        <p className="mt-0.5 text-ink/85">“{run.text.length > 280 ? `${run.text.slice(0, 280)}…` : run.text}”</p>
                      </li>
                    )))}
                  </ul>
                  <p className="mt-3 text-xs text-muted">Fix each one: put it in quotation marks with a citation, or rewrite the idea in your own words and still cite the source.</p>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
