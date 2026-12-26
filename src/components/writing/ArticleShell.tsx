import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, Download } from "lucide-react";
import type { SiteContent } from "@/lib/types";
import Footer from "@/components/site/Footer";
import Logo from "@/components/site/Logo";

/** Shared frame for case-study and blog pages: slim glass header, cover, content, footer. */
export default function ArticleShell({ c, back, head, children, cover, coverAlt }: { c: SiteContent; back: { href: string; label: string }; head: React.ReactNode; cover?: string; coverAlt: string; children: React.ReactNode }) {
  return (
    <>
      <header className="sticky top-3 z-40 flex justify-center px-3">
        <nav className="glass flex w-full max-w-3xl items-center gap-2 !rounded-full p-1.5" aria-label="Article">
          <Link href={back.href} className="flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm hover:bg-white"><ArrowLeft className="size-4" /> {back.label}</Link>
          <Link href="/" className="ml-auto flex items-center gap-2 rounded-full bg-ink py-1 pl-1 pr-3 font-dot text-sm font-black tracking-wider text-white"><Logo className="size-7 text-ink" />{c.profile.brand}</Link>
          <a href={c.profile.cv} download className="flex items-center gap-1.5 rounded-full bg-accent px-3 py-1.5 text-sm font-medium text-on-accent"><Download className="size-3.5" /> CV</a>
        </nav>
      </header>
      <main className="mx-auto max-w-3xl px-4 pb-16 pt-10 sm:px-6">
        {head}
        {cover && (
          <div className="relative mt-8 aspect-[16/9] overflow-hidden rounded-[var(--radius)] border border-white shadow-lg">
            <Image src={cover} alt={coverAlt} fill priority sizes="(min-width:768px) 768px, 100vw" className="object-cover" />
          </div>
        )}
        <div className="mt-10">{children}</div>
      </main>
      <Footer c={c} />
    </>
  );
}

