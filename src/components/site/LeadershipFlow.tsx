"use client";
import { useEffect, useState } from "react";
import Image from "next/image";
import { motion, type PanInfo } from "motion/react";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import type { SiteContent } from "@/lib/types";

type L = SiteContent["leadership"][number];

/** 3D coverflow: the active role sits in front, the others fan out behind it. Drag, click, arrows or keys. */
export default function LeadershipFlow({ items }: { items: L[] }) {
  const [i, setI] = useState(0);
  const [hold, setHold] = useState(false);
  const n = items.length;
  const go = (k: number) => setI(((k % n) + n) % n);

  useEffect(() => {
    if (hold || n < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setTimeout(() => setI((v) => (v + 1) % n), 5500);
    return () => clearTimeout(id);
  }, [i, hold, n]);

  if (!n) return null;
  const onDragEnd = (_: unknown, info: PanInfo) => {
    if (info.offset.x < -60) go(i + 1);
    else if (info.offset.x > 60) go(i - 1);
  };

  return (
    <div onMouseEnter={() => setHold(true)} onMouseLeave={() => setHold(false)}
      onKeyDown={(e) => { if (e.key === "ArrowRight") go(i + 1); if (e.key === "ArrowLeft") go(i - 1); }}
      role="region" aria-roledescription="carousel" aria-label="Positions and leadership" tabIndex={0}
      className="relative overflow-x-clip py-2 outline-none">
      <div className="relative mx-auto h-[430px] select-none sm:h-[470px]" style={{ perspective: "1600px" }}>
        {items.map((l, k) => {
          let off = k - i;
          if (off > n / 2) off -= n;
          if (off < -n / 2) off += n;
          const a = Math.abs(off);
          const front = off === 0;
          return (
            <motion.article key={l.title}
              drag={front ? "x" : false} dragConstraints={{ left: 0, right: 0 }} dragElastic={0.25} onDragEnd={onDragEnd}
              onClick={() => !front && go(k)}
              initial={false}
              animate={{ x: `calc(-50% + ${off * 64}%)`, rotateY: off * -32, z: -a * 220, scale: front ? 1 : 0.86, opacity: a > 2 ? 0 : front ? 1 : 0.55 }}
              transition={{ type: "spring", stiffness: 170, damping: 24, mass: 0.9 }}
              style={{ zIndex: 20 - a, transformStyle: "preserve-3d", pointerEvents: a > 2 ? "none" : "auto" }}
              aria-hidden={!front}
              className={`absolute left-1/2 top-0 w-[min(86vw,520px)] overflow-hidden rounded-[28px] bg-white shadow-[0_30px_80px_-30px_rgba(0,0,0,.45)] ${front ? "cursor-grab active:cursor-grabbing" : "cursor-pointer"}`}>
              <div className="relative aspect-[16/10] overflow-hidden">
                {l.image && <Image src={l.image} alt={front ? `${l.role}, ${l.title}` : ""} fill sizes="520px" draggable={false} className="pointer-events-none object-cover" />}
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" />
                <span className="absolute left-4 top-4 rounded-full bg-white/90 px-3 py-1 font-mono text-[11px] tracking-wider text-ink">{l.date}</span>
                <div className="absolute inset-x-5 bottom-4 text-snow">
                  <p className="text-sm font-medium text-snow/80">{l.title}</p>
                  <h3 className="text-2xl font-semibold leading-tight tracking-tight">{l.role}</h3>
                </div>
              </div>
              <div className="p-5">
                <p className="line-clamp-3 text-sm leading-relaxed text-ink/70">{l.description}</p>
                {l.link && front && (
                  <a href={l.link} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-accent">Read more<span className="sr-only"> about {l.role} at {l.title}</span> <ArrowUpRight className="size-3.5" /></a>
                )}
              </div>
              {!front && <div className="absolute inset-0 bg-[var(--bg)]/25" />}
            </motion.article>
          );
        })}
      </div>

      <div className="mt-2 flex items-center justify-center gap-4">
        <button onClick={() => go(i - 1)} aria-label="Previous role" className="grid size-11 place-items-center rounded-full border border-ink/10 bg-white/80 transition hover:-translate-x-0.5 hover:border-accent hover:text-accent"><ArrowLeft className="size-4" /></button>
        <div className="flex items-center gap-2">
          {items.map((l, k) => (
            <button key={l.title} onClick={() => go(k)} aria-label={`Show ${l.role}`} aria-current={k === i}
              className={`h-1.5 rounded-full transition-all duration-500 ${k === i ? "w-8 bg-accent" : "w-1.5 bg-ink/20 hover:bg-ink/40"}`} />
          ))}
        </div>
        <button onClick={() => go(i + 1)} aria-label="Next role" className="grid size-11 place-items-center rounded-full border border-ink/10 bg-white/80 transition hover:translate-x-0.5 hover:border-accent hover:text-accent"><ArrowRight className="size-4" /></button>
      </div>
      <p className="mt-3 text-center font-mono text-[10px] uppercase tracking-[0.25em] text-muted">Drag, click or use ← →</p>
    </div>
  );
}
