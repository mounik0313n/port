"use client";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { Download } from "lucide-react";
import type { SiteContent } from "@/lib/types";
import Logo from "./Logo";
import ThemeToggle from "./ThemeToggle";

/** Floating glass nav that appears once the hero has scrolled away. */
export default function TopBar({ c }: { c: SiteContent }) {
  const [show, setShow] = useState(false);
  const [current, setCurrent] = useState("");
  useEffect(() => {
    const on = () => setShow(window.scrollY > window.innerHeight * 0.8);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  // Highlight the section being read.
  useEffect(() => {
    const els = c.sections.map((s) => document.getElementById(s.id)).filter((e): e is HTMLElement => !!e);
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) if (e.isIntersecting) setCurrent(e.target.id);
    }, { rootMargin: "-45% 0px -50% 0px" });
    els.forEach((e) => io.observe(e));
    return () => io.disconnect();
  }, [c.sections]);
  const links = c.sections.filter((s) => s.visible && !["posts", "faq", "github", "blog", "collaborations"].includes(s.id));
  return (
    <AnimatePresence>
      {show && (
        <motion.header initial={{ y: -80, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -80, opacity: 0 }} transition={{ type: "spring", damping: 26, stiffness: 240 }}
          className="fixed inset-x-0 top-3 z-40 flex justify-center px-3">
          <nav aria-label="Main" className="glass flex max-w-full items-center gap-1 overflow-x-auto !rounded-full p-1.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            <a href="#top" className="flex shrink-0 items-center gap-2 rounded-full bg-ink py-1 pl-1 pr-3 font-dot text-sm font-black tracking-wider text-white"><Logo className="size-7 text-ink" />{c.profile.brand}</a>
            {links.map((l) => (
              <a key={l.id} href={`#${l.id}`} aria-current={current === l.id ? "true" : undefined}
                className={`relative hidden shrink-0 rounded-full px-3 py-1.5 text-sm transition md:block ${current === l.id ? "bg-[var(--bg)] text-ink" : "text-ink/70 hover:bg-[var(--bg)] hover:text-ink"}`}>
                {l.label}
                {current === l.id && <motion.span layoutId="nav-dot" className="absolute inset-x-3 -bottom-px h-0.5 rounded-full bg-accent" />}
              </a>
            ))}
            {c.studentKit?.enabled !== false && (
              <Link href="/student-kit" className="shrink-0 rounded-full px-3 py-1.5 text-sm text-ink/70 transition hover:bg-[var(--bg)] hover:text-ink">Student Kit</Link>
            )}
            <ThemeToggle className="ml-1 !size-8" />
            <a href={c.profile.cv} download className="ml-1 flex shrink-0 items-center gap-1.5 rounded-full bg-accent px-3 py-1.5 text-sm font-medium text-on-accent"><Download className="size-3.5" /> CV</a>
          </nav>
        </motion.header>
      )}
    </AnimatePresence>
  );
}
