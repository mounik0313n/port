"use client";
import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import Image from "next/image";
import { AnimatePresence, motion, useInView } from "motion/react";
import { Database, FlaskConical, Gauge, Rocket, Search, Sparkles, type LucideIcon } from "lucide-react";
import type { SiteContent } from "@/lib/types";

type Group = SiteContent["skills"][number];
type Tech = NonNullable<SiteContent["techStack"]>[number];
const ICONS: Record<string, LucideIcon> = { discover: Search, prototype: FlaskConical, data: Database, deploy: Rocket, measure: Gauge, learn: Sparkles };
const STEP_MS = 6000;
// Extra words that point a skill chip at a logo ("AWS (Bedrock, EC2)" → AWS Bedrock).
const ALIAS: Record<string, string[]> = { "AWS Bedrock": ["aws", "bedrock"], "SQL · PostgreSQL": ["sql", "postgresql"], "Llama 3": ["llama"], "Power BI": ["power bi", "kpi dashboards"], "Azure": ["azure"], "MCP": ["mcp"] };

function useLogoFinder(stack: Tech[]) {
  return useMemo(() => {
    const keys = stack.flatMap((t) => [...t.name.toLowerCase().split(" · "), ...(ALIAS[t.name] ?? [])].map((k) => ({ k, t })))
      .sort((a, b) => b.k.length - a.k.length);
    return (text: string) => {
      const s = text.toLowerCase();
      return keys.find(({ k }) => new RegExp(`(^|[^a-z])${k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}([^a-z]|$)`).test(s))?.t;
    };
  }, [stack]);
}

/** How I work: a logo wall that lights up per stage, then the forward-deployed loop you can click through. */
export default function Toolkit({ groups, stack = [] }: { groups: Group[]; stack?: Tech[] }) {
  const stages = groups.filter((g) => !g.learning && g.items.length);
  const learning = groups.filter((g) => g.learning).flatMap((g) => g.items);
  const [i, setI] = useState(0);
  const [auto, setAuto] = useState(true);
  const [hover, setHover] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: 0.3 });
  const running = auto && !hover && inView && stages.length > 1;
  const find = useLogoFinder(stack);

  useEffect(() => {
    if (!running || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setTimeout(() => setI((v) => (v + 1) % stages.length), STEP_MS);
    return () => clearTimeout(id);
  }, [running, i, stages.length]);

  if (!stages.length) return null;
  const s = stages[Math.min(i, stages.length - 1)];
  const Icon = ICONS[s.symbol ?? ""] ?? Sparkles;
  const lit = new Set(s.items.map(find).filter(Boolean).map((t) => t!.name));
  const pick = (n: number) => { setAuto(false); setI((n + stages.length) % stages.length); };
  const onKey = (e: KeyboardEvent) => {
    if (e.key === "ArrowRight" || e.key === "ArrowDown") { e.preventDefault(); pick(i + 1); }
    if (e.key === "ArrowLeft" || e.key === "ArrowUp") { e.preventDefault(); pick(i - 1); }
  };
  const fill = stages.length > 1 ? (i / (stages.length - 1)) * 100 : 0;

  return (
    <div ref={ref} onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}>
      {stack.length > 0 && (
        <div className="mb-10">
          <ul className="grid grid-cols-4 gap-2 sm:grid-cols-6 lg:grid-cols-12" aria-label="Tech stack">
            {stack.map((t, n) => {
              const on = lit.has(t.name);
              return (
                <motion.li key={t.name} initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: (n % 12) * 0.03 }}
                  title={t.name}
                  className={`group relative flex aspect-square flex-col items-center justify-center gap-1.5 rounded-2xl border p-2 transition duration-500 ${on ? "border-accent/40 bg-white shadow-[0_10px_30px_-12px_rgba(0,0,0,.25)] -translate-y-1" : "border-ink/[0.06] bg-white/50 hover:bg-white"}`}>
                  {t.logo && <Image src={t.logo} alt="" width={32} height={32} unoptimized className={`size-7 object-contain transition duration-500 sm:size-8 ${on ? "" : "opacity-55 grayscale group-hover:opacity-100 group-hover:grayscale-0"}`} />}
                  <span className={`line-clamp-1 text-center text-[10px] leading-tight transition ${on ? "font-semibold text-ink" : "text-muted"}`}>{t.name}</span>
                  {on && <motion.span layoutId="lit-dot" className="absolute right-1.5 top-1.5 size-1.5 rounded-full bg-accent" />}
                </motion.li>
              );
            })}
          </ul>
        </div>
      )}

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
        <AnimatePresence mode="wait">
          <motion.div key={s.group} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="relative grid lg:grid-cols-[1.1fr_1fr]">
            <div className="p-6 sm:p-8">
              <div className="flex items-center gap-3">
                <span className="font-dot text-4xl font-black leading-none text-accent/90">{String(i + 1).padStart(2, "0")}</span>
                <Icon className="size-5 text-ink/40" strokeWidth={1.75} />
              </div>
              <h3 className="mt-4 text-balance text-2xl font-semibold leading-tight tracking-tight sm:text-3xl">{s.headline || s.group}</h3>
              {s.blurb && <p className="mt-3 max-w-md leading-relaxed text-ink/70">{s.blurb}</p>}
              <div className="mt-6 flex flex-wrap gap-2">
                {s.items.map((t, n) => {
                  const logo = find(t)?.logo;
                  return (
                    <motion.span key={t} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.08 + n * 0.04, duration: 0.3 }}
                      className="inline-flex items-center gap-2 rounded-full border border-ink/10 bg-white/85 py-1.5 pl-2 pr-3.5 text-sm transition hover:-translate-y-0.5 hover:border-accent">
                      {logo ? <Image src={logo} alt="" width={18} height={18} unoptimized className="size-[18px] object-contain" /> : <span className="size-1.5 rounded-full bg-accent" />}
                      {t}
                    </motion.span>
                  );
                })}
              </div>
            </div>
            <div className="relative min-h-[260px] overflow-hidden bg-ink lg:min-h-full">
              {s.image && <Image src={s.image} alt={s.imageCaption || s.group} fill sizes="(min-width:1024px) 45vw, 100vw" className="object-cover opacity-90 transition duration-[1.6s] hover:scale-105" />}
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent" />
              <div className="absolute inset-x-5 bottom-5 text-white">
                {s.imageCaption && <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-white/70">{s.imageCaption}</p>}
                {s.proof && <p className="mt-2 text-sm leading-snug"><span className="text-accent">Shipped in · </span>{s.proof}</p>}
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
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
          {learning.map((t) => {
            const logo = find(t)?.logo;
            return <span key={t} className="inline-flex items-center gap-1.5 rounded-full border border-dashed border-ink/20 px-3 py-1 text-xs text-ink/70">{logo && <Image src={logo} alt="" width={14} height={14} unoptimized className="size-3.5" />}{t}</span>;
          })}
        </div>
      )}
    </div>
  );
}
