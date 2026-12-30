import Link from "next/link";
import { ArrowUpRight, Check } from "lucide-react";
import type { Product, SiteContent, Solution } from "@/lib/types";
import { KIT_TOOLS } from "@/lib/studentKit";
import { Github } from "./BrandIcons";
import Reveal from "./Reveal";
import Section from "./Section";

const isInternal = (url: string) => url.startsWith("/") || url.startsWith("#");

function SmartLink({ href, className, children, label }: { href: string; className: string; children: React.ReactNode; label?: string }) {
  return isInternal(href)
    ? <Link href={href} className={className} aria-label={label}>{children}</Link>
    : <a href={href} target="_blank" rel="noopener noreferrer" className={className} aria-label={label}>{children}</a>;
}

export function ProductCard({ p, full = false }: { p: Product; full?: boolean }) {
  const isKit = p.link === "/student-kit";
  return (
    <article className="glass flex h-full flex-col p-5 sm:p-6">
      <div className="flex flex-wrap items-center gap-2">
        <span className="chip">{p.category}</span>
        <span className="chip chip-accent">{p.status}</span>
        {p.price && <span className="chip">{p.price}</span>}
        <span className="ml-auto font-mono text-[11px] text-muted">{p.platforms}</span>
      </div>
      <h3 className="mt-4 text-2xl font-semibold tracking-tight">{p.name}</h3>
      <p className="mt-1.5 text-sm font-medium leading-relaxed text-ink/85">{p.tagline}</p>
      <p className="mt-3 text-sm leading-relaxed text-ink/70">{p.description}</p>
      <ul className={`mt-4 grid gap-1.5 text-sm ${full ? "sm:grid-cols-2" : ""}`}>
        {(full ? p.features : p.features.slice(0, 3)).map((f) => (
          <li key={f} className="flex gap-2 leading-snug text-ink/80"><Check className="mt-0.5 size-4 shrink-0 text-accent" aria-hidden />{f}</li>
        ))}
      </ul>
      {isKit && (
        <div className="mt-4 flex flex-wrap gap-1.5">
          {KIT_TOOLS.map((t) => (
            <Link key={t.slug} href={`/student-kit/${t.slug}`} className="chip transition hover:border-accent hover:text-accent">{t.name}</Link>
          ))}
        </div>
      )}
      {full && p.stack.length > 0 && <p className="mt-4 font-mono text-xs text-muted">{p.stack.join(" · ")}</p>}
      <div className="mt-auto flex flex-wrap gap-2 pt-5">
        {p.link && (
          <SmartLink href={p.link} className="btn btn-accent !py-2 text-sm" label={`${p.linkLabel || "Open"}: ${p.name}`}>
            {p.linkLabel || "Open"} <ArrowUpRight className="size-4" aria-hidden />
          </SmartLink>
        )}
        {p.github && (
          <a href={p.github} target="_blank" rel="noopener noreferrer" className="btn btn-ghost !py-2 text-sm"><Github className="size-4" /> Code</a>
        )}
      </div>
    </article>
  );
}

export function SolutionCard({ s, full = false }: { s: Solution; full?: boolean }) {
  return (
    <article className="card-flat flex h-full flex-col rounded-[var(--radius)] border border-[var(--line)] p-5">
      <h3 className="text-lg font-semibold leading-snug tracking-tight">{s.title}</h3>
      <p className="mt-1 text-xs text-muted">{s.forWho}</p>
      <p className="mt-3 text-sm leading-relaxed text-ink/80">{s.outcome}</p>
      {full && (
        <ul className="mt-3 grid gap-1.5 text-sm">
          {s.deliverables.map((d) => <li key={d} className="flex gap-2 text-ink/80"><Check className="mt-0.5 size-4 shrink-0 text-accent" aria-hidden />{d}</li>)}
        </ul>
      )}
      <div className="mt-auto pt-4">
        <p className="label">Proof</p>
        <ul className="mt-2 flex flex-wrap gap-1.5">
          {s.proof.map((l) => (
            <li key={l.url}>
              <SmartLink href={l.url} className="chip transition hover:border-accent hover:text-accent">{l.label} <ArrowUpRight className="size-3" aria-hidden /></SmartLink>
            </li>
          ))}
        </ul>
      </div>
    </article>
  );
}

/** Home page section: product cards, then the solutions row. */
export default function ProductsSection({ c, index }: { c: SiteContent; index: number }) {
  const products = (c.products ?? []).filter((p) => p.featured !== false);
  const solutions = c.solutions ?? [];
  if (!products.length && !solutions.length) return null;
  return (
    <Section id="products" index={index} label="Products" title="Products & solutions.">
      {products.length > 0 && (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {products.map((p, i) => <Reveal key={p.name} delay={i * 0.06} className="h-full"><ProductCard p={p} /></Reveal>)}
        </div>
      )}
      {solutions.length > 0 && (
        <div className="mt-12">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <h3 className="text-2xl font-semibold tracking-tight">What I build for teams</h3>
            <Link href="/products" className="flex items-center gap-1 text-sm text-ink/80 hover:text-accent">All products & solutions <ArrowUpRight className="size-4" aria-hidden /></Link>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {solutions.map((s) => <SolutionCard key={s.title} s={s} />)}
          </div>
        </div>
      )}
    </Section>
  );
}
