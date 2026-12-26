import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { content as c } from "@/lib/content";
import { breadcrumbs, fitTitle, personId, shareImages, siteUrl, snippet, websiteId } from "@/lib/seo";
import { caseStudies } from "@/lib/writing";
import ArticleShell from "@/components/writing/ArticleShell";
import Prose, { readingMinutes } from "@/components/writing/Prose";
import { ArrowUpRight } from "lucide-react";

export const dynamicParams = false;

export function generateStaticParams() {
  return caseStudies().map((x) => ({ slug: x.slug }));
}

const find = (slug: string) => caseStudies().find((x) => x.slug === slug);

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const x = find((await params).slug);
  if (!x) return {};
  const title = fitTitle(c, x.seoTitle || x.title);
  const description = snippet(x.seoDescription || x.summary);
  const images = shareImages(c, x.cover);
  return {
    title: { absolute: title },
    description,
    keywords: [...x.tags, ...x.stack],
    alternates: { canonical: `/case-studies/${x.slug}` },
    openGraph: { type: "article", title, description, url: `/case-studies/${x.slug}`, images, authors: [c.profile.name] },
    twitter: { card: "summary_large_image", title, description, images },
  };
}

export default async function CaseStudyPage({ params }: { params: Promise<{ slug: string }> }) {
  const x = find((await params).slug);
  if (!x) notFound();
  const url = `${siteUrl(c)}/case-studies/${x.slug}`;
  const ld = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Article",
        "@id": `${url}#article`,
        headline: x.title,
        description: snippet(x.summary, 300),
        url,
        inLanguage: "en-IN",
        image: shareImages(c, x.cover)[0].url,
        author: { "@id": personId(c), "@type": "Person", name: c.profile.name, url: `${siteUrl(c)}/` },
        publisher: { "@id": personId(c) },
        isPartOf: { "@id": websiteId(c) },
        keywords: [...x.tags, ...x.stack].join(", "),
        about: x.client,
        articleSection: "Case study",
        mainEntityOfPage: url,
        breadcrumb: { "@id": `${url}#breadcrumb` },
      },
      { ...breadcrumbs(c, [{ name: "Case studies", url: `${siteUrl(c)}/#caseStudies` }, { name: x.title, url }]), "@id": `${url}#breadcrumb` },
    ],
  };
  return (
    <ArticleShell
      c={c}
      back={{ href: "/#caseStudies", label: "Case studies" }}
      cover={x.cover}
      coverAlt={x.title}
      head={
        <>
          <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, "\\u003c") }} />
          <p className="label">Case study · {readingMinutes(x.body)} min read</p>
          <h1 className="mt-3 text-balance text-4xl font-semibold leading-[1.05] tracking-tight sm:text-5xl">{x.title}</h1>
          <p className="mt-4 text-lg leading-relaxed text-ink/75">{x.summary}</p>
          <dl className="mt-6 grid gap-3 text-sm sm:grid-cols-3">
            {[["Client", x.client], ["Role", x.role], ["When", x.period]].filter(([, v]) => v).map(([k, v]) => (
              <div key={k} className="glass p-3"><dt className="label">{k}</dt><dd className="mt-1 font-medium">{v}</dd></div>
            ))}
          </dl>
        </>
      }
    >
      {x.metrics.length > 0 && (
        <div className="mb-10 grid gap-3 sm:grid-cols-3">
          {x.metrics.map((m) => (
            <div key={m.label} className="glass-dark rounded-[var(--radius)] p-5">
              <p className="font-dot text-3xl font-black text-accent">{m.value}</p>
              <p className="mt-1 text-sm text-snow/70">{m.label}</p>
            </div>
          ))}
        </div>
      )}
      <Prose body={x.body} />
      {x.stack.length > 0 && (
        <div className="mt-10">
          <p className="label">Stack</p>
          <div className="mt-3 flex flex-wrap gap-2">{x.stack.map((s) => <span key={s} className="chip">{s}</span>)}</div>
        </div>
      )}
      {x.links.length > 0 && (
        <div className="mt-8 flex flex-wrap gap-2">
          {x.links.map((l) => <a key={l.url} href={l.url} target="_blank" rel="noopener noreferrer" className="btn btn-dark">{l.label} <ArrowUpRight className="size-4" /></a>)}
        </div>
      )}
    </ArticleShell>
  );
}
