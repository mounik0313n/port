import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpRight, Lock, Sparkles, WifiOff } from "lucide-react";
import { content as c } from "@/lib/content";
import { KIT_GROUPS, KIT_TOOLS } from "@/lib/studentKit";
import { kitJsonLd, ldScript } from "@/lib/kitSchema";
import KitShell from "@/components/kit/KitShell";
import { TOOL_ICONS } from "@/components/kit/icons";

const title = "Free Student Kit: Résumé, CGPA, PDF & Research Tools";
const description =
  "11 free student tools: résumé builder, ATS check, CGPA and attendance by university, roadmap, PDF merger, flowcharts, citations, similarity check. No sign-up.";

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  keywords: [...new Set(KIT_TOOLS.flatMap((t) => t.keywords.slice(0, 2))), "student tools", "free tools for students India"],
  alternates: { canonical: "/student-kit" },
  openGraph: { type: "website", url: "/student-kit", title, description, images: [{ url: "/student-kit/opengraph-image", width: 1200, height: 630, alt: title }] },
  twitter: { card: "summary_large_image", title, description, images: ["/student-kit/opengraph-image"] },
};

const PROMISES = [
  { icon: Lock, title: "Private by design", text: "No account and no uploads. What you type is saved only in this browser." },
  { icon: Sparkles, title: "Free, no watermark", text: "No paywall at download, no ads, no trial that runs out." },
  { icon: WifiOff, title: "Light and fast", text: "No tracking scripts; heavy parts (PDF, diagrams) load only on the tool that needs them." },
];

export default function StudentKitPage() {
  if (c.studentKit?.enabled === false) notFound();
  const kit = c.studentKit;
  return (
    <KitShell c={c} back={{ href: "/", label: "Home" }}>
      <script type="application/ld+json" dangerouslySetInnerHTML={ldScript(kitJsonLd(c))} />
      <p className="label">Student Kit · by {c.profile.name}</p>
      <h1 className="mt-3 max-w-3xl text-balance text-4xl font-semibold leading-[1.05] tracking-tight sm:text-6xl">{kit?.title || "Free Student Kit"}</h1>
      <p id="lead" className="mt-5 max-w-2xl text-lg leading-relaxed text-ink/75">{kit?.intro}</p>

      <nav aria-label="Tool groups" className="mt-8 flex flex-wrap gap-2">
        {KIT_GROUPS.map((g) => <a key={g.id} href={`#${g.id.replace(/\W+/g, "-").toLowerCase()}`} className="chip transition hover:border-accent hover:text-accent">{g.id}</a>)}
        <Link href="/guides" className="chip transition hover:border-accent hover:text-accent">Guides</Link>
      </nav>

      {KIT_GROUPS.map((g) => (
        <section key={g.id} id={g.id.replace(/\W+/g, "-").toLowerCase()} aria-labelledby={`${g.id}-h`} className="mt-12 scroll-mt-24">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <h2 id={`${g.id}-h`} className="text-2xl font-semibold tracking-tight">{g.id}</h2>
            <p className="text-sm text-muted">{g.blurb}</p>
          </div>
          <ul className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {KIT_TOOLS.filter((t) => t.group === g.id).map((t) => {
              const Icon = TOOL_ICONS[t.slug];
              return (
                <li key={t.slug}>
                  <Link href={`/student-kit/${t.slug}`} className="glass group flex h-full flex-col gap-3 p-5 transition hover:-translate-y-1">
                    <span className="flex items-center justify-between">
                      <span className="grid size-11 place-items-center rounded-2xl bg-accent-solid text-on-accent">{Icon && <Icon className="size-5" aria-hidden />}</span>
                      <ArrowUpRight className="size-5 text-muted transition group-hover:text-accent" aria-hidden />
                    </span>
                    <h3 className="text-xl font-semibold tracking-tight">{t.name}</h3>
                    <p className="text-sm leading-relaxed text-ink/75">{t.short}</p>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      ))}

      <section aria-labelledby="why" className="mt-16">
        <h2 id="why" className="text-2xl font-semibold tracking-tight">Why this kit</h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-3">
          {PROMISES.map((p) => (
            <div key={p.title} className="glass p-5">
              <p.icon className="size-5 text-accent" aria-hidden />
              <h3 className="mt-3 font-semibold">{p.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-ink/75">{p.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section aria-labelledby="built" className="glass-dark mt-16 rounded-[var(--radius)] p-6 sm:p-8">
        <p className="label !text-snow/60">Who made this</p>
        <h2 id="built" className="mt-2 text-2xl font-semibold tracking-tight">Built by a student who needed it</h2>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-snow/75">
          I&apos;m {c.profile.name}, an {c.profile.role.toLowerCase()}. I built these for placement season: the tools I wanted, without sign-up walls or
          watermarks. Ideas or bugs? Tell me and I&apos;ll add them.
        </p>
        <div className="mt-5 flex flex-wrap gap-2">
          <Link href="/#contact" className="btn btn-accent">Suggest a tool</Link>
          <Link href="/products" className="btn border border-white/15 bg-white/10 text-snow">More products</Link>
        </div>
      </section>
    </KitShell>
  );
}
