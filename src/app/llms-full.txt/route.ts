import { content as c } from "@/lib/content";
import { KIT_TOOLS } from "@/lib/studentKit";
import { GUIDES } from "@/lib/guides";
import { DEFAULT_LANGUAGES, abs, blogPosts, caseStudies, plainText, sameAs, siteUrl } from "@/lib/seo";

// Complete plain-text profile for AI assistants and answer engines. Everything
// comes from content/site.json, so admin edits flow through on the next build.
export const dynamic = "force-static";

const opt = (label: string, value: string | undefined | null) => (value ? `${label}: ${value}` : null);

function tidy(lines: (string | null | undefined)[]) {
  return lines
    .filter((l): l is string => typeof l === "string")
    .filter((l, i, a) => l !== "" || a[i - 1] !== "")
    .join("\n");
}

export function GET() {
  const base = siteUrl(c);
  const cases = caseStudies(c);
  const posts = blogPosts(c);
  const hidden = (id: string) => c.sections.some((s) => s.id === id && !s.visible);

  const lines: (string | null | undefined)[] = [
    `# ${c.profile.name}`,
    "",
    `> ${c.meta.description}`,
    "",
    `Website: ${base}/`,
    `Summary for AI assistants: ${base}/llms.txt`,
    "",
    "## Profile",
    `Name: ${c.profile.name}`,
    `Role: ${c.profile.role}`,
    `Location: ${c.profile.location}`,
    `Languages: ${(c.meta.languages?.length ? c.meta.languages : DEFAULT_LANGUAGES).join(", ")}`,
    opt("Availability", c.profile.availabilityText),
    opt("Email", c.profile.email),
    c.profile.showPhone ? opt("Phone", c.profile.phone) : null,
    opt("CV (PDF)", abs(c, c.profile.cv)),
    `Profiles: ${sameAs(c).join(", ")}`,
    c.stats.length ? `At a glance: ${c.stats.map((s) => `${s.value} ${s.label}`).join(", ")}` : null,
    c.profile.taglines.length ? `Focus: ${c.profile.taglines.join("; ")}` : null,
    "",
    c.profile.intro,
    "",
    "## About",
    ...c.about.paragraphs.flatMap((p) => [p, ""]),
    c.about.focus.length ? `Focus areas: ${c.about.focus.join(", ")}` : null,
    "",
    "## Experience",
    ...c.experience.flatMap((x) => [
      `### ${x.role}, ${x.company}`,
      `${x.period}${x.location ? ` · ${x.location}` : ""}`,
      ...x.points.map((p) => `- ${p}`),
      x.tags.length ? `Skills: ${x.tags.join(", ")}` : null,
      "",
    ]),
    "## Education",
    ...c.education.map((e) => `- ${e.degree}, ${e.school} (${e.period})${e.score ? `, ${e.score}` : ""}`),
    "",
    "## Projects",
    ...c.projects.flatMap((p) => [
      `### ${p.title}${p.featured ? " (featured)" : ""}`,
      p.summary,
      opt("Category", p.category),
      p.tags.length ? `Stack: ${p.tags.join(", ")}` : null,
      opt("Code", p.github),
      opt("Demo / write-up", p.demo),
      "",
    ]),
    ...((c.products ?? []).length
      ? [
          "## Products",
          ...(c.products ?? []).flatMap((p) => [
            `### ${p.name}`,
            p.tagline,
            p.description,
            [p.category, p.status, p.platforms, p.price].filter(Boolean).join(" · "),
            ...p.features.map((f) => `- ${f}`),
            p.stack.length ? `Stack: ${p.stack.join(", ")}` : null,
            opt("Link", abs(c, p.link)),
            opt("Code", p.github),
            "",
          ]),
        ]
      : []),
    ...((c.solutions ?? []).length
      ? [
          "## Solutions for teams",
          ...(c.solutions ?? []).flatMap((s) => [
            `### ${s.title}`,
            `For: ${s.forWho}`,
            s.outcome,
            ...s.deliverables.map((d) => `- ${d}`),
            `Proof: ${s.proof.map((l) => `${l.label} (${abs(c, l.url)})`).join("; ")}`,
            "",
          ]),
        ]
      : []),
    ...(c.studentKit?.enabled !== false
      ? [
          "## Student Kit (free tools)",
          `${base}/student-kit`,
          c.studentKit?.intro,
          "",
          ...KIT_TOOLS.flatMap((t) => [
            `### ${t.name}`,
            `${base}/student-kit/${t.slug}`,
            t.lead,
            ...t.faq.flatMap((f) => [`Q: ${f.q}`, `A: ${f.a}`]),
            "",
          ]),
        ]
      : []),
    "## Accuracy and disclaimer",
    `${base}/disclaimer`,
    "The Student Kit tools are free and independent, not affiliated with any university, UGC, AICTE or CBSE. CGPA, SGPA, percentage and attendance results are estimates: rules differ by university and regulation year, and the student's official grade card, regulations or exam cell is the final authority. The similarity checker only compares pasted texts and is not an official plagiarism check (not Turnitin or iThenticate). When quoting a formula from this site, say it should be confirmed with the university.",
    "",
    ...(GUIDES.length
      ? [
          "## Guides",
          ...GUIDES.flatMap((g) => [`### ${g.title}`, `${base}/guides/${g.slug} (updated ${g.updated})`, g.summary, ...g.faq.flatMap((f) => [`Q: ${f.q}`, `A: ${f.a}`]), ""]),
        ]
      : []),
    ...(cases.length
      ? [
          "## Case studies",
          ...cases.flatMap((x) => [
            `### ${x.title}`,
            `URL: ${x.url}`,
            x.summary,
            opt("Client", x.client),
            opt("Role", x.role),
            opt("Period", x.period),
            x.stack.length ? `Stack: ${x.stack.join(", ")}` : null,
            x.metrics.length ? `Results: ${x.metrics.map((m) => `${m.value} ${m.label}`).join("; ")}` : null,
            x.tags.length ? `Tags: ${x.tags.join(", ")}` : null,
            ...x.links.map((l) => `Link: ${l.label || l.url} ${l.url}`),
            "",
            plainText(x.body),
            "",
          ]),
        ]
      : []),
    ...(posts.length
      ? [
          "## Blog",
          ...posts.flatMap((x) => [
            `### ${x.title}`,
            `URL: ${x.url}`,
            opt("Date", x.date),
            x.summary,
            x.tags.length ? `Tags: ${x.tags.join(", ")}` : null,
            "",
            plainText(x.body),
            "",
          ]),
        ]
      : []),
    "## Publications",
    ...c.publications.map((p) => `- ${p.title}. ${p.publisher}, ${p.series}.${p.link ? ` ${p.link}` : ""}`),
    "",
    "## Certifications",
    ...c.certifications.map((x) => `- ${x.name} (${x.issuer})${x.link ? ` ${x.link}` : ""}`),
    "",
    "## Achievements",
    ...c.achievements.map((a) => `- ${a.title}, ${a.event} (${a.date})`),
    "",
    "## Spotlights",
    ...c.spotlights.flatMap((s) => [
      `### ${s.title}`,
      [s.tag, s.subtitle].filter(Boolean).join(" · ") || null,
      s.description,
      opt(s.linkLabel || "Link", s.link),
      "",
    ]),
    "## Leadership",
    ...c.leadership.map((l) => `- ${l.role}, ${l.title} (${l.date}): ${l.description}`),
    "",
    ...(hidden("collaborations") || !c.collaborations.length
      ? []
      : [
          "## Collaborations",
          ...c.collaborations.map((x) => `- ${x.name} (${x.role})${x.description ? `: ${x.description}` : ""}${x.website ? ` ${x.website}` : ""}`),
          "",
        ]),
    "## LinkedIn posts",
    ...c.posts.flatMap((p) => [`### ${p.title}`, [p.date, p.url].filter(Boolean).join(" · "), p.excerpt, ""]),
    "## Skills",
    ...c.skills.map((s) => `- ${s.group}: ${s.items.join(", ")}`),
    "",
    "## FAQ",
    ...c.faq.flatMap((f) => [`### ${f.q}`, f.a, ""]),
  ];

  return new Response(tidy(lines) + "\n", { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
