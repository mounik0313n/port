"use client";
import { useRef, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion, useInView, useMotionValue, useSpring, useTransform } from "motion/react";
import { ArrowUpRight, Award, Plus, Trophy } from "lucide-react";
import type { SiteContent } from "@/lib/types";

type A = SiteContent["achievements"][number];
const MEDALS: Record<string, { label: string; face: string; ink: string; rank: string; h: number }> = {
  gold: { label: "Gold", rank: "1", h: 200, face: "linear-gradient(160deg,#fbe9a6,#d9a73a 55%,#a97817)", ink: "#4a3203" },
  silver: { label: "Silver", rank: "2", h: 150, face: "linear-gradient(160deg,#ffffff,#c3c8cf 55%,#8d949d)", ink: "#2b3036" },
  bronze: { label: "Bronze", rank: "3", h: 115, face: "linear-gradient(160deg,#f6cfab,#c07b42 55%,#8a4e1f)", ink: "#3d1f07" },
};
const label = (m?: string) => MEDALS[m ?? ""]?.label ?? (m === "honour" ? "Honour" : "Podium");

function Disc({ medal }: { medal?: string }) {
  const m = MEDALS[medal ?? ""];
  if (m) return <span className="grid size-9 shrink-0 place-items-center rounded-full font-mono text-sm font-bold shadow-[inset_0_1px_0_rgba(255,255,255,.7),0_4px_10px_-4px_rgba(0,0,0,.35)]" style={{ background: m.face, color: m.ink }}>{m.rank}</span>;
  const I = medal === "honour" ? Award : Trophy;
  return <span className={`grid size-9 shrink-0 place-items-center rounded-full ${medal === "honour" ? "bg-accent-solid text-on-accent" : "border border-ink/15 bg-white text-ink"}`}><I className="size-4" strokeWidth={1.75} /></span>;
}

/** A 3D podium for the best gold, silver and bronze; it tilts with the pointer and rises into view. */
function Podium({ top }: { top: A[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const seen = useInView(ref, { once: true, amount: 0.3 });
  const mx = useMotionValue(0), my = useMotionValue(0);
  const ry = useSpring(useTransform(mx, [-0.5, 0.5], [-10, 10]), { stiffness: 120, damping: 18 });
  const rx = useSpring(useTransform(my, [-0.5, 0.5], [8, -4]), { stiffness: 120, damping: 18 });
  const order = [top.find((a) => a.medal === "silver"), top.find((a) => a.medal === "gold"), top.find((a) => a.medal === "bronze")].filter(Boolean) as A[];
  return (
    <div ref={ref} style={{ perspective: "1400px" }}
      onMouseMove={(e) => { const r = e.currentTarget.getBoundingClientRect(); mx.set((e.clientX - r.left) / r.width - 0.5); my.set((e.clientY - r.top) / r.height - 0.5); }}
      onMouseLeave={() => { mx.set(0); my.set(0); }}>
      <motion.div style={{ rotateX: rx, rotateY: ry, transformStyle: "preserve-3d" }} className="mx-auto grid max-w-4xl grid-cols-3 items-end gap-3 sm:gap-6">
        {order.map((a, k) => {
          const m = MEDALS[a.medal!];
          const delay = [0.15, 0, 0.3][k];
          return (
            <div key={a.title} className="flex flex-col items-stretch" style={{ transformStyle: "preserve-3d" }}>
              <motion.div
                initial={{ opacity: 0, y: -40, rotateX: 30 }} animate={seen ? { opacity: 1, y: 0, rotateX: 0 } : {}}
                transition={{ type: "spring", stiffness: 140, damping: 16, delay: 0.55 + delay }}
                whileHover={{ y: -8, z: 40 }}
                className="group relative mb-3 block overflow-hidden rounded-2xl bg-white shadow-[0_24px_50px_-24px_rgba(0,0,0,.5)]" style={{ transform: "translateZ(30px)" }}>
                <div className="relative aspect-[4/5]">
                  {a.image && <Image src={a.image} alt={`${a.title}, ${a.event}`} fill sizes="(min-width:640px) 280px, 33vw" className="object-cover transition duration-700 group-hover:scale-105" />}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/5 to-transparent" />
                  <div className="absolute inset-x-2.5 bottom-2.5 text-snow sm:inset-x-4 sm:bottom-4">
                    <p className="text-xs font-semibold leading-snug sm:text-base">{a.title}</p>
                    <p className="mt-0.5 hidden text-xs text-snow/75 sm:block">{a.event}</p>
                  </div>
                </div>
                {a.link && <a href={a.link} target="_blank" rel="noopener noreferrer" className="absolute inset-0 z-10" aria-label={`${a.title}, ${a.event}`} />}
              </motion.div>
              {/* the step: a top face and a front face */}
              <motion.div initial={{ scaleY: 0 }} animate={seen ? { scaleY: 1 } : {}} transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1], delay }}
                style={{ height: m.h, transformOrigin: "bottom" }} className="relative">
                <div className="absolute inset-x-0 -top-3 h-3 rounded-t-lg" style={{ background: m.face, filter: "brightness(1.15)", transform: "perspective(300px) rotateX(55deg)", transformOrigin: "bottom" }} />
                <div className="absolute inset-0 grid place-items-center rounded-b-xl rounded-t-sm shadow-[inset_0_1px_0_rgba(255,255,255,.8),0_20px_40px_-20px_rgba(0,0,0,.5)]" style={{ background: m.face }}>
                  <div className="text-center" style={{ color: m.ink }}>
                    <p className="font-dot text-5xl font-black leading-none sm:text-6xl">{m.rank}</p>
                    <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.25em] opacity-80">{m.label}</p>
                  </div>
                </div>
              </motion.div>
            </div>
          );
        })}
      </motion.div>
      <div aria-hidden className="mx-auto h-6 max-w-4xl rounded-[50%] bg-black/15 blur-xl" />
    </div>
  );
}

/** Podium for the top three, then every other result as a row that opens to show its photo. */
export default function MedalBoard({ items }: { items: A[] }) {
  const top = ["gold", "silver", "bronze"].map((m) => items.find((a) => a.medal === m)).filter(Boolean) as A[];
  const rest = items.filter((a) => !top.includes(a));
  const [open, setOpen] = useState<number | null>(null);
  const [all, setAll] = useState(false);
  if (!items.length) return null;
  return (
    <div>
      {top.length === 3 && <Podium top={top} />}
      {rest.length > 0 && !all && (
        <div className="mt-8 text-center"><button type="button" onClick={() => setAll(true)} className="btn btn-ghost">See all {items.length} results</button></div>
      )}
      {rest.length > 0 && all && (
        <ol className="mx-auto mt-10 grid max-w-4xl gap-2">
          {rest.map((a, n) => {
            const on = open === n;
            return (
              <motion.li key={a.title + a.event} layout initial={{ opacity: 0, y: 14 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: n * 0.05 }}
                className={`overflow-hidden rounded-2xl border transition-colors ${on ? "border-accent/40 bg-white/85" : "border-ink/[0.06] bg-white/50 hover:bg-white/75"}`}>
                <button type="button" onClick={() => setOpen(on ? null : n)} aria-expanded={on} className="flex w-full items-center gap-4 px-4 py-3 text-left">
                  <Disc medal={a.medal} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-semibold">{a.title}</span>
                    <span className="block truncate text-sm text-muted">{a.event} · {a.date}</span>
                  </span>
                  <span className="sr-only">{label(a.medal)}</span>
                  {a.image && <span className="relative hidden h-10 w-14 shrink-0 overflow-hidden rounded-lg sm:block"><Image src={a.image} alt="" fill sizes="56px" className="object-cover" /></span>}
                  <Plus className={`size-4 shrink-0 text-muted transition-transform duration-300 ${on ? "rotate-45 text-accent" : ""}`} />
                </button>
                <AnimatePresence initial={false}>
                  {on && (
                    <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}>
                      <div className="grid gap-4 px-4 pb-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end">
                        {a.image && (
                          <div className="relative aspect-[16/9] overflow-hidden rounded-xl">
                            <Image src={a.image} alt={`${a.title}, ${a.event}`} fill sizes="(min-width:896px) 700px, 100vw" className="object-cover" />
                          </div>
                        )}
                        {a.link && <a href={a.link} target="_blank" rel="noopener noreferrer" className="btn btn-dark w-fit">See the post <ArrowUpRight className="size-4" /></a>}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.li>
            );
          })}
        </ol>
      )}
    </div>
  );
}
