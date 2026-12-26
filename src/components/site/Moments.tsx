"use client";
import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from "react";
import Image from "next/image";
import { AnimatePresence, motion, useInView } from "motion/react";
import { ArrowLeft, ArrowRight, ArrowUpRight, Pause, Play } from "lucide-react";

export type Slide = { image: string; title: string; date?: string; excerpt?: string; url?: string };
const MS = 5500;

/** Full-width slideshow of every photo from the LinkedIn posts (edit under "posts" and "gallery" in admin). */
export default function Moments({ slides }: { slides: Slide[] }) {
  const [i, setI] = useState(0);
  const [dir, setDir] = useState(1);
  const [paused, setPaused] = useState(false);
  const [hover, setHover] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const rail = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: 0.4 });
  const running = !paused && !hover && inView && slides.length > 1;
  const go = useCallback((n: number) => {
    setDir(n > i || (i === slides.length - 1 && n === 0) ? 1 : -1);
    setI((n + slides.length) % slides.length);
  }, [i, slides.length]);

  useEffect(() => {
    if (!running || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setTimeout(() => go(i + 1), MS);
    return () => clearTimeout(id);
  }, [running, i, go]);

  // keep the active thumbnail in view without scrolling the page
  useEffect(() => {
    const r = rail.current, el = r?.children[i] as HTMLElement | undefined;
    if (r && el) r.scrollTo({ left: el.offsetLeft - r.clientWidth / 2 + el.clientWidth / 2, behavior: "smooth" });
  }, [i]);

  if (!slides.length) return null;
  const s = slides[i];
  const onKey = (e: KeyboardEvent) => {
    if (e.key === "ArrowRight") { e.preventDefault(); go(i + 1); }
    if (e.key === "ArrowLeft") { e.preventDefault(); go(i - 1); }
  };

  return (
    <div ref={ref} onKeyDown={onKey} tabIndex={0} aria-roledescription="carousel" aria-label="Moments from LinkedIn" className="outline-none">
      <div onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}
        className="relative aspect-[4/5] overflow-hidden rounded-[28px] bg-ink shadow-[0_40px_80px_-40px_rgba(0,0,0,.6)] sm:aspect-[16/9] lg:aspect-[21/9]">
        <AnimatePresence initial={false} custom={dir}>
          <motion.div key={s.image + i} custom={dir} className="absolute inset-0"
            initial={{ opacity: 0, x: `${dir * 6}%` }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: `${dir * -6}%` }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
            drag="x" dragConstraints={{ left: 0, right: 0 }} dragElastic={0.2}
            onDragEnd={(_, d) => { if (d.offset.x < -60) go(i + 1); else if (d.offset.x > 60) go(i - 1); }}>
            {/* blurred fill so portrait photos and certificates are never cropped */}
            <Image src={s.image} alt="" fill sizes="10vw" className="scale-110 object-cover opacity-60 blur-2xl" aria-hidden />
            <motion.div className="absolute inset-0" initial={{ scale: 1.08 }} animate={{ scale: 1 }} transition={{ duration: MS / 1000 + 1, ease: "linear" }}>
              <Image src={s.image} alt={s.title} fill sizes="(min-width:1024px) 1200px, 100vw" className="object-contain" priority={i === 0} draggable={false} />
            </motion.div>
          </motion.div>
        </AnimatePresence>
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/10 to-black/30" />

        {/* story-style progress */}
        <div className="absolute inset-x-4 top-4 flex gap-1 sm:inset-x-6">
          {slides.map((_, n) => (
            <span key={n} className="h-[3px] flex-1 overflow-hidden rounded-full bg-white/25">
              <span className="block h-full origin-left bg-white" style={n < i ? { transform: "scaleX(1)" } : n === i
                ? { animation: `toolkit-progress ${MS}ms linear forwards`, animationPlayState: running ? "running" : "paused" } : { transform: "scaleX(0)" }} key={n === i ? `a${i}` : n} />
            </span>
          ))}
        </div>

        <div className="absolute inset-x-5 bottom-5 flex flex-col gap-4 text-snow sm:inset-x-8 sm:bottom-7 sm:flex-row sm:items-end sm:justify-between">
          <AnimatePresence mode="wait">
            <motion.div key={i} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.45, delay: 0.15 }} className="max-w-2xl">
              <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-snow/70">{String(i + 1).padStart(2, "0")} / {String(slides.length).padStart(2, "0")}{s.date && <> · {s.date}</>}</p>
              <h3 className="mt-2 text-balance text-2xl font-semibold leading-tight tracking-tight sm:text-4xl">{s.title}</h3>
              {s.excerpt && <p className="mt-2 hidden max-w-xl text-sm leading-relaxed text-snow/80 sm:line-clamp-2">{s.excerpt}</p>}
              {s.url && <a href={s.url} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-snow px-4 py-2 text-sm font-medium text-[#111] transition hover:bg-accent hover:text-on-accent">Read the post <ArrowUpRight className="size-4" /></a>}
            </motion.div>
          </AnimatePresence>
          <div className="flex shrink-0 gap-2">
            <button type="button" onClick={() => setPaused((v) => !v)} aria-label={paused ? "Play slideshow" : "Pause slideshow"} className="grid size-11 place-items-center rounded-full border border-white/30 bg-white/10 backdrop-blur transition hover:bg-white hover:text-ink">{paused ? <Play className="size-4" /> : <Pause className="size-4" />}</button>
            <button type="button" onClick={() => go(i - 1)} aria-label="Previous photo" className="grid size-11 place-items-center rounded-full border border-white/30 bg-white/10 backdrop-blur transition hover:bg-white hover:text-ink"><ArrowLeft className="size-4" /></button>
            <button type="button" onClick={() => go(i + 1)} aria-label="Next photo" className="grid size-11 place-items-center rounded-full bg-snow text-[#111] transition hover:bg-accent hover:text-on-accent"><ArrowRight className="size-4" /></button>
          </div>
        </div>
      </div>

      <div ref={rail} className="relative mt-3 flex gap-2 overflow-x-auto pb-2 [scrollbar-width:none]">
        {slides.map((t, n) => (
          <button key={t.image + n} type="button" onClick={() => go(n)} aria-label={`Show ${t.title}`} aria-current={n === i}
            className={`relative h-14 w-24 shrink-0 overflow-hidden rounded-xl transition duration-300 sm:h-16 sm:w-28 ${n === i ? "ring-2 ring-accent ring-offset-2 ring-offset-[var(--bg)]" : "opacity-50 grayscale hover:opacity-100 hover:grayscale-0"}`}>
            <Image src={t.image} alt="" fill sizes="112px" className="object-cover" />
          </button>
        ))}
      </div>
    </div>
  );
}
