import type { ResumeData, ResumeEntry } from "@/lib/resumeData";

// The résumé as it prints: one column, real text, standard headings, no tables,
// icons or images, so applicant tracking systems parse it cleanly. Always white
// paper and dark ink whatever the site theme (Tailwind "white" is themed here).
// Two templates: "classic" (LaTeX-style serif, the default) and "modern".

const FONTS = {
  sans: 'Arial, "Helvetica Neue", Helvetica, sans-serif',
  serif: 'Georgia, "Times New Roman", Times, serif',
  latex: '"Latin Modern Roman", "CMU Serif", "Computer Modern Serif", Georgia, "Times New Roman", serif',
} as const;

const has = (s: string | undefined) => !!s && !!s.trim();

const nonEmpty = (list: ResumeEntry[]) =>
  list.filter((e) => has(e.title) || has(e.org) || has(e.period) || e.bullets.some(has));

const href = (url: string) => (/^(https?:|mailto:)/i.test(url) ? url : `https://${url.replace(/^\/+/, "")}`);

/** Shared paper: on screen an A4 sheet with a shadow; in the print copy it fills the page. */
function Paper({ id, print, font, size, children }: { id?: string; print: boolean; font: string; size: string; children: React.ReactNode }) {
  return (
    <article
      id={id}
      aria-label="Résumé preview"
      className={`bg-[#fff] text-[#111] ${print ? "" : "w-[794px] min-h-[1123px] p-[46px] shadow-[0_20px_50px_-20px_rgba(0,0,0,.45)]"}`}
      style={{ fontFamily: font, fontSize: size, letterSpacing: "normal", fontVariantLigatures: "none" }}
    >
      {children}
    </article>
  );
}

// ---------------------------------------------------------------- classic (LaTeX look)

function ClassicHeading({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="font-bold uppercase" style={{ fontSize: "11.5pt", marginTop: "7pt", marginBottom: "3pt", borderBottom: "0.8px solid #000", paddingBottom: "1pt", lineHeight: 1.2 }}>
      {children}
    </h2>
  );
}

function Row({ left, right }: { left: React.ReactNode; right?: string }) {
  return (
    <div className="flex items-baseline justify-between gap-4">
      <p className="min-w-0">{left}</p>
      {has(right) && <p className="shrink-0 tabular-nums">{right}</p>}
    </div>
  );
}

function Bullets({ items }: { items: React.ReactNode[] }) {
  if (!items.length) return null;
  return (
    <ul style={{ listStyleType: "disc", paddingLeft: "14pt", margin: 0 }}>
      {items.map((b, i) => <li key={i}>{b}</li>)}
    </ul>
  );
}

function ClassicSheet({ r, id, print }: { r: ResumeData; id?: string; print: boolean }) {
  const contact = [r.location, r.phone, r.email].filter(has);
  const links = r.links.filter((l) => has(l.url));
  const skills = r.skills.filter((s) => has(s.value));
  const extras = r.extras.map((x) => ({ ...x, lines: x.lines.filter(has) })).filter((x) => has(x.heading) && x.lines.length);
  const join = (s: string[]) => s.join(" — ");

  const sections: Record<ResumeData["order"][number], React.ReactNode> = {
    summary: has(r.summary) && (
      <section key="summary"><ClassicHeading>Professional Summary</ClassicHeading><p className="text-justify">{r.summary}</p></section>
    ),
    education: nonEmpty(r.education).length > 0 && (
      <section key="education">
        <ClassicHeading>Education</ClassicHeading>
        {nonEmpty(r.education).map((e, i) => (
          <div key={i} style={{ breakInside: "avoid" }}>
            <Row left={<strong>{[e.org, e.location].filter(has).join(", ")}</strong>} right={e.period} />
            {(has(e.title) || has(e.extra)) && <p>{[e.title, e.extra].filter(has).join(", ")}</p>}
            <Bullets items={e.bullets.filter(has)} />
          </div>
        ))}
      </section>
    ),
    skills: skills.length > 0 && (
      <section key="skills">
        <ClassicHeading>Technical Skills</ClassicHeading>
        {skills.map((s, i) => <p key={i}>{has(s.label) && <strong>{s.label}: </strong>}{s.value}</p>)}
      </section>
    ),
    experience: nonEmpty(r.experience).length > 0 && (
      <section key="experience">
        <ClassicHeading>Experience</ClassicHeading>
        {nonEmpty(r.experience).map((e, i) => (
          <div key={i} style={{ breakInside: "avoid" }}>
            <Row
              left={<><strong>{[e.org, e.title].filter(has).join(" – ")}</strong>{has(e.location) && <>, {e.location}</>}</>}
              right={e.period}
            />
            {has(e.extra) && <p className="italic">{e.extra}</p>}
            <Bullets items={e.bullets.filter(has)} />
          </div>
        ))}
      </section>
    ),
    projects: nonEmpty(r.projects).length > 0 && (
      <section key="projects">
        <ClassicHeading>Projects</ClassicHeading>
        {nonEmpty(r.projects).map((e, i) => (
          <div key={i} style={{ breakInside: "avoid" }}>
            <Row
              left={<><strong>{e.title}</strong>{has(e.extra) && <> — <a href={href(e.extra)} style={{ color: "inherit", textDecoration: "none" }}>{e.extra}</a></>}</>}
              right={e.period}
            />
            <Bullets items={[...e.bullets.filter(has), ...(has(e.org) ? [<><strong>Technologies:</strong> {e.org}</>] : [])]} />
          </div>
        ))}
      </section>
    ),
    extras: extras.length > 0 && extras.map((x, i) => (
      <section key={`extra-${i}`}>
        <ClassicHeading>{x.heading}</ClassicHeading>
        {/public/i.test(x.heading) ? <Bullets items={x.lines} /> : x.lines.map((l, j) => <p key={j}>{l}</p>)}
      </section>
    )),
  };

  return (
    <Paper id={id} print={print} font={FONTS.latex} size="10pt">
      <div style={{ lineHeight: 1.25 }}>
        {has(r.name) && <p role="heading" aria-level={2} className="text-center font-bold uppercase" style={{ fontSize: "22pt", lineHeight: 1.1 }}>{r.name}</p>}
        {has(r.headline) && <p className="text-center" style={{ fontSize: "10.5pt", marginTop: "1pt" }}>{r.headline}</p>}
        {contact.length > 0 && <p className="text-center" style={{ marginTop: "2pt" }}>{join(contact)}</p>}
        {links.length > 0 && (
          <p className="text-center">
            {links.map((l, i) => (
              <span key={i}>
                {i > 0 && " — "}
                <a href={href(l.url)} style={{ color: "inherit", textDecoration: "none" }}>{has(l.label) ? l.label : l.url}</a>
              </span>
            ))}
          </p>
        )}
        <div style={{ marginTop: "2pt" }}>{r.order.map((k) => sections[k] || null)}</div>
      </div>
    </Paper>
  );
}

// ---------------------------------------------------------------- modern

function Heading({ children }: { children: React.ReactNode }) {
  return <h2 className="mb-1.5 mt-4 border-b border-[#333] pb-0.5 text-[13px] font-bold uppercase first:mt-0">{children}</h2>;
}

function Entry({ e }: { e: ResumeEntry }) {
  const bullets = e.bullets.filter(has);
  const sub = [e.location, e.extra].filter(has).join(" · ");
  if (!has(e.title) && !has(e.org) && !has(e.period) && !sub && !bullets.length) return null;
  return (
    <div className="mt-2 first:mt-0" style={{ breakInside: "avoid" }}>
      <div className="flex items-baseline justify-between gap-4">
        <p>
          {has(e.title) && <strong>{e.title}</strong>}
          {has(e.title) && has(e.org) && " — "}
          {has(e.org) && <span>{e.org}</span>}
        </p>
        {has(e.period) && <p className="shrink-0 tabular-nums">{e.period}</p>}
      </div>
      {sub && <p className="text-[#555]">{sub}</p>}
      {bullets.length > 0 && (
        <ul className="mt-0.5 list-disc pl-5">
          {bullets.map((b, i) => <li key={i} className="mt-0.5">{b}</li>)}
        </ul>
      )}
    </div>
  );
}

function ModernSheet({ r, id, print }: { r: ResumeData; id?: string; print: boolean }) {
  const contact = [r.email, r.phone, r.location, ...r.links.map((l) => l.url)].filter(has).join(" | ");
  const skills = r.skills.filter((s) => has(s.value));
  const extras = r.extras.map((x) => ({ ...x, lines: x.lines.filter(has) })).filter((x) => has(x.heading) && x.lines.length);

  const sections: Record<ResumeData["order"][number], React.ReactNode> = {
    summary: has(r.summary) && (
      <section key="summary"><Heading>Summary</Heading><p>{r.summary}</p></section>
    ),
    education: nonEmpty(r.education).length > 0 && (
      <section key="education"><Heading>Education</Heading>{nonEmpty(r.education).map((e, i) => <Entry key={i} e={e} />)}</section>
    ),
    experience: nonEmpty(r.experience).length > 0 && (
      <section key="experience"><Heading>Experience</Heading>{nonEmpty(r.experience).map((e, i) => <Entry key={i} e={e} />)}</section>
    ),
    projects: nonEmpty(r.projects).length > 0 && (
      <section key="projects"><Heading>Projects</Heading>{nonEmpty(r.projects).map((e, i) => <Entry key={i} e={e} />)}</section>
    ),
    skills: skills.length > 0 && (
      <section key="skills">
        <Heading>Skills</Heading>
        {skills.map((s, i) => <p key={i} className="mt-0.5">{has(s.label) && <strong>{s.label}: </strong>}{s.value}</p>)}
      </section>
    ),
    extras: extras.length > 0 && extras.map((x, i) => (
      <section key={`extra-${i}`}>
        <Heading>{x.heading}</Heading>
        <ul className="list-disc pl-5">{x.lines.map((l, j) => <li key={j} className="mt-0.5">{l}</li>)}</ul>
      </section>
    )),
  };

  return (
    <Paper id={id} print={print} font={FONTS[r.font] ?? FONTS.sans} size="13px">
      <div className="leading-[1.4]">
        {has(r.name) && <p role="heading" aria-level={2} className="text-[26px] font-bold leading-tight">{r.name}</p>}
        {has(r.headline) && <p className="mt-0.5 text-[14px]">{r.headline}</p>}
        {contact && <p className="mt-1 text-[#333]">{contact}</p>}
        <div className="mt-3">{r.order.map((k) => sections[k] || null)}</div>
      </div>
    </Paper>
  );
}

export default function ResumeSheet({ r, id, print = false }: { r: ResumeData; id?: string; print?: boolean }) {
  return r.template === "modern" ? <ModernSheet r={r} id={id} print={print} /> : <ClassicSheet r={r} id={id} print={print} />;
}
