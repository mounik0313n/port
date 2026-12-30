import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AlertTriangle, ArrowUpRight, Lock } from "lucide-react";
import { content as c } from "@/lib/content";
import { KIT_TOOLS, findTool } from "@/lib/studentKit";
import { ldScript, toolJsonLd } from "@/lib/kitSchema";
import KitShell from "@/components/kit/KitShell";
import ShareRow from "@/components/kit/ShareRow";
import { siteUrl } from "@/lib/seo";
import { TOOL_ICONS } from "@/components/kit/icons";
import ResumeBuilder from "@/components/kit/ResumeBuilder";
import AtsChecker from "@/components/kit/AtsChecker";
import CgpaCalculator from "@/components/kit/CgpaCalculator";
import AttendanceCalculator from "@/components/kit/AttendanceCalculator";
import CoverLetter from "@/components/kit/CoverLetter";
import StudyTimer from "@/components/kit/StudyTimer";
import RoadmapMaker from "@/components/kit/RoadmapMaker";
import PdfMerger from "@/components/kit/PdfMerger";
import FlowchartMaker from "@/components/kit/FlowchartMaker";
import SimilarityChecker from "@/components/kit/SimilarityChecker";
import CitationGenerator from "@/components/kit/CitationGenerator";

export const dynamicParams = false;

export function generateStaticParams() {
  return c.studentKit?.enabled === false ? [] : KIT_TOOLS.map((t) => ({ tool: t.slug }));
}

const TOOLS: Record<string, () => React.ReactNode> = {
  "resume-builder": () => <ResumeBuilder />,
  "ats-checker": () => <AtsChecker />,
  "cgpa-calculator": () => <CgpaCalculator />,
  "attendance-calculator": () => <AttendanceCalculator />,
  "cover-letter": () => <CoverLetter />,
  "study-timer": () => <StudyTimer />,
  "roadmap-maker": () => <RoadmapMaker />,
  "pdf-merger": () => <PdfMerger />,
  "flowchart-maker": () => <FlowchartMaker />,
  "similarity-checker": () => <SimilarityChecker />,
  "citation-generator": () => <CitationGenerator />,
};

export async function generateMetadata({ params }: { params: Promise<{ tool: string }> }): Promise<Metadata> {
  const t = findTool((await params).tool);
  if (!t) return {};
  const path = `/student-kit/${t.slug}`;
  const image = { url: `${path}/opengraph-image`, width: 1200, height: 630, alt: t.seoTitle };
  return {
    title: { absolute: t.seoTitle },
    description: t.seoDescription,
    keywords: t.keywords,
    alternates: { canonical: path },
    openGraph: { type: "website", url: path, title: t.seoTitle, description: t.seoDescription, images: [image] },
    twitter: { card: "summary_large_image", title: t.seoTitle, description: t.seoDescription, images: [image.url] },
  };
}

const slugify = (q: string) => q.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60);

export default async function ToolPage({ params }: { params: Promise<{ tool: string }> }) {
  const t = findTool((await params).tool);
  if (!t || c.studentKit?.enabled === false) notFound();
  const Icon = TOOL_ICONS[t.slug];
  const others = KIT_TOOLS.filter((x) => x.slug !== t.slug);
  return (
    <KitShell c={c} back={{ href: "/student-kit", label: "All tools" }}>
      <script type="application/ld+json" dangerouslySetInnerHTML={ldScript(toolJsonLd(c, t))} />
      <div className="print:hidden">
        <nav aria-label="Breadcrumb" className="label">
          <Link href="/" className="hover:text-accent">Home</Link> / <Link href="/student-kit" className="hover:text-accent">Student Kit</Link> / <span aria-current="page">{t.name}</span>
        </nav>
        <div className="mt-4 flex items-center gap-3">
          <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-accent-solid text-on-accent">{Icon && <Icon className="size-5" aria-hidden />}</span>
          <h1 className="text-balance text-3xl font-semibold leading-tight tracking-tight sm:text-5xl">{t.name}</h1>
        </div>
        <p id="lead" className="mt-4 max-w-3xl text-base leading-relaxed text-ink/75 sm:text-lg">{t.lead}</p>
        <p className="mt-3 flex items-center gap-2 text-xs text-muted"><Lock className="size-3.5" aria-hidden /> Free · no sign-up · saved only in this browser</p>
      </div>

      <div className="mt-8">{TOOLS[t.slug]?.()}</div>

      <p role="note" className="mt-6 flex gap-2.5 rounded-xl border border-[var(--line)] p-3 text-sm leading-relaxed text-ink/80 print:hidden">
        <AlertTriangle className="mt-0.5 size-4 shrink-0 text-accent" aria-hidden />
        <span><strong className="font-semibold text-ink">Disclaimer:</strong> {t.disclaimer} <Link href="/disclaimer" className="underline underline-offset-4 hover:text-accent">Full disclaimer</Link></span>
      </p>

      <div className="mt-8"><ShareRow url={`${siteUrl(c)}/student-kit/${t.slug}`} text={`Free ${t.name} for students (no sign-up):`} /></div>

      <div className="print:hidden">
        <section id="how" aria-labelledby="how-title" className="mt-16 scroll-mt-24">
          <h2 id="how-title" className="text-2xl font-semibold tracking-tight">How to use it</h2>
          <ol className="mt-4 grid gap-3 sm:grid-cols-2">
            {t.steps.map((s, i) => (
              <li key={s} className="glass flex gap-3 p-4 text-sm leading-relaxed">
                <span className="font-dot text-xl font-black text-accent">{i + 1}</span>
                <span className="text-ink/85">{s}</span>
              </li>
            ))}
          </ol>
        </section>

        <section id="faq" aria-labelledby="faq-title" className="mt-14 scroll-mt-24">
          <h2 id="faq-title" className="text-2xl font-semibold tracking-tight">Questions</h2>
          <div className="mt-4 divide-y divide-[var(--line)] border-y border-[var(--line)]">
            {t.faq.map((f) => (
              <section key={f.q} id={slugify(f.q)} className="py-5">
                <h3 className="text-lg font-semibold leading-snug tracking-tight">{f.q}</h3>
                <p className="mt-1.5 leading-relaxed text-ink/80">{f.a}</p>
              </section>
            ))}
          </div>
        </section>

        <section aria-labelledby="more-title" className="mt-14">
          <h2 id="more-title" className="label">More free tools</h2>
          <ul className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {others.map((o) => (
              <li key={o.slug}>
                <Link href={`/student-kit/${o.slug}`} className="glass group flex items-center justify-between gap-3 px-4 py-3 text-sm transition hover:-translate-y-0.5">
                  <span className="min-w-0"><span className="font-medium">{o.name}</span><span className="block truncate text-muted">{o.short}</span></span>
                  <ArrowUpRight className="size-4 shrink-0 text-muted transition group-hover:text-accent" aria-hidden />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </KitShell>
  );
}
