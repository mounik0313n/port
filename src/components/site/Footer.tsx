import type { SiteContent } from "@/lib/types";
import Link from "next/link";
import Logo from "./Logo";

export default function Footer({ c }: { c: SiteContent }) {
  return (
    <footer className="mx-auto max-w-[1400px] px-3 pb-24 pt-6 sm:px-6">
      <div className="glass flex flex-col items-center justify-between gap-4 p-6 text-sm sm:flex-row">
        <p className="flex items-center gap-3 font-dot text-2xl font-black tracking-wider"><Logo className="size-10 text-ink" />{c.profile.brand}</p>
        <p className="text-muted">© {new Date().getFullYear()} {c.profile.name}. Built with Next.js & Three.js.</p>
        <nav className="flex flex-wrap justify-center gap-x-4 gap-y-2" aria-label="Footer">
          <Link href="/products" className="hover:text-accent">Products</Link>
          {c.studentKit?.enabled !== false && <Link href="/student-kit" className="hover:text-accent">Student Kit</Link>}
          <Link href="/guides" className="hover:text-accent">Guides</Link>
          <Link href="/privacy" className="hover:text-accent">Privacy</Link>
          <Link href="/disclaimer" className="hover:text-accent">Disclaimer</Link>
          <Link href="/resume" className="hover:text-accent">Résumé</Link>
          <Link href="/faq" className="hover:text-accent">FAQ</Link>
          <a href={c.profile.github} target="_blank" rel="noopener noreferrer" className="hover:text-accent">GitHub</a>
          <a href={c.profile.linkedin} target="_blank" rel="noopener noreferrer" className="hover:text-accent">LinkedIn</a>
          <a href={`mailto:${c.profile.email}`} className="hover:text-accent">Email</a>
        </nav>
      </div>
    </footer>
  );
}
