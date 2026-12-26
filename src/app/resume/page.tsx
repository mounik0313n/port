import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Fragment, type ReactNode } from "react";
import { content as c } from "@/lib/content";
import { breadcrumbs, personId, shareImages, siteUrl, snippet, websiteId } from "@/lib/seo";
import ResumeToolbar from "@/components/resume/ResumeToolbar";
import { resumeCss } from "@/components/resume/styles";

// A plain, single-column résumé for job portals and ATS parsers: real text,
// standard headings, no tables, columns, icons or images.

const resume = c.resume;
const { profile } = c;

const resumeTitle = `${profile.name} · Résumé`;
const resumeDescription = snippet(resume?.summary || c.meta.description);

export const metadata: Metadata = {
  title: { absolute: resumeTitle },
  description: resumeDescription,
  alternates: { canonical: "/resume" },
  robots: { index: true, follow: true },
  openGraph: { type: "profile", url: "/resume", title: resumeTitle, description: resumeDescription, images: shareImages(c) },
  twitter: { card: "summary_large_image", title: resumeTitle, description: resumeDescription, images: shareImages(c) },
};

// Ties this page to the same person entity as the home page.
const resumeLd = () => {
  const url = `${siteUrl(c)}/resume`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "ProfilePage",
        "@id": `${url}#webpage`,
        url,
        name: resumeTitle,
        description: resumeDescription,
        inLanguage: "en-IN",
        isPartOf: { "@id": websiteId(c) },
        mainEntity: { "@id": personId(c) },
        about: { "@id": personId(c) },
        breadcrumb: { "@id": `${url}#breadcrumb` },
      },
      { ...breadcrumbs(c, [{ name: "Résumé", url }]), "@id": `${url}#breadcrumb` },
    ],
  };
};

/** "https://www.linkedin.com/in/x/" → "linkedin.com/in/x" */
const bare = (url: string) => url.replace(/^https?:\/\//i, "").replace(/^www\./i, "").replace(/\/+$/, "");
const has = (s?: string) => !!s && s.trim().length > 0;

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="rs-section">
      <h2 className="rs-h">{title}</h2>
      {children}
    </section>
  );
}

function Bullets({ items }: { items: string[] }) {
  const list = items.filter(has);
  if (!list.length) return null;
  return (
    <ul className="rs-ul">
      {list.map((p, i) => (
        <li key={i}>{p}</li>
      ))}
    </ul>
  );
}

export default function ResumePage() {
  if (!resume?.enabled) notFound();

  const contact: ReactNode[] = [];
  if (has(profile.location)) contact.push(<span key="loc">{profile.location}</span>);
  if (resume.showPhone && has(profile.phone))
    contact.push(
      <a key="tel" href={`tel:${profile.phone.replace(/[^\d+]/g, "")}`}>
        {profile.phone}
      </a>,
    );
  if (has(profile.email))
    contact.push(
      <a key="mail" href={`mailto:${profile.email}`}>
        {profile.email}
      </a>,
    );
  if (has(profile.linkedin))
    contact.push(
      <a key="li" href={profile.linkedin}>
        {bare(profile.linkedin)}
      </a>,
    );
  if (has(profile.github))
    contact.push(
      <a key="gh" href={profile.github}>
        {bare(profile.github)}
      </a>,
    );

  const limit = resume.experienceLimit > 0 ? resume.experienceLimit : undefined;
  const experience = c.experience.slice(0, limit);
  const skills = (resume.skills ?? []).filter((s) => has(s.label) || has(s.value));
  const projects = (resume.projects ?? []).filter((p) => has(p.title));
  const extra = (resume.extra ?? []).filter((x) => has(x.heading) && x.lines?.some(has));

  return (
    <div className="rs-root light-scope">
      <style dangerouslySetInnerHTML={{ __html: resumeCss }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(resumeLd()).replace(/</g, "\\u003c") }} />
      <ResumeToolbar targetId="rs-body" />
      <div className="rs-scroll">
        <main className="rs-paper">
          <article id="rs-body">
            <header>
              <h1 className="rs-name">{profile.name}</h1>
              {contact.length > 0 && (
                <p className="rs-contact">
                  {contact.map((node, i) => (
                    <Fragment key={i}>
                      {i > 0 && <span className="rs-sep"> · </span>}
                      {node}
                    </Fragment>
                  ))}
                </p>
              )}
            </header>

            {has(resume.summary) && (
              <Section title="Professional Summary">
                <p className="rs-p">{resume.summary}</p>
              </Section>
            )}

            {c.education.length > 0 && (
              <Section title="Education">
                {c.education.map((e, i) => (
                  <div className="rs-entry" key={i}>
                    <div className="rs-row">
                      <span>
                        <span className="rs-org">{e.school}</span>
                        {has(e.degree) && <> – {e.degree}</>}
                        {has(e.score) && <>; {e.score}</>}
                      </span>
                      {has(e.period) && <span className="rs-date">{e.period}</span>}
                    </div>
                  </div>
                ))}
              </Section>
            )}

            {skills.length > 0 && (
              <Section title="Technical Skills">
                <ul className="rs-skills">
                  {skills.map((s, i) => (
                    <li key={i}>
                      <span className="rs-org">{s.label}:</span> {s.value}
                    </li>
                  ))}
                </ul>
              </Section>
            )}

            {experience.length > 0 && (
              <Section title="Experience">
                {experience.map((x, i) => (
                  <div className="rs-entry" key={i}>
                    <div className="rs-row">
                      <span>
                        <span className="rs-org">{x.company}</span>
                        {has(x.role) && <> – {x.role}</>}
                      </span>
                      {has(x.period) && <span className="rs-date">{x.period}</span>}
                    </div>
                    <Bullets items={(x.points ?? []).slice(0, resume.pointsPerRole > 0 ? resume.pointsPerRole : undefined)} />
                  </div>
                ))}
              </Section>
            )}

            {projects.length > 0 && (
              <Section title="Projects">
                {projects.map((p, i) => (
                  <div className="rs-entry" key={i}>
                    <div className="rs-row">
                      <span>
                        <span className="rs-org">{p.title}</span>
                        {has(p.tech) && (
                          <>
                            {" "}
                            | <span className="rs-tech">{p.tech}</span>
                          </>
                        )}
                      </span>
                    </div>
                    <Bullets items={p.points ?? []} />
                  </div>
                ))}
              </Section>
            )}

            {c.publications.length > 0 && (
              <Section title="Publications">
                <ul className="rs-ul">
                  {c.publications.map((p, i) => (
                    <li key={i}>
                      <span className="rs-tech">{p.title}</span>
                      {has(p.publisher) && <>. {p.publisher}</>}
                      {has(p.series) && <>, {p.series}</>}.
                    </li>
                  ))}
                </ul>
              </Section>
            )}

            {c.certifications.length > 0 && (
              <Section title="Certifications">
                <p className="rs-p">{c.certifications.map((x) => (has(x.issuer) ? `${x.name} (${x.issuer})` : x.name)).join(" · ")}</p>
              </Section>
            )}

            {extra.map((x, i) => (
              <Section title={x.heading} key={i}>
                <Bullets items={x.lines} />
              </Section>
            ))}
          </article>
        </main>
      </div>
    </div>
  );
}
