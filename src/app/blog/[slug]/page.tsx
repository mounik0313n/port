import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { content as c } from "@/lib/content";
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
  const title = x.seoTitle || x.title;
  const description = x.seoDescription || x.summary;
  return {
    title,
    description,
    keywords: x.tags,
    alternates: { canonical: `/blog/${x.slug}` },
    openGraph: { type: "article", title, description, url: `/blog/${x.slug}`, publishedTime: x.date, images: x.cover && !x.cover.endsWith(".svg") ? [x.cover] : undefined, authors: [c.profile.name] },
    twitter: { card: "summary_large_image", title, description },
  };
}

export default async function BlogPage({ params }: { params: Promise<{ slug: string }> }) {
  const x = find((await params).slug);
  if (!x) notFound();
  const url = `${c.meta.url}/blog/${x.slug}`;
  const ld = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    "@id": `${url}#article`,
    headline: x.title,
    description: x.summary,
    datePublished: x.date,
    url,
    image: x.cover ? `${c.meta.url}${x.cover}` : undefined,
    author: { "@type": "Person", "@id": `${c.meta.url.replace(/\/$/, "")}/#person`, name: c.profile.name, url: c.meta.url },
    keywords: x.tags.join(", "),
    mainEntityOfPage: url,
  };
  return (
    <ArticleShell
      c={c}
      back={{ href: "/#blog", label: "Blog" }}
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
