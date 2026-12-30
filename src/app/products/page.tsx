import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { content as c } from "@/lib/content";
import { ldScript, productsJsonLd } from "@/lib/kitSchema";
import { shareImages } from "@/lib/seo";
import KitShell from "@/components/kit/KitShell";
import { ProductCard, SolutionCard } from "@/components/site/ProductsSection";

const title = `Products & Solutions · ${c.profile.name}`;
const description =
  "Free Student Kit, the Saathi life companion app and a live AI career assistant, plus the AI and data systems I build for teams: RAG, SQL agents, dashboards.";

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: "/products" },
  openGraph: { type: "website", url: "/products", title, description, images: shareImages(c) },
  twitter: { card: "summary_large_image", title, description, images: shareImages(c) },
};

export default function ProductsPage() {
  const products = c.products ?? [];
  const solutions = c.solutions ?? [];
  if (!products.length && !solutions.length) notFound();
  return (
    <KitShell c={c} back={{ href: "/", label: "Home" }}>
      <script type="application/ld+json" dangerouslySetInnerHTML={ldScript(productsJsonLd(c))} />
      <p className="label">Products & solutions</p>
      <h1 className="mt-3 max-w-3xl text-balance text-4xl font-semibold leading-[1.05] tracking-tight sm:text-6xl">Things I&apos;ve shipped, and what I can build for you.</h1>
      <p id="lead" className="mt-5 max-w-2xl text-lg leading-relaxed text-ink/75">
        {c.profile.name} builds AI and data products end to end. {products.length} products are live today, and every solution below has a public project or case study behind it.
      </p>

      <section aria-labelledby="products-title" className="mt-12">
        <h2 id="products-title" className="text-2xl font-semibold tracking-tight">Products</h2>
        <div className="mt-5 grid gap-5 lg:grid-cols-2">
          {products.map((p) => <ProductCard key={p.name} p={p} full />)}
        </div>
      </section>

      <section aria-labelledby="solutions-title" className="mt-16">
        <h2 id="solutions-title" className="text-2xl font-semibold tracking-tight">Solutions for teams</h2>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink/70">Forward-deployed style: I sit with your team, find the workflow that hurts, ship a working version fast and measure it.</p>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          {solutions.map((s) => <SolutionCard key={s.title} s={s} full />)}
        </div>
      </section>

      <section className="glass-dark mt-16 flex flex-col items-start gap-4 rounded-[var(--radius)] p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight">Have a workflow that hurts?</h2>
          <p className="mt-1 text-sm text-snow/70">{c.profile.availabilityText}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/#contact" className="btn btn-accent">Start a conversation</Link>
          <a href={c.profile.cv} download className="btn border border-white/15 bg-white/10 text-snow">Download CV</a>
        </div>
      </section>
    </KitShell>
  );
}
