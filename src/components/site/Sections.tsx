import Image from "next/image";
import { ArrowUpRight, Award, BookMarked, GitFork, GraduationCap, Star, Trophy, Users } from "lucide-react";
import type { Repo, SiteContent } from "@/lib/types";
import Section from "./Section";
import Reveal from "./Reveal";
import TiltCard from "./TiltCard";
import Spotlight from "./Spotlight";
import Gallery from "./Gallery";

type P = { c: SiteContent; index: number };

export function About({ c, index }: P) {
  return (
    <Section id="about" index={index} label="About" title="Data in, decisions out.">
      <div className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
        <Reveal className="glass p-6 sm:p-8">
          <div className="space-y-4 text-[1.05rem] leading-relaxed text-ink/85">
            {c.about.paragraphs.map((t, i) => <p key={i}>{t}</p>)}
          </div>
          <div className="mt-6 flex flex-wrap gap-2">
            {c.about.focus.map((f) => <span key={f} className="chip">{f}</span>)}
          </div>
        </Reveal>
        <Reveal delay={0.1} className="glass p-6 sm:p-8">
          <p className="label flex items-center gap-2"><GraduationCap className="size-4" /> Education</p>
          <ol className="mt-5 space-y-5">
            {c.education.map((e) => (
              <li key={e.school} className="flex gap-3">
                {e.logo && <Image src={e.logo} alt="" width={40} height={40} className="size-10 shrink-0 rounded-xl border border-white bg-white object-contain p-1" />}
                <div>
                  <p className="text-sm font-semibold leading-snug">{e.degree}</p>
                  <p className="text-sm text-muted">{e.school}</p>
                  <p className="mt-1 font-mono text-xs text-muted">{e.period} · <span className="text-accent">{e.score}</span></p>
                </div>
              </li>
            ))}
          </ol>
        </Reveal>
      </div>
    </Section>
  );
}

export function Experience({ c, index }: P) {
  return (
    <Section id="experience" index={index} label="Experience" title="Where I've shipped." intro="Internships where I turned telemetry, campaigns and applications into dashboards people use.">
      <ol className="relative space-y-4 before:absolute before:left-[19px] before:top-2 before:h-[calc(100%-1rem)] before:w-px before:bg-gradient-to-b before:from-accent before:to-transparent sm:before:left-[23px]">
        {c.experience.map((x, i) => (
          <li key={x.company + x.role} className="relative pl-12 sm:pl-16">
            <span className="absolute left-0 top-5 grid size-10 place-items-center overflow-hidden rounded-xl border border-white bg-white shadow sm:size-12">
              {x.logo ? <Image src={x.logo} alt={`${x.company} logo`} width={48} height={48} className="size-full object-contain p-1" /> : <span className="size-2 rounded-full bg-accent" />}
            </span>
            <Reveal delay={i * 0.05}>
              <TiltCard max={3} className="p-5 sm:p-7">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <h3 className="text-lg font-semibold sm:text-xl">{x.role}</h3>
                    <p className="text-sm text-muted">{x.company} · {x.location}</p>
                  </div>
                  <span className={`chip ${i === 0 ? "chip-accent" : ""}`}>{x.period}</span>
                </div>
                <ul className="mt-4 grid gap-2 text-sm leading-relaxed text-ink/80 md:grid-cols-2">
                  {x.points.map((pt) => (
                    <li key={pt} className="flex gap-2"><span className="mt-2 size-1.5 shrink-0 rounded-full bg-accent" />{pt}</li>
                  ))}
                </ul>
                <div className="mt-4 flex flex-wrap gap-1.5">{x.tags.map((t) => <span key={t} className="chip">{t}</span>)}</div>
              </TiltCard>
            </Reveal>
          </li>
        ))}
      </ol>
    </Section>
  );
}

export function Research({ c, index }: P) {
  return (
    <Section id="research" index={index} label="Research & certifications" title="Published and certified.">
      <div className="grid gap-4 lg:grid-cols-3">
        {c.publications.map((p, i) => (
          <Reveal key={p.title} delay={i * 0.08}>
            <TiltCard max={5} className="flex h-full flex-col p-5 sm:p-6">
              {p.cover ? (
                <div className="relative mx-auto mb-5 grid h-56 w-full place-items-center rounded-2xl bg-gradient-to-br from-white/70 to-accent/15">
                  <div className="relative h-48 w-full max-w-[220px] transition duration-500 group-hover:-translate-y-1 group-hover:rotate-[-2deg]">
                    <Image src={p.cover} alt={`${p.title}: cover`} fill sizes="240px" className="object-contain drop-shadow-[0_18px_22px_rgba(0,0,0,0.28)]" />
                  </div>
                </div>
              ) : (
                <BookMarked className="size-6 text-accent" />
              )}
              <p className="label">{p.publisher}</p>
              <p className="mt-1 font-mono text-[0.7rem] text-muted">{p.series}</p>
              <h3 className="mt-2 text-lg font-semibold leading-snug">{p.title}</h3>
              {p.link && <a href={p.link} target="_blank" rel="noopener noreferrer" className="mt-auto inline-flex items-center gap-1 pt-4 text-sm font-medium text-accent">Read more <ArrowUpRight className="size-4" /></a>}
            </TiltCard>
          </Reveal>
        ))}
      </div>
      <div className="mt-4 grid gap-4 sm:grid-cols-3">
        {c.certifications.map((x, i) => (
          <Reveal key={x.name} delay={i * 0.06}>
            <a href={x.link || undefined} target="_blank" rel="noopener noreferrer" className="glass group flex h-full items-center gap-4 p-5 transition hover:-translate-y-0.5">
              {x.logo ? (
                <Image src={x.logo} alt={`${x.issuer} logo`} width={44} height={44} className="size-11 shrink-0 rounded-xl border border-white bg-white object-contain p-1" />
              ) : (
                <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-ink text-white"><Award className="size-5" /></span>
              )}
              <span>
                <span className="block text-xs text-muted">{x.issuer}</span>
                <span className="block font-semibold leading-snug">{x.name}</span>
              </span>
              {x.link && <ArrowUpRight className="ml-auto size-4 shrink-0 text-muted transition group-hover:text-accent" />}
            </a>
          </Reveal>
        ))}
      </div>
    </Section>
  );
}

export function Skills({ c, index }: P) {
  return (
    <Section id="skills" index={index} label="Skills" title="The toolkit.">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {c.skills.map((g, i) => (
          <Reveal key={g.group} delay={i * 0.05} className={i === 0 ? "lg:row-span-2" : ""}>
            <TiltCard max={4} className="h-full p-6">
              <p className="label">{g.group}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                {g.items.map((s) => (
                  <span key={s} className={`rounded-xl border border-white/80 bg-white/55 px-3 py-1.5 text-sm transition hover:border-accent hover:text-accent ${i === 0 ? "text-base font-medium sm:text-lg" : ""}`}>{s}</span>
                ))}
              </div>
            </TiltCard>
          </Reveal>
        ))}
      </div>
    </Section>
  );
}

export function Highlights({ c, index }: P) {
  return (
    <Section id="highlights" index={index} label="Highlights" title="Wins & leadership.">
      {c.spotlights.length > 0 && (
        <div className="mb-4 grid gap-4 lg:grid-cols-2">
          {c.spotlights.map((sp, i) => (
            <Reveal key={sp.title} delay={i * 0.08}>
              <Spotlight s={sp} />
            </Reveal>
          ))}
        </div>
      )}
      <Gallery g={c.gallery} />
      <div className={`grid gap-4 ${c.leadership.length % 3 === 0 ? "md:grid-cols-2 lg:grid-cols-3" : "lg:grid-cols-2"}`}>
        {c.leadership.map((l, i) => (
          <Reveal key={l.title} delay={i * 0.08}>
            <TiltCard max={4} className="h-full">
              {l.image && (
                <div className="relative aspect-[16/9] overflow-hidden rounded-t-[var(--radius)]">
                  <Image src={l.image} alt={l.title} fill sizes="(min-width:1024px) 50vw, 100vw" className="object-cover transition duration-700 group-hover:scale-105" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                  <span className="chip chip-accent absolute left-4 top-4"><Users className="size-3" /> {l.role}</span>
                </div>
              )}
              <div className="p-5 sm:p-6">
                <p className="font-mono text-xs text-muted">{l.date}</p>
                <h3 className="mt-1 text-lg font-semibold">{l.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink/75">{l.description}</p>
              </div>
            </TiltCard>
          </Reveal>
        ))}
      </div>
      <Reveal className="glass mt-4 p-5 sm:p-6">
        <p className="label flex items-center gap-2"><Trophy className="size-4 text-accent" /> Podiums & recognition</p>
        <ul className="mt-4 grid gap-x-6 gap-y-3 sm:grid-cols-2">
          {c.achievements.map((a) => (
            <li key={a.title + a.event} className="group flex min-w-0 items-center gap-3">
              {a.image ? (
                <span className="relative size-12 shrink-0 overflow-hidden rounded-xl border border-white">
                  <Image src={a.image} alt="" fill sizes="48px" className="object-cover transition duration-500 group-hover:scale-110" />
                </span>
              ) : (
                <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-ink text-accent"><Trophy className="size-5" /></span>
              )}
              <span className="min-w-0">
                <span className="block truncate text-sm font-semibold">{a.title}</span>
                <span className="block truncate text-xs text-muted">{a.event} · {a.date}</span>
              </span>
            </li>
          ))}
        </ul>
      </Reveal>
    </Section>
  );
}

export function Collaborations({ c, index }: P) {
  if (!c.collaborations.length) return null;
  return (
    <Section id="collaborations" index={index} label="Collaborations" title="Teams I build with.">
      <div className="grid gap-4 md:grid-cols-3">
        {c.collaborations.map((x, i) => (
          <Reveal key={x.name} delay={i * 0.05}>
            <a href={x.website || undefined} target="_blank" rel="noopener noreferrer" className="glass group flex h-full gap-4 p-5 transition hover:-translate-y-0.5">
              {x.logo && <Image src={x.logo} alt={`${x.name} logo`} width={48} height={48} className="size-12 shrink-0 rounded-xl border border-white bg-white object-contain p-1" />}
              <span>
                <span className="flex items-center gap-1 font-semibold">{x.name} {x.website && <ArrowUpRight className="size-3.5 text-muted group-hover:text-accent" />}</span>
                <span className="block text-xs text-muted">{x.role}</span>
                <span className="mt-2 block text-sm leading-relaxed text-ink/75">{x.description}</span>
              </span>
            </a>
          </Reveal>
        ))}
      </div>
    </Section>
  );
}

export function GitHubRepos({ c, index, repos: all }: P & { repos: Repo[] }) {
  // Only repos with a real description: empty cards look unfinished.
  const repos = all.filter((r) => r.description && r.description.trim().length > 12);
  if (!repos.length) return null;
  return (
    <Section id="github" index={index} label="GitHub" title="Fresh from GitHub." intro="Pulled live from my public repositories and refreshed every hour.">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {repos.map((r, i) => (
          <Reveal key={r.name} delay={i * 0.05}>
            <a href={r.url} target="_blank" rel="noopener noreferrer" className="glass group flex h-full flex-col p-5 transition hover:-translate-y-0.5">
              <div className="flex items-center justify-between">
                <span className="font-mono text-sm font-semibold">{r.name}</span>
                <ArrowUpRight className="size-4 text-muted transition group-hover:text-accent" />
              </div>
              <p className="mt-2 line-clamp-3 text-sm text-ink/75">{r.description || "No description yet."}</p>
              <div className="mt-auto flex items-center gap-4 pt-4 text-xs text-muted">
                {r.language && <span className="flex items-center gap-1.5"><span className="size-2 rounded-full bg-accent" />{r.language}</span>}
                {r.stars > 0 && <span className="flex items-center gap-1"><Star className="size-3" />{r.stars}</span>}
                {r.forks > 0 && <span className="flex items-center gap-1"><GitFork className="size-3" />{r.forks}</span>}
                <span className="ml-auto">{new Date(r.pushedAt).toLocaleDateString("en-GB", { month: "short", year: "numeric" })}</span>
              </div>
            </a>
          </Reveal>
        ))}
      </div>
      <Reveal className="mt-6 text-center">
        <a href={c.profile.github} target="_blank" rel="noopener noreferrer" className="btn btn-ghost">All repositories on GitHub <ArrowUpRight className="size-4" /></a>
      </Reveal>
    </Section>
  );
}

export function Posts({ c, index }: P) {
  if (!c.posts.length) return null;
  const stories = c.posts.filter((p) => p.kind !== "note");
  const notes = c.posts.filter((p) => p.kind === "note");
  return (
    <Section id="posts" index={index} label="LinkedIn" title="From LinkedIn." intro="Milestones as they happened. Swipe or scroll sideways.">
      <div className="-mx-3 flex snap-x snap-mandatory gap-4 overflow-x-auto px-3 pb-4 [scrollbar-width:thin] sm:-mx-6 sm:px-6">
        {stories.map((p, i) => (
          <Reveal key={p.url || p.title} delay={Math.min(i, 3) * 0.05} className="w-[78vw] max-w-[320px] shrink-0 snap-start">
            <a href={p.url} target="_blank" rel="noopener noreferrer" className="glass group flex h-full flex-col overflow-hidden transition hover:-translate-y-0.5">
              {p.image && (
                <div className="relative aspect-[16/9] overflow-hidden">
                  <Image src={p.image} alt="" fill sizes="(min-width:1024px) 33vw, 100vw" className="object-cover transition duration-700 group-hover:scale-105" />
                </div>
              )}
              <div className="flex flex-1 flex-col p-5">
                <p className="font-mono text-xs text-muted">{p.date}</p>
                <h3 className="mt-1 font-semibold leading-snug">{p.title}</h3>
                <p className="mt-2 line-clamp-4 text-sm text-ink/75">{p.excerpt}</p>
                <span className="mt-auto inline-flex items-center gap-1 pt-4 text-sm font-medium text-accent">Read on LinkedIn <ArrowUpRight className="size-4" /></span>
              </div>
            </a>
          </Reveal>
        ))}
      </div>
      {notes.length > 0 && (
        <Reveal className="glass mt-4 p-5 sm:p-6">
          <p className="label">Learning notes</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {notes.map((n) => (
              <a key={n.url} href={n.url} target="_blank" rel="noopener noreferrer"
                className="group inline-flex items-center gap-2 rounded-full border border-white/80 bg-white/55 px-3.5 py-1.5 text-sm transition hover:border-accent hover:text-accent">
                {n.title} <span className="font-mono text-[0.7rem] text-muted">{n.date}</span>
                <ArrowUpRight className="size-3.5 text-muted group-hover:text-accent" />
              </a>
            ))}
          </div>
        </Reveal>
      )}
    </Section>
  );
}

export function Faq({ c, index }: P) {
  if (!c.faq.length) return null;
  return (
    <Section id="faq" index={index} label="FAQ" title="Quick answers.">
      <div className="grid gap-3 lg:grid-cols-2">
        {c.faq.map((f, i) => (
          <Reveal key={f.q} delay={i * 0.04}>
            <details className="glass group p-5 [&_summary::-webkit-details-marker]:hidden">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold">
                <h3 className="text-base">{f.q}</h3>
                <span className="grid size-7 shrink-0 place-items-center rounded-full bg-ink text-white transition group-open:rotate-45 group-open:bg-accent">+</span>
              </summary>
              <p className="mt-3 text-sm leading-relaxed text-ink/80">{f.a}</p>
            </details>
          </Reveal>
        ))}
      </div>
    </Section>
  );
}
