"use client";
import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowUpRight, X,
} from "lucide-react";
import { Github } from "./BrandIcons";
import type { SiteContent } from "@/lib/types";
import TiltCard from "./TiltCard";

type Project = SiteContent["projects"][number];

function Thumb({ p, big = false }: { p: Project; big?: boolean }) {
  if (p.image) {
    return <Image src={p.image} alt={`${p.title} screenshot`} fill sizes={big ? "(min-width:1024px) 60vw, 100vw" : "(min-width:640px) 50vw, 100vw"} className="object-cover transition duration-700 group-hover:scale-105" />;
  }
  // No screenshot: a generated glass "poster" with the project's initials.
  const initials = p.title.split(/\s+/).filter((w) => /^[A-Za-z]/.test(w)).slice(0, 2).map((w) => w[0]).join("");
  return (
    <div className="dot-grid absolute inset-0 bg-surface">
      <span className="absolute bottom-3 right-4 font-dot text-6xl font-black text-ink/15">{initials}</span>
      <span className="absolute left-4 top-4 chip">{p.category}</span>
    </div>
  );
}

const STEPS = [["Problem", "problem"], ["Built", "built"], ["Result", "result"]] as const;

/** Problem → what I built → result, as a small timeline. */
function Story({ p, compact = false }: { p: Project; compact?: boolean }) {
  const steps = STEPS.filter(([, k]) => p[k]);
  return (
    <ol className={compact ? "relative mt-4 space-y-3" : "mt-6 grid gap-3 sm:grid-cols-3"}>
      {compact && <span aria-hidden className="absolute bottom-2 left-[5px] top-2 w-px bg-ink/15" />}
      {steps.map(([label, k], i) => (
        <li key={k} className={compact ? "relative pl-6" : "rounded-2xl border border-ink/[0.07] bg-white/70 p-4"}>
          {compact && <span aria-hidden className={`absolute left-0 top-1.5 size-[11px] rounded-full border-2 ${i === steps.length - 1 ? "border-accent bg-accent" : "border-ink/25 bg-white"}`} />}
          <p className={`font-mono text-[10px] uppercase tracking-[0.18em] ${i === steps.length - 1 ? "text-accent" : "text-muted"}`}>{label}</p>
          <p className={compact ? "mt-0.5 line-clamp-2 text-sm leading-snug text-ink/80" : "mt-1.5 text-sm leading-relaxed text-ink/85"}>{p[k]}</p>
        </li>
      ))}
    </ol>
  );
}

export default function Projects({ projects }: { projects: Project[] }) {
  const cats = useMemo(() => ["All", ...Array.from(new Set(projects.map((p) => p.category)))], [projects]);
  const [cat, setCat] = useState("All");
  const [open, setOpen] = useState<Project | null>(null);
  const [all, setAll] = useState(false);
  const list = projects.filter((p) => cat === "All" || p.category === cat).sort((a, b) => Number(b.featured) - Number(a.featured));

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      <div className="mb-6 flex flex-wrap gap-2" role="tablist" aria-label="Filter projects">
        {cats.map((c) => (
          <button key={c} role="tab" aria-selected={cat === c} onClick={() => setCat(c)}
            className={`rounded-full border px-4 py-1.5 text-sm transition ${cat === c ? "border-transparent bg-ink text-white" : "border-white/80 bg-white/50 hover:bg-white"}`}>
            {c}
          </button>
        ))}
      </div>
      <motion.div layout className="grid gap-5 sm:grid-cols-2">
        <AnimatePresence mode="popLayout">
          {(all || cat !== "All" ? list : list.slice(0, 4)).map((p) => (
            <motion.div key={p.title} layout initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.96 }} transition={{ duration: 0.35 }}>
              <TiltCard className="h-full cursor-pointer">
                <button onClick={() => setOpen(p)} className="group flex h-full w-full flex-col text-left" aria-label={`Open ${p.title}`}>
                  <div className="relative aspect-[16/9] overflow-hidden rounded-t-[var(--radius)]">
                    <Thumb p={p} />
                    <span className="absolute left-3 top-3 rounded-full bg-black/60 px-2.5 py-1 font-mono text-[10px] uppercase tracking-widest text-snow backdrop-blur">{p.category}</span>
                  </div>
                  <div className="flex flex-1 flex-col p-5 sm:p-6">
                    <p className="font-mono text-[11px] uppercase tracking-wider text-muted">{p.title}</p>
                    <h3 className="mt-1.5 text-balance text-xl font-semibold leading-snug tracking-tight sm:text-2xl">{p.hook || p.title}</h3>
                    {p.problem || p.result ? <Story p={p} compact /> : <p className="mt-3 line-clamp-3 text-sm text-ink/75">{p.summary}</p>}
                    <div className="mt-auto flex items-center justify-between gap-3 pt-5">
                      <div className="flex flex-wrap gap-1.5">{p.tags.slice(0, 3).map((t) => <span key={t} className="chip">{t}</span>)}</div>
                      <span className="grid size-9 shrink-0 place-items-center rounded-full bg-ink text-white transition duration-300 group-hover:rotate-45 group-hover:bg-accent"><ArrowUpRight className="size-4" /></span>
                    </div>
                  </div>
                </button>
                {(p.github || p.demo) && (
                  <div className="absolute right-3 top-3 z-10 flex gap-1.5">
                    {p.github && <a href={p.github} target="_blank" rel="noopener noreferrer" aria-label={`${p.title}: code on GitHub`} title="Code" className="grid size-9 place-items-center rounded-full bg-black/60 text-snow backdrop-blur transition hover:bg-accent hover:text-on-accent"><Github className="size-4" /></a>}
                    {p.demo && <a href={p.demo} target="_blank" rel="noopener noreferrer" aria-label={`${p.title}: live demo or write-up`} title="Demo / write-up" className="grid size-9 place-items-center rounded-full bg-black/60 text-snow backdrop-blur transition hover:bg-accent hover:text-on-accent"><ArrowUpRight className="size-4" /></a>}
                  </div>
                )}
              </TiltCard>
            </motion.div>
          ))}
        </AnimatePresence>
      </motion.div>
      {cat === "All" && list.length > 4 && (
        <div className="mt-6 text-center">
          <button onClick={() => setAll((v) => !v)} className="btn btn-ghost">
            {all ? "Show fewer" : `Show all ${list.length} projects`}
          </button>
        </div>
      )}

      <AnimatePresence>
        {open && (
          <motion.div className="fixed inset-0 z-[60] grid place-items-center bg-black/30 p-3 backdrop-blur-md" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(null)}>
            <motion.div role="dialog" aria-modal="true" aria-label={open.title} onClick={(e) => e.stopPropagation()}
              initial={{ y: 40, opacity: 0, scale: 0.97 }} animate={{ y: 0, opacity: 1, scale: 1 }} exit={{ y: 30, opacity: 0 }} transition={{ type: "spring", damping: 26, stiffness: 260 }}
              className="glass max-h-[90dvh] w-full max-w-3xl overflow-auto !bg-white/80" data-lenis-prevent>
              <div className="relative aspect-[16/8] overflow-hidden rounded-t-[var(--radius)]"><Thumb p={open} big /></div>
              <div className="p-6 sm:p-8">
                <button onClick={() => setOpen(null)} className="float-right grid size-9 place-items-center rounded-full bg-ink text-white" aria-label="Close"><X className="size-4" /></button>
                <p className="label">{open.category} · {open.title}</p>
                <h3 className="mt-2 text-balance text-2xl font-semibold leading-tight tracking-tight sm:text-3xl">{open.hook || open.title}</h3>
                {(open.problem || open.result) && <Story p={open} />}
                <p className="mt-6 font-mono text-[10px] uppercase tracking-[0.18em] text-muted">Details</p>
                <p className="mt-1.5 leading-relaxed text-ink/80">{open.summary}</p>
                <div className="mt-5 flex flex-wrap gap-1.5">{open.tags.map((t) => <span key={t} className="chip">{t}</span>)}</div>
                <div className="mt-6 flex flex-wrap gap-2">
                  {open.github && <a href={open.github} target="_blank" rel="noopener noreferrer" className="btn btn-dark"><Github className="size-4" /> Code</a>}
                  {open.demo && <a href={open.demo} target="_blank" rel="noopener noreferrer" className="btn btn-accent">Live / demo <ArrowUpRight className="size-4" /></a>}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
