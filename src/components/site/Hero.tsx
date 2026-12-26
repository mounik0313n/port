"use client";
import ThemeToggle from "./ThemeToggle";
import dynamic from "next/dynamic";
import Image from "next/image";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowRight, ArrowUpRight, BookOpen, Briefcase, Download, FolderKanban, Layers, Mail, MessageCircle, User,
} from "lucide-react";
import { Github, Linkedin } from "./BrandIcons";
import type { SiteContent } from "@/lib/types";
import Logo from "./Logo";
import { useDeferredMount } from "@/lib/useDeferredMount";

const DeployGlobe = dynamic(() => import("@/components/three/DeployGlobe"), {
  ssr: false,
  loading: () => <div className="absolute inset-0 grid place-items-center"><div className="size-56 rounded-full border border-white/5 bg-accent/5 blur-xl" /></div>,
});
const HoloAvatar = dynamic(() => import("@/components/three/HoloAvatar"), {
  ssr: false,
  loading: () => <div className="absolute inset-0 grid place-items-center"><div className="size-40 rounded-full bg-accent/20 blur-2xl animate-pulse" /></div>,
});
const HeroScene = dynamic(() => import("@/components/three/HeroScene"), {
  ssr: false,
  loading: () => <div className="absolute inset-0 grid place-items-center"><div className="size-40 rounded-full bg-accent/20 blur-2xl animate-pulse" /></div>,
});

// Entrance: a short slide only. The text is visible from the very first paint (no opacity or blur
// start), so phones show the name and intro before any JavaScript has run.
const fade = (delay: number) => ({
  initial: { y: 14 },
  animate: { y: 0 },
  transition: { duration: 0.8, delay, ease: [0.22, 1, 0.36, 1] as const },
});

function Typing({ lines }: { lines: string[] }) {
  const [i, setI] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setI((v) => (v + 1) % lines.length), 2600);
    return () => clearInterval(id);
  }, [lines.length]);
  return (
    <span className="relative inline-flex h-[1.3em] max-w-full overflow-hidden whitespace-nowrap align-bottom">
      <AnimatePresence mode="wait">
        <motion.span
          key={i}
          initial={{ y: "100%", opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: "-100%", opacity: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="text-accent"
        >
          {lines[i]}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

type Node = { x: number; y: number; title: string; sub: string; tag: string };

export default function Hero({ c, openChat }: { c: SiteContent; openChat: () => void }) {
  const p = c.profile;
  const current = c.experience[0];
  const featured = c.projects.find((x) => x.featured);
  const pub = c.publications[0];
  const nodes: Node[] = [
    current && { x: 27, y: 73, title: current.role, sub: current.company, tag: /present/i.test(current.period) ? "Now" : "Latest role" },
    featured && { x: 70, y: 10, title: featured.title, sub: featured.tags.slice(0, 3).join(" · "), tag: "Featured" },
    pub && { x: 66, y: 70, title: pub.publisher, sub: pub.series, tag: "Published" },
  ].filter(Boolean) as Node[];
  const center = { x: 55, y: 50 };
  const dock = [
    { icon: User, href: "#about", label: "About" },
    { icon: Briefcase, href: "#experience", label: "Experience" },
    { icon: FolderKanban, href: "#projects", label: "Projects" },
    { icon: BookOpen, href: "#research", label: "Research" },
    { icon: Mail, href: "#contact", label: "Contact" },
  ];
  // First-screen switches from admin (Hero & banners → Hero switches); everything extra is off by default.
  const h = c.hero ?? {};
  // Hero visual (admin → Hero switches → visual): crystal (default), globe or avatar.
  const visual = h.visual || "crystal";
  const bento = h.showBento === true;
  // Your photo on the landing section (admin → Hero switches → photo): card, chip or none.
  const photo = bento ? "none" : h.photo || "card";
  // Moving photo strip under the hero: the gallery photos (admin → Gallery), switch under Hero switches.
  const strip = h.showPhotoStrip !== false ? c.gallery.items.filter((g) => g.image) : [];
  // The 3D scene loads on the first interaction or once the page is idle, never ahead of the text.
  const show3d = useDeferredMount();

  return (
    <section id="top" className="relative isolate min-h-dvh overflow-hidden px-3 pb-10 pt-4 sm:px-6 lg:pt-8">
      {/* backdrop: dot grid, accent glow and (optionally) a huge mono portrait behind the glass */}
      <div className="dot-grid pointer-events-none absolute inset-0 -z-20 opacity-60" />
      <div className="accent-glow pointer-events-none absolute inset-0 -z-20" />
      {h.showBackdropPortrait && <motion.div
        className="pointer-events-none absolute inset-y-0 right-[-8%] -z-10 hidden w-[62%] lg:block"
        initial={{ opacity: 0, scale: 1.06 }}
        animate={{ opacity: 0.9, scale: 1 }}
        transition={{ duration: 1.6, ease: [0.22, 1, 0.36, 1] }}
        style={{ maskImage: "radial-gradient(70% 75% at 55% 40%, black 45%, transparent 80%)" }}
      >
        <Image src={p.portraitMono || p.portrait} alt="" fill priority sizes="(min-width:1024px) 60vw, 1px" quality={70} className={`object-cover object-top ${p.portraitMono ? "" : "portrait-mono"}`} />
      </motion.div>}

      <h1 className="sr-only">{p.name}, {p.role}</h1>

      {c.announcement.enabled && c.announcement.text && (
        <motion.a {...fade(0)} href={c.announcement.link || undefined}
          className="glass mx-auto mb-3 flex w-fit max-w-full items-center gap-2 !rounded-full py-1.5 pl-1.5 pr-4 text-xs sm:text-sm">
          <span className="chip chip-accent !py-0.5">New</span>
          <span className="truncate">{c.announcement.text}</span>
          {c.announcement.linkLabel && <span className="hidden shrink-0 items-center gap-1 font-medium text-accent sm:flex">{c.announcement.linkLabel} <ArrowRight className="size-3.5" /></span>}
        </motion.a>
      )}

      <motion.div {...fade(0.05)} className={`${bento ? "glass" : "rounded-[var(--radius)] border border-white/[0.06]"} mx-auto grid max-w-[1400px] grid-cols-1 overflow-hidden ${strip.length ? "lg:min-h-[calc(100dvh-12rem)]" : "lg:min-h-[calc(100dvh-4rem)]"} ${bento ? (h.showRail ? "lg:grid-cols-[64px_1fr_320px]" : "lg:grid-cols-[1fr_320px]") : ""}`}>
        {/* rail */}
        {h.showRail && <nav aria-label="Sections" className="hidden flex-col items-center gap-3 border-r border-white/60 bg-white/25 py-5 lg:flex">
          <a href="#top" aria-label="Home"><Logo className="size-11 text-ink" animate /></a>
          <Image src={p.portrait} alt="" width={36} height={36} className="mt-2 size-9 rounded-full object-cover" />
          <div className="mt-auto flex flex-col gap-2">
            {dock.map(({ icon: I, href, label }) => (
              <a key={href} href={href} aria-label={label} title={label} className="grid size-9 place-items-center rounded-xl text-muted transition hover:bg-white/70 hover:text-ink">
                <I className="size-4" />
              </a>
            ))}
          </div>
        </nav>}

        {/* workspace */}
        <div className="relative flex min-h-[560px] flex-col p-4 sm:p-6">
          <div className="dot-grid pointer-events-none absolute inset-0 opacity-40" />

          {/* top bar */}
          <div className="relative z-10 flex items-center justify-between gap-3">
            {h.showProfileChip ? (
              <div className="chip !bg-white/70 !py-1.5 !pl-1.5 !pr-3">
                <Image src={p.portrait} alt="" width={28} height={28} className="size-7 rounded-full object-cover" />
                <span className="leading-tight">
                  <span className="block text-[0.72rem] font-semibold text-ink">{p.name}</span>
                  <span className="block text-[0.62rem] text-muted">{p.role}</span>
                </span>
              </div>
            ) : (
              <a href="#top" aria-label={`${p.brand}, back to top`} className="flex items-center gap-2.5">
                <Logo className="size-10 text-ink" animate />
                <span className="font-dot text-lg font-black tracking-wider">{p.brand}</span>
              </a>
            )}
            <div className="flex items-center gap-2">
            <ThemeToggle />
            <div className="glass-dark flex items-center gap-2 rounded-full py-1.5 pl-3 pr-1.5 text-xs">
              {p.available && <span className="relative flex size-2"><span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400 opacity-75" /><span className="relative inline-flex size-2 rounded-full bg-emerald-400" /></span>}
              <span className="hidden sm:inline">{p.availabilityText}</span>
              <span className="sm:hidden">Available</span>
              <a href={p.cv} download className="grid size-7 place-items-center rounded-full bg-white/15 transition hover:bg-accent" aria-label="Download CV" title="Download CV">
                <Download className="size-3.5" />
              </a>
            </div>
            </div>
          </div>

          {/* headline */}
          <div className="relative z-10 mt-8 max-w-xl sm:mt-12">
            {photo === "chip" && (
              <motion.div {...fade(0.15)} className="mb-5 flex items-center gap-3">
                <span className="relative size-14 shrink-0 overflow-hidden rounded-full ring-2 ring-accent ring-offset-2 ring-offset-[var(--bg)]">
                  <Image src={p.portrait} alt={`Portrait of ${p.name}`} fill sizes="56px" priority className="object-cover object-top" />
                </span>
                <span className="text-sm leading-tight"><b className="block font-semibold text-ink">Hi, I&apos;m {p.shortName || p.name.split(" ")[0]}</b><span className="text-muted">{p.role}</span></span>
              </motion.div>
            )}
            <motion.p {...fade(0.2)} className="label">{p.location} · {p.role}</motion.p>
            <motion.p {...fade(0.3)} className="mt-3 text-[clamp(2.5rem,6.2vw,5rem)] font-semibold leading-[0.95] tracking-[-0.04em]" aria-hidden>
              {p.name.split(" ").slice(0, -1).join(" ")} <span className="text-gradient">{p.name.split(" ").slice(-1)[0]}</span>
            </motion.p>
            <motion.p {...fade(0.4)} className="mt-4 text-base text-ink/80 sm:text-xl">
              Building <Typing lines={p.taglines} />
            </motion.p>
            <motion.p {...fade(0.5)} className="mt-4 max-w-lg text-[15px] leading-relaxed text-ink/75 sm:text-base">{p.intro}</motion.p>
            <motion.div {...fade(0.6)} className="mt-6 flex flex-wrap gap-2">
              <a href="#projects" className="btn btn-dark">View work <ArrowRight className="size-4" /></a>
              <a href={p.cv} download className="btn btn-ghost"><Download className="size-4" /> Download CV</a>
            </motion.div>
            {!bento && c.stats.length > 0 && (
              <motion.dl {...fade(0.7)} className="mt-10 grid max-w-lg grid-cols-4 gap-4 border-t border-white/[0.07] pt-5">
                {c.stats.map((st) => (
                  <div key={st.label} className="flex flex-col-reverse gap-1.5">
                    <dt className="text-[11px] uppercase tracking-wider text-muted">{st.label}</dt>
                    <dd className="font-dot text-3xl font-black leading-none text-ink">{st.value}</dd>
                  </div>
                ))}
              </motion.dl>
            )}
          </div>

          {/* 3D + connected nodes */}
          <div className="relative z-0 -mt-6 h-[340px] sm:h-[400px] lg:absolute lg:inset-0 lg:mt-0 lg:h-auto">
            {photo === "card" && (
              <motion.figure {...fade(0.45)} className="photo-card absolute bottom-4 right-4 z-10 w-[132px] overflow-hidden rounded-[20px] border border-[var(--line)] bg-surface p-1.5 sm:w-[160px] lg:bottom-8 lg:right-8 lg:w-[210px]">
                <div className="relative aspect-[4/5] overflow-hidden rounded-[15px]">
                  <Image src={p.portrait} alt={`Portrait of ${p.name}`} fill sizes="(min-width:1024px) 210px, 160px" priority className="object-cover object-top" />
                </div>
                <figcaption className="flex items-center justify-between gap-2 px-1.5 pb-1 pt-2">
                  <span className="min-w-0 leading-tight"><b className="block truncate text-[13px] font-semibold text-ink">{p.name}</b><span className="block truncate text-[11px] text-muted">{p.role}</span></span>
                  {p.available && <span className="relative flex size-2 shrink-0" title="Available"><span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400 opacity-75" /><span className="relative inline-flex size-2 rounded-full bg-emerald-400" /></span>}
                </figcaption>
              </motion.figure>
            )}
            <div className={`absolute inset-0 ${bento ? "lg:left-[50%] xl:left-[48%]" : "lg:left-[42%]"}`}>
              {!show3d
                ? <div className="absolute inset-0 grid place-items-center" aria-hidden><div className="size-48 rounded-full bg-accent/10 blur-2xl" /></div>
                : visual === "avatar"
                ? <HoloAvatar src={h.avatarImage || "/media/avatar-cutout.png"} lines={h.avatarLines?.length ? h.avatarLines : ["Hi, I'm Mounik"]} onActivate={openChat} />
                : visual === "crystal" ? <HeroScene /> : <DeployGlobe />}
            </div>
            {h.showFloatingCards && <svg className="pointer-events-none absolute inset-0 hidden size-full lg:block" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
              {nodes.map((n, i) => (
                <path key={i} className="dashed-link" fill="none" vectorEffect="non-scaling-stroke" strokeWidth={1.2}
                  d={`M ${n.x + 11} ${n.y + 8} C ${(n.x + center.x) / 2 + 6} ${n.y + 8}, ${(n.x + center.x) / 2} ${center.y}, ${center.x} ${center.y}`} />
              ))}
            </svg>}
            {h.showFloatingCards && nodes.map((n, i) => (
              <motion.div
                key={n.title}
                {...fade(0.7 + i * 0.12)}
                className={`glass glass-solid absolute hidden w-56 !rounded-2xl p-3 lg:block ${i === 0 ? "lg:hidden xl:block" : ""}`}
                style={{ left: `${n.x}%`, top: `${n.y}%` }}
              >
                <span className="chip chip-accent !px-2 !py-0.5 !text-[0.6rem]">{n.tag}</span>
                <p className="mt-2 text-sm font-semibold leading-snug">{n.title}</p>
                <p className="mt-0.5 text-xs text-muted">{n.sub}</p>
              </motion.div>
            ))}
          </div>

          {/* minimal HUD cue in place of a second nav */}
          {!strip.length && <motion.a {...fade(0.9)} href="#experience" className="relative z-10 mt-auto hidden w-fit items-center gap-3 font-mono text-[0.65rem] uppercase tracking-[0.3em] text-ink/55 transition hover:text-accent lg:flex">
            <span className="relative h-8 w-5 rounded-full border border-ink/30"><span className="absolute left-1/2 top-1.5 h-1.5 w-0.5 -translate-x-1/2 animate-bounce rounded-full bg-accent" /></span>
            Scroll to explore
          </motion.a>}
        </div>

        {/* bento column (off in the minimal layout) */}
        {bento && <aside className="grid grid-cols-2 gap-3 border-t border-white/60 bg-white/20 p-3 lg:flex lg:flex-col lg:border-l lg:border-t-0">
          <div className="grid grid-cols-2 gap-3 col-span-2">
            {c.stats.map((s, i) => (
              <motion.a
                key={s.label}
                href={["#experience", "#research", "#projects", "#highlights"][i] || "#about"}
                {...fade(0.4 + i * 0.08)}
                className="glass group relative !rounded-2xl p-3 transition hover:-translate-y-0.5"
              >
                <div className="flex items-center justify-between text-xs font-medium">
                  {s.label}
                  <ArrowUpRight className="size-3.5 text-muted transition group-hover:text-accent" />
                </div>
                <p className="mt-3 font-dot text-4xl font-black leading-none text-ink">{s.value}</p>
                {h.showStatBars && <div className="mt-3 flex h-4 items-end gap-[3px]" aria-hidden>
                  {Array.from({ length: 10 }, (_, k) => (
                    <span key={k} className="w-[3px] rounded-full bg-ink/70" style={{ height: `${25 + ((k * 37 + i * 13) % 75)}%`, opacity: k > 6 ? 0.3 : 1 }} />
                  ))}
                </div>}
              </motion.a>
            ))}
          </div>

          <motion.div {...fade(0.75)} className="glass relative col-span-2 flex min-h-[320px] flex-1 flex-col overflow-hidden !rounded-2xl p-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-base font-semibold leading-tight">{p.name}</p>
                <p className="mt-0.5 text-xs text-muted">{p.role}</p>
              </div>
              <span className="chip chip-accent shrink-0 !px-2 !py-0.5 !text-[0.6rem]">FDE-ready</span>
            </div>
            <div className="relative mx-auto mt-4 aspect-square w-[72%]">
              <div aria-hidden className="absolute -inset-2 rounded-full border-2 border-dashed border-accent/70 motion-safe:animate-[spin_24s_linear_infinite]" />
              <div className="absolute inset-0 rounded-full bg-white ring-4 ring-white" />
              <Image src={p.portrait} alt={`Portrait of ${p.name}`} fill sizes="240px" priority className="rounded-full object-cover object-top" />
            </div>
            <div className="mt-auto flex items-end justify-between gap-2 pt-4">
              <div className="min-w-0">
                <p className="text-xs text-muted">{c.education[0]?.period}</p>
                <p className="truncate text-sm font-semibold">B.Tech CSE · LPU <span className="text-accent">●</span></p>
              </div>
              <a href="#contact" className="btn btn-dark shrink-0 whitespace-nowrap !py-2 !pl-4 !pr-2 text-sm">Hire me <span className="grid size-6 place-items-center rounded-full bg-white/15"><ArrowRight className="size-3.5" /></span></a>
            </div>
          </motion.div>

          {h.showSocialRow !== false && <div className="col-span-2 flex items-center justify-center gap-2 py-1">
            {[
              { href: p.github, icon: Github, label: "GitHub" },
              { href: p.linkedin, icon: Linkedin, label: "LinkedIn" },
              { href: `mailto:${p.email}`, icon: Mail, label: "Email" },
            ].map(({ href, icon: I, label }) => (
              <a key={label} href={href} target="_blank" rel="noopener noreferrer" aria-label={label} className="grid size-9 place-items-center rounded-xl border border-white/70 bg-white/50 text-ink/70 transition hover:text-accent">
                <I className="size-4" />
              </a>
            ))}
            <button onClick={openChat} aria-label="Open chat" className="grid size-9 place-items-center rounded-xl border border-white/70 bg-white/50 text-ink/70 transition hover:text-accent">
              <MessageCircle className="size-4" />
            </button>
            <a href="#skills" aria-label="Skills" className="grid size-9 place-items-center rounded-xl border border-white/70 bg-white/50 text-ink/70 transition hover:text-accent">
              <Layers className="size-4" />
            </a>
          </div>}
        </aside>}
      </motion.div>

      {strip.length > 0 && (
        <motion.div {...fade(0.9)} aria-label="Photos from my LinkedIn posts"
          className="group relative mx-auto mt-3 max-w-[1400px] overflow-hidden [mask-image:linear-gradient(90deg,transparent,black_6%,black_94%,transparent)]">
          <a href="#moments" className="flex w-max gap-3 py-1 group-hover:[animation-play-state:paused]" style={{ animation: `marquee ${Math.max(30, strip.length * 5)}s linear infinite` }}>
            {[...strip, ...strip].map((g, i) => (
              <figure key={i} aria-hidden={i >= strip.length}
                className="relative h-24 w-40 shrink-0 overflow-hidden rounded-2xl border border-white/70 shadow-[0_10px_30px_-18px_rgba(0,0,0,.5)] sm:h-28 sm:w-48">
                <Image src={g.image} alt={i < strip.length ? g.caption : ""} fill sizes="208px" className="object-cover transition duration-700 hover:scale-110" />
                <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 to-transparent px-3 pb-2 pt-6 text-[11px] font-medium text-snow">{g.caption}</figcaption>
              </figure>
            ))}
          </a>
        </motion.div>
      )}
    </section>
  );
}
