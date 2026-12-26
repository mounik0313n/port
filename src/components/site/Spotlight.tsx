"use client";
import Image from "next/image";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import type { SiteContent } from "@/lib/types";

/** Large story card with a crossfading photo slideshow (edit under "spotlights" in admin). */
export default function Spotlight({ s }: { s: SiteContent["spotlights"][number] }) {
  const [i, setI] = useState(0);
  const n = s.images.length;
  useEffect(() => {
    if (n < 2) return;
    const t = setInterval(() => setI((v) => (v + 1) % n), 3800);
    return () => clearInterval(t);
  }, [n]);
  return (
    <article className="glass-dark group relative flex h-full min-h-[420px] flex-col justify-end overflow-hidden rounded-[var(--radius)]">
      <AnimatePresence initial={false}>
        {n > 0 && (
          <motion.div key={i} className="absolute inset-0" initial={{ opacity: 0, scale: 1.06 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 1.1, ease: "easeOut" }}>
            <Image src={s.images[i]} alt={`${s.title}, photo ${i + 1} of ${n}`} fill sizes="(min-width:1024px) 50vw, 100vw" className="object-cover" />
          </motion.div>
        )}
      </AnimatePresence>
      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/45 to-black/5" />
      <div className="relative p-6 sm:p-8">
        <span className="chip chip-accent">{s.tag}</span>
        <h3 className="mt-3 text-2xl font-semibold leading-tight text-snow sm:text-3xl">{s.title}</h3>
        <p className="mt-1 font-mono text-xs text-snow/60">{s.subtitle}</p>
        <p className="mt-3 max-w-xl text-sm leading-relaxed text-snow/80">{s.description}</p>
        <div className="mt-5 flex items-center justify-between gap-3">
          {s.link ? (
            <a href={s.link} target="_blank" rel="noopener noreferrer" className="btn btn-accent !py-2 text-sm">{s.linkLabel || "Read more"}<span className="sr-only">: {s.title}</span> <ArrowUpRight className="size-4" /></a>
          ) : <span />}
          {n > 1 && (
            <div className="flex gap-1.5" aria-hidden>
              {s.images.map((_, k) => (
                <button key={k} type="button" tabIndex={-1} aria-label={`Show highlight ${k + 1}`} onClick={() => setI(k)} className={`h-1.5 rounded-full transition-all ${k === i ? "w-6 bg-accent" : "w-1.5 bg-snow/50 hover:bg-snow/80"}`} />
              ))}
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
