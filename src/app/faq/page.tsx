import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
import { content as c } from "@/lib/content";
import { blogPosts, caseStudies } from "@/lib/writing";
import { breadcrumbs, personId, shareImages, siteUrl, snippet, websiteId } from "@/lib/seo";
import ArticleShell from "@/components/writing/ArticleShell";

// Questions people (and answer engines) ask about Mounik, each with a short, direct answer.
// Edited in the admin under "FAQ"; kept off the home page so the landing stays uncluttered.

const title = `About ${c.profile.name}: FAQ`;
const description = snippet(c.faq[0]?.a || c.meta.description);

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: "/faq" },
  openGraph: { type: "website", url: "/faq", title, description, images: shareImages(c) },
  twitter: { card: "summary_large_image", title, description, images: shareImages(c) },
};

const slugify = (q: string) => q.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60);

export default function FaqPage() {
  const faq = c.faq.filter((f) => f.q?.trim() && f.a?.trim());
  if (!faq.length) notFound();
  const url = `${siteUrl(c)}/faq`;
  const ld = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "FAQPage",
        "@id": `${url}#faq`,
        url,
        name: title,
        inLanguage: "en-IN",
        isPartOf: { "@id": websiteId(c) },
        about: { "@id": personId(c) },
        breadcrumb: { "@id": `${url}#breadcrumb` },
        mainEntity: faq.map((f) => ({
          "@type": "Question",
          name: f.q,
          url: `${url}#${slugify(f.q)}`,
          acceptedAnswer: { "@type": "Answer", text: f.a },
        })),
      },
      { ...breadcrumbs(c, [{ name: "FAQ", url }]), "@id": `${url}#breadcrumb` },
    ],
  };
  const reading = [
    { href: "/resume", label: "Résumé (text version)" },
    { href: c.profile.cv, label: "CV (PDF)" },
    ...caseStudies().map((x) => ({ href: `/case-studies/${x.slug}`, label: x.title })),
    ...blogPosts().map((x) => ({ href: `/blog/${x.slug}`, label: x.title })),
    { href: "/#contact", label: "Contact Mounik" },
  ];

  return (
    <ArticleShell
      c={c}
      back={{ href: "/", label: "Home" }}
      coverAlt=""
      head={
        <>
          <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, "\\u003c") }} />
          <p className="label">FAQ</p>
          <h1 className="mt-3 text-balance text-4xl font-semibold leading-[1.05] tracking-tight sm:text-5xl">About {c.profile.name}</h1>
          <p className="mt-4 text-lg leading-relaxed text-ink/75">Short answers to what recruiters and collaborators ask most.</p>
        </>
      }
    >
      <div className="divide-y divide-[var(--line)] border-y border-[var(--line)]">
        {faq.map((f) => (
          <section key={f.q} id={slugify(f.q)} className="scroll-mt-24 py-6">
            <h2 className="text-xl font-semibold leading-snug tracking-tight">{f.q}</h2>
            <p className="mt-2 leading-relaxed text-ink/80">{f.a}</p>
          </section>
        ))}
      </div>
      <h2 className="mt-12 font-mono text-xs uppercase tracking-[0.18em] text-muted">Further reading</h2>
      <ul className="mt-4 grid gap-2 sm:grid-cols-2">
        {reading.map((r) => (
          <li key={r.href}>
            <Link href={r.href} className="glass group flex items-center justify-between gap-3 px-4 py-3 text-sm transition hover:-translate-y-0.5">
              <span className="min-w-0">{r.label}</span>
              <ArrowUpRight className="size-4 shrink-0 text-muted transition group-hover:text-accent" />
            </Link>
          </li>
        ))}
      </ul>
    </ArticleShell>
  );
}
