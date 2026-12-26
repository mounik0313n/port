import type { SiteContent } from "@/lib/types";
import Logo from "./Logo";

export default function Footer({ c }: { c: SiteContent }) {
  return (
    <footer className="mx-auto max-w-[1400px] px-3 pb-24 pt-6 sm:px-6">
      <div className="glass flex flex-col items-center justify-between gap-4 p-6 text-sm sm:flex-row">
        <p className="flex items-center gap-3 font-dot text-2xl font-black tracking-wider"><Logo className="size-10 text-ink" />{c.profile.brand}</p>
        <p className="text-muted">© {new Date().getFullYear()} {c.profile.name}. Built with Next.js & Three.js.</p>
        <div className="flex gap-4">
          <a href={c.profile.github} target="_blank" rel="noopener noreferrer" className="hover:text-accent">GitHub</a>
          <a href={c.profile.linkedin} target="_blank" rel="noopener noreferrer" className="hover:text-accent">LinkedIn</a>
          <a href={`mailto:${c.profile.email}`} className="hover:text-accent">Email</a>
        </div>
      </div>
    </footer>
  );
}
