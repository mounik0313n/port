"use client";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { AnimatePresence, motion, useInView } from "motion/react";
import { Database, FlaskConical, Gauge, Rocket, Search, Sparkles, type LucideIcon } from "lucide-react";
import type { SiteContent } from "@/lib/types";

type Group = SiteContent["skills"][number];
const ICONS: Record<string, LucideIcon> = { discover: Search, prototype: FlaskConical, data: Database, deploy: Rocket, measure: Gauge, learn: Sparkles };
const STEP_MS = 5200;

/** The FDE loop: stages you can click through; it advances on its own until you touch it. */
export default function Toolkit({ groups }: { groups: Group[] }) {
  const stages = groups.filter((g) => !g.learning && g.items.length);
  const learning = groups.filter((g) => g.learning).flatMap((g) => g.items);
  const [i, setI] = useState(0);
  const [auto, setAuto] = useState(true);
  const [hover, setHover] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: 0.35 });
  const running = auto && !hover && inView && stages.length > 1;

  useEffect(() => {
    if (!running || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setTimeout(() => setI((v) => (v + 1) % stages.length), STEP_MS);
    return () => clearTimeout(id);
  }, [running, i, stages.length]);

  if (!stages.length) return null;
  const s = stages[Math.min(i, stages.length - 1)];
  const Icon = ICONS[s.symbol ?? ""] ?? Sparkles;
  const pick = (n: number) => { setAuto(false); setI((n + stages.length) % stages.length); };
  const onKey = (e: KeyboardEvent) => {
    if (e.key === "ArrowRight" || e.key === "ArrowDown") { e.preventDefault(); pick(i + 1); }
    if (e.key === "ArrowLeft" || e.key === "ArrowUp") { e.preventDefault(); pick(i - 1); }
  };
  const fill = stages.length > 1 ? (i / (stages.length - 1)) * 100 : 0;

  return (
    <div ref={ref} onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}>
      {/* stepper */}
      <div className="relative -mx-3 overflow-x-auto px-3 pb-2 [scrollbar-width:none]">
        <div role="tablist" aria-label="How I work, stage by stage" onKeyDown={onKey}
          className="relative grid min-w-[560px]" style={{ gridTemplateColumns: `repeat(${stages.length}, minmax(0,1fr))` }}>
          <span aria-hidden className="absolute top-[22px] h-px bg-ink/10" style={{ left: `${50 / stages.length}%`, right: `${50 / stages.length}%` }} />
          <span aria-hidden className="absolute top-[22px] h-px bg-accent transition-[width] duration-700 ease-out"
            style={{ left: `${50 / stages.length}%`, width: `calc(${fill}% * ${(stages.length - 1) / stages.length})` }} />
          {stages.map((g, n) => {
            const I = ICONS[g.symbol ?? ""] ?? Sparkles;
            const on = n === i, done = n < i;
            return (
              <button key={g.group} role="tab" aria-selected={on} tabIndex={on ? 0 : -1} onClick={() => pick(n)}
                className="group relative flex flex-col items-center gap-2 pb-1 text-center outline-none">
                <span className={`relative grid size-11 place-items-center rounded-full border transition duration-300 group-focus-visible:ring-4 group-focus-visible:ring-accent/30 ${
                  on ? "scale-110 border-ink bg-ink text-white shadow-[0_8px_24px_-8px_rgba(0,0,0,.45)]" : done ? "border-accent/60 bg-white text-accent" : "border-ink/10 bg-white/70 text-muted group-hover:text-ink"}`}>
                  <I className="size-[18px]" strokeWidth={1.75} />
                  {on && <span className="absolute inset-[-6px] rounded-full border border-accent/40 motion-safe:animate-ping" style={{ animationDuration: "2.4s" }} />}
                </span>
                <span className="font-mono text-[10px] tracking-widest text-muted">{String(n + 1).padStart(2, "0")}</span>
                <span className={`text-sm font-medium transition ${on ? "text-ink" : "text-ink/55 group-hover:text-ink"}`}>{g.group}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* panel */}
      <div role="tabpanel" aria-label={s.group} className="glass relative mt-6 overflow-hidden">
        <Icon aria-hidden className="pointer-events-none absolute -right-6 -top-6 size-44 text-ink/[0.035]" strokeWidth={1} />
        <AnimatePresence mode="wait">
          <motion.div key={s.group} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="relative grid gap-8 p-6 sm:p-8 lg:grid-cols-[1.05fr_1fr] lg:gap-12">
            <div>
              <p className="font-dot text-5xl font-black leading-none text-accent/90">{String(i + 1).padStart(2, "0")}</p>
              <h3 className="mt-4 text-balance text-2xl font-semibold leading-tight tracking-tight sm:text-3xl">{s.headline || s.group}</h3>
              {s.blurb && <p className="mt-3 max-w-md leading-relaxed text-ink/70">{s.blurb}</p>}
              {s.proof && (
                <p className="mt-6 border-l-2 border-accent pl-3 text-sm text-ink/80">
                  <span className="label mb-1 block">Shipped in</span>{s.proof}
                </p>
              )}
            </div>
            <div className="flex flex-wrap content-start gap-2">
              {s.items.map((t, n) => (
                <motion.span key={t} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.08 + n * 0.04, duration: 0.3 }}
                  className={`rounded-full border px-4 py-2 text-sm transition hover:-translate-y-0.5 hover:border-accent hover:text-accent ${n === 0 ? "border-ink bg-ink text-white hover:text-white" : "border-ink/10 bg-white/80"}`}>
                  {t}
                </motion.span>
              ))}
            </div>
          </motion.div>
        </AnimatePresence>
        {/* auto-advance progress */}
        <span aria-hidden className="absolute inset-x-0 bottom-0 h-0.5 bg-ink/5">
          {auto && (
            <span key={i} className="block h-full origin-left bg-accent"
              style={{ animation: `toolkit-progress ${STEP_MS}ms linear forwards`, animationPlayState: running ? "running" : "paused" }} />
          )}
        </span>
      </div>

      {learning.length > 0 && (
        <div className="mt-5 flex flex-wrap items-center gap-2">
          <span className="label mr-1 flex items-center gap-2">
            <span className="relative flex size-2"><span className="absolute inline-flex size-full rounded-full bg-accent opacity-60 motion-safe:animate-ping" /><span className="relative inline-flex size-2 rounded-full bg-accent" /></span>
            Learning now
          </span>
          {learning.map((t) => <span key={t} className="rounded-full border border-dashed border-ink/20 px-3 py-1 text-xs text-ink/70">{t}</span>)}
        </div>
      )}
    </div>
  );
}
