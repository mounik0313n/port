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
const ALIAS: Record<string, string[]> = { "AWS Bedrock": ["bedrock"], "PostgreSQL": ["sql"], "Llama 3": ["llama"], "Power BI": ["kpi tracking"], "Python": ["etl"], "LangGraph": ["multi-agent"], "LangChain": ["rag pipelines", "agentic workflows"] };
// Stack layers, top to bottom, the way an FDE build is wired. Tools pick a layer by their "category" in admin.
const LAYERS = [
  { id: "Models", label: "Models", note: "hosted and local LLMs, CV" },
  { id: "Orchestration", label: "Orchestration & UI", note: "chains, tools, front ends" },
  { id: "Data", label: "Data", note: "storage, analysis, BI" },
  { id: "Ship", label: "Ship & run", note: "cloud, APIs, delivery" },
];

function useLogoFinder(stack: Tech[]) {
  return useMemo(() => {
    const keys = stack.flatMap((t) => [...t.name.toLowerCase().split(" · "), ...(ALIAS[t.name] ?? [])].map((k) => ({ k, t })))
      .sort((a, b) => b.k.length - a.k.length);
    const hit = (s: string, k: string) => new RegExp(`(^|[^a-z])${k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}([^a-z]|$)`).test(s);
    const find = (text: string) => keys.find(({ k }) => hit(text.toLowerCase(), k))?.t;
    /** Every tool an item mentions ("AWS Bedrock · Llama 3" lights both). */
    const all = (text: string) => keys.filter(({ k }) => hit(text.toLowerCase(), k)).map(({ t }) => t);
    return Object.assign(find, { all });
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
  // The layered stack shows tools I've shipped with; ones I'm learning sit in the row at the bottom.
  const proven = stack.filter((t) => !t.learning);

  useEffect(() => {
    if (!running || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setTimeout(() => setI((v) => (v + 1) % stages.length), STEP_MS);
    return () => clearTimeout(id);
  }, [running, i, stages.length]);

  if (!stages.length) return null;
  const s = stages[Math.min(i, stages.length - 1)];
  const Icon = ICONS[s.symbol ?? ""] ?? Sparkles;
  const lit = new Set(s.items.flatMap(find.all).map((t) => t.name));
  const pick = (n: number) => { setAuto(false); setI((n + stages.length) % stages.length); };
  const onKey = (e: KeyboardEvent) => {
    if (e.key === "ArrowRight" || e.key === "ArrowDown") { e.preventDefault(); pick(i + 1); }
    if (e.key === "ArrowLeft" || e.key === "ArrowUp") { e.preventDefault(); pick(i - 1); }
  };
  const fill = stages.length > 1 ? (i / (stages.length - 1)) * 100 : 0;

  return (
    <div ref={ref} onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}>
      {proven.length > 0 && (
        <div className="glass relative mb-10 overflow-hidden p-2 sm:p-3" aria-label="Tech stack, by layer">
          {LAYERS.filter((L) => proven.some((t) => t.category === L.id)).concat(
            Array.from(new Set(proven.map((t) => t.category))).filter((k) => !LAYERS.some((L) => L.id === k)).map((k) => ({ id: k, label: k, note: "" })),
          ).map((L, r, arr) => {
            const tools = proven.filter((t) => t.category === L.id);
            const active = tools.some((t) => lit.has(t.name));
            return (
              <div key={L.id} className={`relative grid items-center gap-3 rounded-2xl px-3 py-3 transition duration-500 sm:grid-cols-[180px_1fr] sm:px-4 ${active ? "bg-white/80 shadow-[0_8px_30px_-16px_rgba(0,0,0,.35)]" : ""}`}>
                {/* data beam travelling down through the layers */}
                {r < arr.length - 1 && (
                  <span aria-hidden className="absolute bottom-[-14px] left-[27px] hidden h-7 w-px overflow-hidden bg-ink/10 sm:block">
                    <span className="stack-beam absolute inset-x-0 h-3 bg-accent" style={{ animationDelay: `${r * 0.35}s` }} />
                  </span>
                )}
                <div className="flex items-center gap-3">
                  <span className={`grid size-8 shrink-0 place-items-center rounded-full border font-mono text-[10px] transition ${active ? "border-accent bg-accent text-on-accent" : "border-ink/15 text-muted"}`}>{String(r + 1).padStart(2, "0")}</span>
                  <div>
                    <p className="text-sm font-semibold leading-tight">{L.label}</p>
                    {L.note && <p className="text-[11px] leading-tight text-muted">{L.note}</p>}
                  </div>
                </div>
                <ul className="flex flex-wrap gap-2">
                  {tools.map((t, n) => {
                    const on = lit.has(t.name);
                    return (
                      <motion.li key={t.name} initial={{ opacity: 0, y: 8 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: r * 0.08 + n * 0.04 }}
                        className={`group flex items-center gap-2 rounded-xl border py-1.5 pl-1.5 pr-3 text-[13px] transition duration-500 ${on ? "-translate-y-0.5 border-accent/50 bg-white font-semibold text-ink shadow-[0_6px_18px_-10px_rgba(0,0,0,.35)]" : t.learning ? "border-dashed border-ink/20 bg-white/40 text-ink/70 hover:bg-white" : "border-ink/[0.07] bg-white/60 text-ink/70 hover:bg-white hover:text-ink"}`}>
                        <span className="grid size-7 place-items-center rounded-lg bg-white shadow-[inset_0_0_0_1px_rgba(0,0,0,.05)]">
                          {t.logo ? <Image src={t.logo} alt="" width={20} height={20} unoptimized className={`size-5 object-contain transition duration-500 ${on ? "" : "opacity-80 grayscale-[40%] group-hover:grayscale-0"}`} /> : <span className="size-1.5 rounded-full bg-accent" />}
                        </span>
                        {t.name}
                        {t.learning && <span className="rounded-full bg-accent/10 px-1.5 py-px font-mono text-[9px] uppercase tracking-wider text-accent">learning</span>}
                      </motion.li>
                    );
                  })}
                </ul>
              </div>
            );
          })}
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
              <div className="absolute inset-x-5 bottom-5 text-snow">
                {s.imageCaption && <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-snow/70">{s.imageCaption}</p>}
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
