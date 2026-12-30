import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
import { content as c } from "@/lib/content";
import { GUIDES, findGuide, guideSections, wordCount } from "@/lib/guides";
import { KIT_TOOLS } from "@/lib/studentKit";
import { breadcrumbs, isoDate, personId, siteUrl, websiteId } from "@/lib/seo";
import { ldScript } from "@/lib/kitSchema";
import { fmtDate } from "@/lib/writing";
import Prose, { readingMinutes } from "@/components/writing/Prose";
import KitShell from "@/components/kit/KitShell";
import ShareRow from "@/components/kit/ShareRow";
import { TOOL_ICONS } from "@/components/kit/icons";

export const dynamicParams = false;

export function generateStaticParams() {
  return GUIDES.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const g = findGuide((await params).slug);
  if (!g) return {};
  const path = `/guides/${g.slug}`;
  const image = { url: `${path}/opengraph-image`, width: 1200, height: 630, alt: g.title };
  const published = isoDate(g.updated);
  return {
    title: { absolute: g.seoTitle },
    description: g.seoDescription,
    keywords: g.tags,
    alternates: { canonical: path },
    openGraph: {
      type: "article",
      url: path,
      title: g.seoTitle,
      description: g.seoDescription,
      images: [image],
      authors: [c.profile.name],
      publishedTime: published,
      modifiedTime: published,
      tags: g.tags,
    },
    twitter: { card: "summary_large_image", title: g.seoTitle, description: g.seoDescription, images: [image.url] },
  };
}

export default async function GuidePage({ params }: { params: Promise<{ slug: string }> }) {
  const g = findGuide((await params).slug);
  if (!g) notFound();
  const base = siteUrl(c);
  const url = `${base}/guides/${g.slug}`;
  const { intro, sections } = guideSections(g.body);
  const tools = g.tools.map((s) => KIT_TOOLS.find((t) => t.slug === s)).filter((t): t is (typeof KIT_TOOLS)[number] => !!t);
  const more = GUIDES.filter((x) => x.slug !== g.slug);
  const date = isoDate(g.updated);

  const ld = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Article",
        "@id": `${url}#article`,
        headline: g.title.slice(0, 110),
        description: g.seoDescription,
        url,
        mainEntityOfPage: url,
        inLanguage: "en-IN",
        image: `${url}/opengraph-image`,
        datePublished: date,
        dateModified: date,
        wordCount: wordCount(g.body),
        keywords: g.tags.join(", "),
        articleSection: "Guide",
        author: { "@type": "Person", "@id": personId(c), name: c.profile.name, url: `${base}/` },
        publisher: { "@id": personId(c) },
        isPartOf: { "@id": websiteId(c) },
        breadcrumb: { "@id": `${url}#breadcrumb` },
        speakable: { "@type": "SpeakableSpecification", cssSelector: ["#lead", "#intro"] },
      },
      {
        "@type": "FAQPage",
        "@id": `${url}#faq`,
        mainEntity: g.faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
      },
      { ...breadcrumbs(c, [{ name: "Guides", url: `${base}/guides` }, { name: g.title, url }]), "@id": `${url}#breadcrumb` },
    ],
  };

  return (
    <KitShell c={c} back={{ href: "/guides", label: "All guides" }} wide={false}>
      <script type="application/ld+json" dangerouslySetInnerHTML={ldScript(ld)} />
      <nav aria-label="Breadcrumb" className="label">
        <Link href="/" className="hover:text-accent">Home</Link> / <Link href="/guides" className="hover:text-accent">Guides</Link> /{" "}
        <span aria-current="page">{g.title}</span>
      </nav>
      <h1 className="mt-4 text-balance text-3xl font-semibold leading-[1.08] tracking-tight sm:text-5xl">{g.title}</h1>
      <p id="lead" className="mt-4 text-lg leading-relaxed text-ink/75">{g.summary}</p>
      <p className="mt-4 font-mono text-xs text-muted">
        By <Link href="/" className="text-ink hover:text-accent">{c.profile.name}</Link> · Updated <time dateTime={g.updated}>{fmtDate(g.updated)}</time> ·{" "}
        {readingMinutes(g.body)} min read
      </p>

      {sections.length > 2 && (
        <nav aria-labelledby="toc-title" className="glass mt-8 p-5">
          <p id="toc-title" className="label">On this page</p>
          <ol className="mt-3 grid gap-1.5 text-sm sm:grid-cols-2">
            {sections.map((s, i) => (
              <li key={s.id} className="flex gap-2">
                <span className="font-mono text-muted">{String(i + 1).padStart(2, "0")}</span>
                <a href={`#${s.id}`} className="hover:text-accent">{s.heading}</a>
              </li>
            ))}
          </ol>
        </nav>
      )}

      <article className="mt-10">
        {intro && <div id="intro"><Prose body={intro} /></div>}
        {sections.map((s) => (
          <section key={s.id} id={s.id} aria-labelledby={`${s.id}-h`} className="mt-10 scroll-mt-24">
            <h2 id={`${s.id}-h`} className="text-2xl font-semibold tracking-tight">{s.heading}</h2>
            {s.body && <div className="mt-4"><Prose body={s.body} /></div>}
          </section>
        ))}
      </article>

      <p className="mt-10 text-sm leading-relaxed text-muted">
        This guide is general advice from personal experience, not official guidance from any university, journal or employer. Your institution&apos;s and publisher&apos;s rules come first. <Link href="/disclaimer" className="underline underline-offset-4 hover:text-accent">Full disclaimer</Link>
      </p>
      <div className="mt-6"><ShareRow url={`${base}/guides/${g.slug}`} text={`${g.title}:`} /></div>

      {tools.length > 0 && (
        <section aria-labelledby="tools-title" className="mt-14">
          <h2 id="tools-title" className="text-2xl font-semibold tracking-tight">Free tools for this</h2>
          <ul className="mt-4 grid gap-2 sm:grid-cols-2">
            {tools.map((t) => {
              const Icon = TOOL_ICONS[t.slug];
              return (
                <li key={t.slug}>
                  <Link href={`/student-kit/${t.slug}`} className="glass group flex items-center gap-3 px-4 py-3 text-sm transition hover:-translate-y-0.5">
                    <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-accent-solid text-on-accent">{Icon && <Icon className="size-4" aria-hidden />}</span>
                    <span className="min-w-0 flex-1"><span className="font-medium">{t.name}</span><span className="block truncate text-muted">{t.short}</span></span>
                    <ArrowUpRight className="size-4 shrink-0 text-muted transition group-hover:text-accent" aria-hidden />
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      <section id="faq" aria-labelledby="faq-title" className="mt-14 scroll-mt-24">
        <h2 id="faq-title" className="text-2xl font-semibold tracking-tight">Questions</h2>
        <div className="mt-4 divide-y divide-[var(--line)] border-y border-[var(--line)]">
          {g.faq.map((f) => (
            <section key={f.q} className="py-5">
              <h3 className="text-lg font-semibold leading-snug tracking-tight">{f.q}</h3>
              <p className="mt-1.5 leading-relaxed text-ink/80">{f.a}</p>
            </section>
          ))}
        </div>
      </section>

      <section aria-labelledby="more-title" className="mt-14">
        <h2 id="more-title" className="label">More guides</h2>
        <ul className="mt-4 grid gap-2 sm:grid-cols-2">
          {more.map((m) => (
            <li key={m.slug}>
              <Link href={`/guides/${m.slug}`} className="glass group flex items-center justify-between gap-3 px-4 py-3 text-sm transition hover:-translate-y-0.5">
                <span className="min-w-0 font-medium">{m.title}</span>
                <ArrowUpRight className="size-4 shrink-0 text-muted transition group-hover:text-accent" aria-hidden />
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </KitShell>
  );
}
