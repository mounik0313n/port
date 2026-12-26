import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { content as c } from "@/lib/content";
import { breadcrumbs, fitTitle, isoDate, isVisible, personId, shareImages, siteUrl, snippet, websiteId } from "@/lib/seo";
import { blogPosts, fmtDate } from "@/lib/writing";
import ArticleShell from "@/components/writing/ArticleShell";
import Prose, { readingMinutes } from "@/components/writing/Prose";

export const dynamicParams = false;

export function generateStaticParams() {
  return blogPosts().map((x) => ({ slug: x.slug }));
}

const find = (slug: string) => blogPosts().find((x) => x.slug === slug);

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const x = find((await params).slug);
  if (!x) return {};
  const title = fitTitle(c, x.seoTitle || x.title);
  const description = snippet(x.seoDescription || x.summary);
  const images = shareImages(c, x.cover);
  return {
    title: { absolute: title },
    description,
    keywords: x.tags,
    alternates: { canonical: `/blog/${x.slug}` },
    openGraph: { type: "article", title, description, url: `/blog/${x.slug}`, publishedTime: isoDate(x.date), images, authors: [c.profile.name] },
    twitter: { card: "summary_large_image", title, description, images },
  };
}

// The home page lists posts in the Blog section when it is on, otherwise alongside the case studies.
const backLink = () => (isVisible(c, "blog") ? { href: "/#blog", label: "Blog" } : { href: "/#caseStudies", label: "Writing" });

export default async function BlogPage({ params }: { params: Promise<{ slug: string }> }) {
  const x = find((await params).slug);
  if (!x) notFound();
  const url = `${siteUrl(c)}/blog/${x.slug}`;
  const ld = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BlogPosting",
        "@id": `${url}#article`,
        headline: x.title,
        description: snippet(x.summary, 300),
        datePublished: isoDate(x.date),
        dateModified: isoDate(x.date),
        url,
        inLanguage: "en-IN",
        image: shareImages(c, x.cover)[0].url,
        author: { "@id": personId(c), "@type": "Person", name: c.profile.name, url: `${siteUrl(c)}/` },
        publisher: { "@id": personId(c) },
        isPartOf: { "@id": websiteId(c) },
        keywords: x.tags.join(", "),
        mainEntityOfPage: url,
        breadcrumb: { "@id": `${url}#breadcrumb` },
      },
      { ...breadcrumbs(c, [{ name: "Writing", url: `${siteUrl(c)}${backLink().href}` }, { name: x.title, url }]), "@id": `${url}#breadcrumb` },
    ],
  };
  return (
    <ArticleShell
      c={c}
      back={backLink()}
      cover={x.cover}
      coverAlt={x.title}
      head={
        <>
          <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, "\\u003c") }} />
          <p className="label"><time dateTime={x.date}>{fmtDate(x.date)}</time> · {readingMinutes(x.body)} min read</p>
          <h1 className="mt-3 text-balance text-4xl font-semibold leading-[1.05] tracking-tight sm:text-5xl">{x.title}</h1>
          <p className="mt-4 text-lg leading-relaxed text-ink/75">{x.summary}</p>
          <div className="mt-4 flex flex-wrap gap-2">{x.tags.map((t) => <span key={t} className="chip">{t}</span>)}</div>
        </>
      }
    >
      <Prose body={x.body} />
    </ArticleShell>
  );
}
