"use client";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Download } from "lucide-react";
import type { SiteContent } from "@/lib/types";
import Logo from "./Logo";
import ThemeToggle from "./ThemeToggle";

/** Floating glass nav that appears once the hero has scrolled away. */
export default function TopBar({ c }: { c: SiteContent }) {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const on = () => setShow(window.scrollY > window.innerHeight * 0.8);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  const links = c.sections.filter((s) => s.visible && !["posts", "faq", "github", "blog", "collaborations"].includes(s.id));
  return (
    <AnimatePresence>
      {show && (
        <motion.header initial={{ y: -80, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -80, opacity: 0 }} transition={{ type: "spring", damping: 26, stiffness: 240 }}
          className="fixed inset-x-0 top-3 z-40 flex justify-center px-3">
          <nav aria-label="Main" className="glass flex max-w-full items-center gap-1 overflow-x-auto !rounded-full p-1.5">
            <a href="#top" className="flex shrink-0 items-center gap-2 rounded-full bg-ink py-1 pl-1 pr-3 font-dot text-sm font-black tracking-wider text-white"><Logo className="size-7 text-ink" />{c.profile.brand}</a>
            {links.map((l) => (
              <a key={l.id} href={`#${l.id}`} className="hidden shrink-0 rounded-full px-3 py-1.5 text-sm text-ink/75 transition hover:bg-[var(--glass-strong)] hover:text-ink md:block">{l.label}</a>
            ))}
            <ThemeToggle className="ml-1 !size-8" />
            <a href={c.profile.cv} download className="ml-1 flex shrink-0 items-center gap-1.5 rounded-full bg-accent px-3 py-1.5 text-sm font-medium text-on-accent"><Download className="size-3.5" /> CV</a>
          </nav>
        </motion.header>
      )}
    </AnimatePresence>
  );
}
