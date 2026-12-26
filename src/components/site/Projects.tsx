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
    return <Image src={p.image} alt={`${p.title} screenshot`} fill sizes={big ? "(min-width:1024px) 60vw, 100vw" : "(min-width:1024px) 33vw, 100vw"} className="object-cover transition duration-700 group-hover:scale-105" />;
  }
  // No screenshot: a generated glass "poster" with the project's initials.
  const initials = p.title.split(/\s+/).filter((w) => /^[A-Za-z]/.test(w)).slice(0, 2).map((w) => w[0]).join("");
  return (
    <div className="dot-grid absolute inset-0 bg-gradient-to-br from-white/70 via-white/30 to-accent/40">
      <span className="absolute bottom-3 right-4 font-dot text-6xl font-black text-ink/15">{initials}</span>
      <span className="absolute left-4 top-4 chip">{p.category}</span>
    </div>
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
      <motion.div layout className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <AnimatePresence mode="popLayout">
          {(all || cat !== "All" ? list : list.slice(0, 6)).map((p) => (
            <motion.div key={p.title} layout initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.96 }} transition={{ duration: 0.35 }}
              className={p.featured && cat === "All" && list.indexOf(p) === 0 ? "sm:col-span-2" : ""}>
              <TiltCard className="h-full cursor-pointer">
                <button onClick={() => setOpen(p)} className="block w-full text-left" aria-label={`Open ${p.title}`}>
                  <div className="relative aspect-[16/9] overflow-hidden rounded-t-[var(--radius)]"><Thumb p={p} /></div>
                  <div className="p-5">
                    <div className="flex items-center gap-2">
                      {p.featured && <span className="chip chip-accent !py-0.5">Featured</span>}
                      <span className="font-mono text-xs text-muted">{p.category}</span>
                    </div>
                    <h3 className="mt-2 text-lg font-semibold leading-snug">{p.title}</h3>
                    <p className="mt-2 line-clamp-2 text-sm text-ink/75">{p.summary}</p>
                    <div className="mt-4 flex flex-wrap gap-1.5">{p.tags.slice(0, 4).map((t) => <span key={t} className="chip">{t}</span>)}</div>
                  </div>
                </button>
              </TiltCard>
            </motion.div>
          ))}
        </AnimatePresence>
      </motion.div>
      {cat === "All" && list.length > 6 && (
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
                <p className="label">{open.category}</p>
                <h3 className="mt-2 text-2xl font-semibold">{open.title}</h3>
                <p className="mt-4 leading-relaxed text-ink/80">{open.summary}</p>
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
