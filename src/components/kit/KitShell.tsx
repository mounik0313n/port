import Link from "next/link";
import { ArrowLeft, LayoutGrid } from "lucide-react";
import type { SiteContent } from "@/lib/types";
import Footer from "@/components/site/Footer";
import Logo from "@/components/site/Logo";
import ThemeToggle from "@/components/site/ThemeToggle";

/** Frame for the Student Kit and Products pages: slim glass header, wide content, footer. */
export default function KitShell({ c, back, children, wide = true }: { c: SiteContent; back: { href: string; label: string }; children: React.ReactNode; wide?: boolean }) {
  return (
    <>
      <header className="sticky top-3 z-40 flex justify-center px-3 print:hidden">
        <nav className="glass flex w-full max-w-6xl items-center gap-1.5 !rounded-full p-1.5" aria-label="Student Kit">
          <Link href={back.href} className="flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm hover:bg-[var(--bg)]"><ArrowLeft className="size-4" /> {back.label}</Link>
          <Link href="/student-kit" className="hidden items-center gap-1.5 rounded-full px-3 py-1.5 text-sm hover:bg-[var(--bg)] sm:flex"><LayoutGrid className="size-4" /> Student Kit</Link>
          <Link href="/guides" className="hidden rounded-full px-3 py-1.5 text-sm hover:bg-[var(--bg)] sm:block">Guides</Link>
          <Link href="/products" className="hidden rounded-full px-3 py-1.5 text-sm hover:bg-[var(--bg)] md:block">Products</Link>
          <Link href="/" className="ml-auto flex items-center gap-2 rounded-full bg-ink py-1 pl-1 pr-3 font-dot text-sm font-black tracking-wider text-white"><Logo className="size-7 text-ink" />{c.profile.brand}</Link>
          <ThemeToggle className="!size-8" />
        </nav>
      </header>
      <main id="main" className={`mx-auto px-4 pb-16 pt-10 sm:px-6 ${wide ? "max-w-6xl" : "max-w-3xl"}`}>{children}</main>
      <div className="print:hidden"><Footer c={c} /></div>
    </>
  );
}
