import { content as c } from "@/lib/content";
import { KIT_TOOLS } from "@/lib/studentKit";
import { GUIDES } from "@/lib/guides";
import { abs, blogPosts, caseStudies, siteUrl } from "@/lib/seo";

// Concise profile for AI assistants and answer engines (llmstxt.org convention:
// H1, blockquote summary, short notes, then sections of links).
export const dynamic = "force-static";

const link = (label: string, url: string | undefined, note?: string) =>
  url ? `- [${label}](${url})${note ? `: ${note}` : ""}` : `- ${label}${note ? `: ${note}` : ""}`;

/** Drops omitted (null) lines and collapses repeated blank lines. */
function tidy(lines: (string | null)[]) {
  return lines
    .filter((l): l is string => l !== null)
    .filter((l, i, a) => l !== "" || a[i - 1] !== "")
    .join("\n");
}

export function GET() {
  const base = siteUrl(c);
  const cases = caseStudies(c);
  const posts = blogPosts(c);
  const lines: (string | null)[] = [
    `# ${c.profile.name}`,
    "",
    `> ${c.meta.description}`,
    "",
    c.profile.intro,
    "",
    `- Role: ${c.profile.role}`,
    `- Location: ${c.profile.location}`,
    c.profile.availabilityText ? `- Availability: ${c.profile.availabilityText}` : null,
    c.stats.length ? `- At a glance: ${c.stats.map((s) => `${s.value} ${s.label}`).join(", ")}` : null,
    c.experience.length
      ? `- Experience: ${c.experience.map((x) => `${x.role} at ${x.company} (${x.period})`).join("; ")}`
      : null,
    c.education[0] ? `- Education: ${c.education[0].degree}, ${c.education[0].school} (${c.education[0].period})` : null,
    "",
    "## Profile",
    link("Portfolio", `${base}/`, "one-page portfolio with experience, projects, research and awards"),
    link("CV (PDF)", abs(c, c.profile.cv)),
    c.resume?.enabled ? link("Résumé (text)", `${base}/resume`, "plain-text CV with every role, project and publication") : null,
    c.faq.length ? link("FAQ", `${base}/faq`, `${c.faq.length} short answers about ${c.profile.name}`) : null,
    link("LinkedIn", c.profile.linkedin),
    link("GitHub", c.profile.github),
    c.profile.email ? link("Email", `mailto:${c.profile.email}`) : null,
    "",
    "## Publications",
    ...c.publications.map((p) => link(p.title, p.link || undefined, `${p.publisher}, ${p.series}`)),
    "",
    "## Featured projects",
    ...c.projects
      .filter((p) => p.featured)
      .map((p) => link(p.title, p.demo || p.github || undefined, p.summary)),
    ...((c.products ?? []).length
      ? ["", "## Products", ...(c.products ?? []).map((p) => link(p.name, abs(c, p.link), `${p.tagline} (${[p.status, p.platforms, p.price].filter(Boolean).join(", ")})`))]
      : []),
    ...((c.solutions ?? []).length
      ? ["", "## Solutions for teams", link("Products & solutions", `${base}/products`, (c.solutions ?? []).map((s) => s.title).join("; "))]
      : []),
    ...(c.studentKit?.enabled !== false
      ? ["", "## Student Kit (free, no sign-up, runs in the browser)", link("Student Kit", `${base}/student-kit`, "all tools"), ...KIT_TOOLS.map((t) => link(t.name, `${base}/student-kit/${t.slug}`, t.short))]
      : []),
    "",
    "## Accuracy",
    link("Disclaimer", `${base}/disclaimer`, "CGPA, attendance and similarity results are estimates; the university's own grade card and regulations are the final authority"),
    ...(GUIDES.length ? ["", "## Guides", ...GUIDES.map((g) => link(g.title, `${base}/guides/${g.slug}`, g.summary))] : []),
    ...(cases.length ? ["", "## Case studies", ...cases.map((x) => link(x.title, x.url, x.summary))] : []),
    ...(posts.length ? ["", "## Blog", ...posts.map((x) => link(x.title, x.url, x.summary))] : []),
    "",
    "## Awards",
    ...c.achievements.map((a) => `- ${a.title}, ${a.event} (${a.date})`),
    "",
    "## Optional",
    link("Full profile (plain text)", `${base}/llms-full.txt`, "every role, project, publication, award, post and FAQ answer"),
    link("Sitemap", `${base}/sitemap.xml`),
    "",
  ];
  return new Response(tidy(lines), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
