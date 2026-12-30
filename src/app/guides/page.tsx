import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { content as c } from "@/lib/content";
import { GUIDES } from "@/lib/guides";
import { breadcrumbs, personId, siteUrl, websiteId } from "@/lib/seo";
import { ldScript } from "@/lib/kitSchema";
import { fmtDate } from "@/lib/writing";
import { readingMinutes } from "@/components/writing/Prose";
import KitShell from "@/components/kit/KitShell";

const title = "Student Guides: Projects, Papers, Résumés & AI Agents";
const description =
  "Honest, practical guides for students: final-year projects, research and review papers, book chapters, fresher résumés, AI agents and 40 project ideas.";

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: "/guides" },
  openGraph: { type: "website", url: "/guides", title, description, images: [{ url: "/guides/opengraph-image", width: 1200, height: 630, alt: title }] },
  twitter: { card: "summary_large_image", title, description, images: ["/guides/opengraph-image"] },
};

export default function GuidesPage() {
  const base = siteUrl(c);
  const url = `${base}/guides`;
  const ld = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": `${url}#page`,
        url,
        name: title,
        description,
        inLanguage: "en-IN",
        isPartOf: { "@id": websiteId(c) },
        author: { "@id": personId(c) },
        breadcrumb: { "@id": `${url}#breadcrumb` },
        mainEntity: {
          "@type": "ItemList",
          numberOfItems: GUIDES.length,
          itemListElement: GUIDES.map((g, i) => ({ "@type": "ListItem", position: i + 1, url: `${url}/${g.slug}`, name: g.title })),
        },
      },
      { ...breadcrumbs(c, [{ name: "Guides", url }]), "@id": `${url}#breadcrumb` },
    ],
  };

  return (
    <KitShell c={c} back={{ href: "/", label: "Home" }}>
      <script type="application/ld+json" dangerouslySetInnerHTML={ldScript(ld)} />
      <p className="label">Guides · by {c.profile.name}</p>
      <h1 className="mt-3 max-w-3xl text-balance text-4xl font-semibold leading-[1.05] tracking-tight sm:text-6xl">Guides that tell you the truth.</h1>
      <p id="lead" className="mt-5 max-w-2xl text-lg leading-relaxed text-ink/75">
        Practical, honest guides for engineering students: how to build a final-year project you can defend, publish a paper or book chapter without
        falling for predatory journals, write a résumé that gets shortlisted, and build your first AI agent.
      </p>

      <ul className="mt-10 grid gap-4 md:grid-cols-2">
        {GUIDES.map((g) => (
          <li key={g.slug}>
            <Link href={`/guides/${g.slug}`} className="glass group flex h-full flex-col gap-3 p-5 transition hover:-translate-y-1 sm:p-6">
              <span className="flex items-center justify-between gap-3">
                <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted">
                  {readingMinutes(g.body)} min read · updated {fmtDate(g.updated)}
                </span>
                <ArrowUpRight className="size-5 shrink-0 text-muted transition group-hover:text-accent" aria-hidden />
              </span>
              <h2 className="text-balance text-xl font-semibold leading-snug tracking-tight">{g.title}</h2>
              <p className="text-sm leading-relaxed text-ink/75">{g.summary}</p>
              <span className="mt-auto flex flex-wrap gap-1.5 pt-1">
                {g.tags.slice(0, 3).map((t) => <span key={t} className="chip">{t}</span>)}
              </span>
            </Link>
          </li>
        ))}
      </ul>

      <section className="glass-dark mt-16 flex flex-col items-start gap-4 rounded-[var(--radius)] p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight">Tools to go with them</h2>
          <p className="mt-1 text-sm text-snow/70">Free, private and in your browser: résumé, CGPA, attendance, flowcharts, citations, PDFs and more.</p>
        </div>
        <Link href="/student-kit" className="btn btn-accent">Open the Student Kit</Link>
      </section>
    </KitShell>
  );
}
