"use client";
import { useEffect, useMemo, useState } from "react";
import { CheckCircle2, AlertTriangle, FileDown, Eraser } from "lucide-react";
import { useLocal, readLocal } from "@/components/kit/useLocal";
import { field, labelCls, panel, bigNumber, smallBtn } from "@/components/kit/ui";
import { STORAGE } from "@/lib/studentKit";
import { resumeToText, type ResumeData } from "@/lib/resumeData";
import { analyse } from "./atsKeywords";

type State = { jd: string; resume: string };

function band(score: number) {
  if (score >= 75) return { label: "Strong match", cls: "text-accent" };
  if (score >= 50) return { label: "Fair match", cls: "text-ink" };
  return { label: "Needs work", cls: "text-muted" };
}

export default function AtsChecker() {
  const [s, set] = useLocal<State>(STORAGE.ats, { jd: "", resume: "" });
  const [saved, setSaved] = useState<ResumeData | null>(null);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- read the builder's saved résumé once after mount
    setSaved(readLocal<ResumeData>(STORAGE.resume));
  }, []);

  const ready = s.jd.trim().length >= 30 && s.resume.trim().length >= 30;
  const result = useMemo(() => (ready ? analyse(s.jd, s.resume) : null), [ready, s.jd, s.resume]);
  const b = result ? band(result.score) : null;

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_1fr]">
      <div className="grid gap-4">
        <div className={panel}>
          <label className={labelCls}>
            Job description
            <textarea
              rows={10}
              value={s.jd}
              onChange={(e) => set({ ...s, jd: e.target.value })}
              placeholder="Paste the full job description: responsibilities, requirements and nice-to-haves."
              className={`${field} resize-y`}
            />
          </label>
        </div>
        <div className={panel}>
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <label htmlFor="ats-resume" className="text-xs font-medium text-ink/80">Your résumé</label>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                className={smallBtn}
                disabled={!saved}
                title={saved ? "Use the résumé saved in the Résumé Builder" : "Build a résumé in the Résumé Builder first"}
                onClick={() => saved && set({ ...s, resume: resumeToText(saved) })}
              >
                <FileDown className="size-3.5" /> Load from Résumé Builder
              </button>
              <button type="button" className={smallBtn} onClick={() => set({ jd: "", resume: "" })}>
                <Eraser className="size-3.5" /> Clear
              </button>
            </div>
          </div>
          <textarea
            id="ats-resume"
            rows={12}
            value={s.resume}
            onChange={(e) => set({ ...s, resume: e.target.value })}
            placeholder="Paste your résumé text (open your PDF, select all, copy)."
            className={`${field} resize-y`}
          />
          {!saved && <p className="mt-2 text-xs text-muted">Tip: build your résumé in the Résumé Builder and load it here with one click.</p>}
        </div>
      </div>

      <div className="grid content-start gap-4" aria-live="polite">
        {!result || !b ? (
          <div className={`${panel} text-sm text-muted`}>
            <p className="label">Your result</p>
            <p className="mt-3 leading-relaxed">Paste a job description and your résumé (at least a couple of lines each) and the match appears here as you type.</p>
          </div>
        ) : (
          <>
            <div className={panel}>
              <p className="label">Match score</p>
              <div className="mt-2 flex items-end gap-3">
                <span className={bigNumber}>{result.score}%</span>
                <span className={`pb-1 text-sm font-medium ${b.cls}`}>{b.label}</span>
              </div>
              <div className="mt-3 h-2 overflow-hidden rounded-full bg-[var(--line)]" role="progressbar" aria-valuenow={result.score} aria-valuemin={0} aria-valuemax={100} aria-label="Match score">
                <div className="h-full rounded-full bg-accent transition-all" style={{ width: `${result.score}%` }} />
              </div>
              <p className="mt-3 text-xs text-muted">
                {result.matched.length} of {result.matched.length + result.missing.length} key terms found. Add only skills you really have.
              </p>
            </div>

            <div className={panel}>
              <p className="label">Missing ({result.missing.length})</p>
              {result.missing.length ? (
                <ul className="mt-3 flex flex-wrap gap-2">
                  {result.missing.map((t) => (
                    <li key={t.term} className={t.dict ? "chip chip-accent" : "chip"}>{t.term}</li>
                  ))}
                </ul>
              ) : (
                <p className="mt-2 text-sm text-muted">Nothing missing. Nice.</p>
              )}
              <p className="mt-3 text-xs text-muted">Highlighted chips are known skills and count double. Work them into a bullet or your skills line, in context.</p>
            </div>

            <div className={panel}>
              <p className="label">Matched ({result.matched.length})</p>
              {result.matched.length ? (
                <ul className="mt-3 flex flex-wrap gap-2">
                  {result.matched.map((t) => (
                    <li key={t.term} className="chip">{t.term}</li>
                  ))}
                </ul>
              ) : (
                <p className="mt-2 text-sm text-muted">No key terms matched yet.</p>
              )}
            </div>

            <div className={panel}>
              <p className="label">Quick checks</p>
              <ul className="mt-3 grid gap-2.5">
                {result.checks.map((c) => (
                  <li key={c.label} className="flex gap-2.5 text-sm">
                    {c.pass ? (
                      <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-accent" aria-label="Pass" />
                    ) : (
                      <AlertTriangle className="mt-0.5 size-4 shrink-0 text-muted" aria-label="Check" />
                    )}
                    <span>
                      <span className="font-medium">{c.label}</span>
                      <span className="block text-xs text-muted">{c.detail}</span>
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
