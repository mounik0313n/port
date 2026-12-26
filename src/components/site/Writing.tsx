import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { SiteContent } from "@/lib/types";
import { blogPosts, caseStudies, fmtDate } from "@/lib/writing";
import Section from "./Section";
import Reveal from "./Reveal";
import { isVisible } from "@/lib/seo";

type P = { c: SiteContent; index: number };

export function CaseStudies({ c, index }: P) {
  const list = caseStudies();
  // With the Blog section off, link the posts here so they are never orphaned pages.
  const notes = isVisible(c, "blog") ? [] : blogPosts();
  if (!list.length) return null;
  return (
    <Section id="caseStudies" index={index} label="Case studies" title="Deployed, end to end." intro="Problem, what I built on the ground, and what changed.">
      <div className="grid gap-4 lg:grid-cols-2">
        {list.map((x, i) => (
          <Reveal key={x.slug} delay={i * 0.06}>
            <Link href={`/case-studies/${x.slug}`} className="glass group flex h-full flex-col overflow-hidden transition hover:-translate-y-1">
              <div className="relative aspect-[16/8] overflow-hidden">
                {x.cover && <Image src={x.cover} alt="" fill sizes="(min-width:1024px) 50vw, 100vw" className="object-cover transition duration-700 group-hover:scale-105" />}
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
                <div className="absolute inset-x-4 bottom-4 flex flex-wrap gap-2">
                  {x.metrics.slice(0, 3).map((m) => (
                    <span key={m.label} className="rounded-full bg-black/55 px-3 py-1 text-xs text-snow"><b className="text-accent">{m.value}</b> {m.label}</span>
                  ))}
                </div>
              </div>
              <div className="flex flex-1 flex-col p-5 sm:p-6">
                <p className="font-mono text-xs text-muted">{x.client} · {x.period}</p>
                <h3 className="mt-2 text-xl font-semibold leading-snug">{x.title}</h3>
                <p className="mt-2 line-clamp-3 text-sm text-ink/75">{x.summary}</p>
                <span className="mt-auto inline-flex items-center gap-1 pt-4 text-sm font-medium text-accent">Read the case study <ArrowUpRight className="size-4 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" /></span>
              </div>
            </Link>
          </Reveal>
        ))}
      </div>
      {notes.length > 0 && (
        <p className="mt-6 text-sm text-muted">
          <span className="font-mono text-xs uppercase tracking-[0.16em]">Field notes</span>
          {notes.map((x) => (
            <span key={x.slug}>
              <span className="px-2 text-ink/25">/</span>
              <Link href={`/blog/${x.slug}`} className="text-ink/80 underline decoration-ink/20 underline-offset-4 transition hover:text-accent hover:decoration-accent">{x.title}</Link>
            </span>
          ))}
        </p>
      )}
    </Section>
  );
}

export function Blog({ index }: P) {
  const list = blogPosts();
  if (!list.length) return null;
  return (
    <Section id="blog" index={index} label="Blog" title="Field notes." intro="Short write-ups on building, deploying and what broke along the way.">
      <div className="grid grid-cols-[minmax(0,1fr)] gap-3">
        {list.map((x, i) => (
          <Reveal key={x.slug} delay={i * 0.05}>
            <Link href={`/blog/${x.slug}`} className="glass group flex items-center gap-4 p-3 pr-5 transition hover:-translate-y-0.5 sm:gap-5">
              <span className="relative hidden h-20 w-32 shrink-0 overflow-hidden rounded-xl sm:block">
                {x.cover && <Image src={x.cover} alt="" fill sizes="128px" className="object-cover transition duration-500 group-hover:scale-105" />}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-mono text-xs text-muted">{fmtDate(x.date)} · {x.tags.slice(0, 2).join(" · ")}</span>
                <span className="mt-1 block text-lg font-semibold leading-snug">{x.title}</span>
                <span className="mt-0.5 block truncate text-sm text-ink/70">{x.summary}</span>
              </span>
              <ArrowUpRight className="size-5 shrink-0 text-muted transition group-hover:text-accent" />
            </Link>
          </Reveal>
        ))}
      </div>
    </Section>
  );
}
