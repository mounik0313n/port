import type { BlogPost, CaseStudy, SiteContent } from "./types";

// Shared SEO / GEO / AEO helpers. Every value is derived from content/site.json
// (edited in the admin panel) with a sensible fallback, never hard-coded.

/** Build time: the site is rebuilt whenever the admin saves content. */
export const BUILD_TIME = new Date();

export const DEFAULT_BG = "#07080a";
export const DEFAULT_LANGUAGES = ["English", "Hindi", "Telugu"];

/** meta.url without a trailing slash. */
export function siteUrl(c: SiteContent): string {
  return (c.meta.url || "http://localhost:3000").replace(/\/+$/, "");
}

/** Absolute URL for a content path ("/media/x.jpg") or pass-through for full URLs. */
export function abs(c: SiteContent, path: string | undefined | null): string | undefined {
  if (!path) return undefined;
  if (/^https?:\/\//i.test(path)) return path;
  const p = path.startsWith("/") ? path : `/${path}`;
  return `${siteUrl(c)}${p.replace(/ /g, "%20")}`;
}

export function uniq<T>(xs: (T | undefined | null | false | "")[]): T[] {
  return [...new Set(xs.filter(Boolean) as T[])];
}

/** og:locale style (en_IN) and BCP-47 style (en-IN). */
export function locale(c: SiteContent): string {
  return c.meta.locale || "en_IN";
}
export function langTag(c: SiteContent): string {
  return locale(c).replace("_", "-");
}

export function themeColor(c: SiteContent): string {
  return c.meta.themeColor || DEFAULT_BG;
}

export function twitterHandle(c: SiteContent): string | undefined {
  const h = c.meta.twitterHandle?.trim().replace(/^https?:\/\/(www\.)?(x|twitter)\.com\//i, "").replace(/^@/, "");
  return h ? `@${h}` : undefined;
}

/** "Mounik Prasad Javvaji" -> given "Mounik Prasad", family "Javvaji". */
export function nameParts(c: SiteContent): { given: string; family: string } {
  const parts = c.profile.name.trim().split(/\s+/);
  if (parts.length < 2) return { given: parts[0] || "", family: "" };
  return { given: parts.slice(0, -1).join(" "), family: parts[parts.length - 1] };
}

export function alternateNames(c: SiteContent): string[] {
  const { given } = nameParts(c);
  return uniq([given, c.profile.shortName]).filter((n) => n !== c.profile.name);
}

/** Keywords from meta, else derived from profile, skills and publishers. */
export function keywords(c: SiteContent): string[] {
  if (c.meta.keywords?.length) return uniq(c.meta.keywords.map((k) => k.trim()));
  return uniq([
    c.profile.name,
    ...alternateNames(c),
    c.profile.role,
    ...c.profile.taglines,
    ...c.skills.flatMap((s) => s.items).slice(0, 12),
    ...c.publications.map((p) => p.publisher),
    c.profile.location,
  ]).slice(0, 30);
}

export function sameAs(c: SiteContent): string[] {
  const handle = twitterHandle(c);
  return uniq([
    c.profile.linkedin,
    c.profile.github,
    handle ? `https://x.com/${handle.slice(1)}` : undefined,
    ...(c.meta.sameAs ?? []),
  ]);
}

export function isVisible(c: SiteContent, id: string): boolean {
  return c.sections.some((s) => s.id === id && s.visible);
}

/** Experience entries that are ongoing ("Present", "Current", "Now"). */
export function currentRoles(c: SiteContent) {
  return c.experience.filter((x) => /present|current|now/i.test(x.period));
}

export function yearOf(text: string | undefined): string | undefined {
  return text?.match(/\b(19|20)\d{2}\b/)?.[0];
}

// ---- Case studies and blog posts (optional collections, read defensively) ----

export type LongForm = {
  kind: "case-study" | "blog";
  slug: string;
  title: string;
  summary: string;
  cover?: string;
  tags: string[];
  body: string;
  date?: string;
  client?: string;
  role?: string;
  period?: string;
  stack: string[];
  metrics: { value: string; label: string }[];
  links: { label: string; url: string }[];
  seoTitle?: string;
  seoDescription?: string;
  url: string;
};

// Content saved by older admin versions may miss fields, so every field is read defensively.
type RawLongForm = Partial<CaseStudy> & Partial<BlogPost>;

function readList(c: SiteContent, key: "caseStudies" | "blog"): RawLongForm[] {
  const list: unknown = key === "blog" ? c.blog : c.caseStudies;
  return Array.isArray(list) ? (list as RawLongForm[]) : [];
}

function toLongForm(c: SiteContent, kind: LongForm["kind"], x: RawLongForm): LongForm | null {
  if (!x || x.published === false || !x.slug || !x.title) return null;
  const path = kind === "blog" ? "/blog" : "/case-studies";
  return {
    kind,
    slug: x.slug,
    title: x.title,
    summary: x.summary || "",
    cover: x.cover || undefined,
    tags: Array.isArray(x.tags) ? x.tags : [],
    body: typeof x.body === "string" ? x.body : "",
    date: x.date || undefined,
    client: x.client || undefined,
    role: x.role || undefined,
    period: x.period || undefined,
    stack: Array.isArray(x.stack) ? x.stack : [],
    metrics: Array.isArray(x.metrics) ? x.metrics : [],
    links: Array.isArray(x.links) ? x.links.filter((l) => l && l.url) : [],
    seoTitle: x.seoTitle || undefined,
    seoDescription: x.seoDescription || undefined,
    url: `${siteUrl(c)}${path}/${encodeURIComponent(x.slug)}`,
  };
}

/** Published case studies (only items with published !== false and a slug). */
export function caseStudies(c: SiteContent): LongForm[] {
  return readList(c, "caseStudies").map((x) => toLongForm(c, "case-study", x)).filter((x): x is LongForm => !!x);
}

/** Published blog posts, newest first. */
export function blogPosts(c: SiteContent): LongForm[] {
  return readList(c, "blog")
    .map((x) => toLongForm(c, "blog", x))
    .filter((x): x is LongForm => !!x)
    .sort((a, b) => (b.date || "").localeCompare(a.date || ""));
}

/** ISO date for a YYYY-MM-DD string, or undefined when it does not parse. */
export function isoDate(d: string | undefined): string | undefined {
  if (!d) return undefined;
  const t = Date.parse(d);
  return Number.isNaN(t) ? undefined : new Date(t).toISOString();
}

/** Every image shown on the home page, as absolute URLs (for the image sitemap). */
export function homeImages(c: SiteContent): string[] {
  return uniq([
    abs(c, c.profile.portrait),
    ...c.projects.map((p) => abs(c, p.image)),
    ...c.publications.map((p) => abs(c, p.cover)),
    ...c.spotlights.flatMap((s) => s.images.map((i) => abs(c, i))),
    ...c.achievements.map((a) => abs(c, a.image)),
  ]);
}

/** Body text without Markdown/HTML noise, for plain-text outputs. */
export function plainText(s: string): string {
  return s
    .replace(/<[^>]+>/g, "")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, "")
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, "$1 ($2)")
    .replace(/\r\n/g, "\n")
    .trim();
}

/** Search results cut titles at about 60 characters. Add " · Name" only when it still fits. */
export function fitTitle(c: SiteContent, title: string, max = 60): string {
  const withName = `${title} · ${c.profile.name}`;
  return withName.length <= max ? withName : title;
}

/** Trim a description to a snippet-sized sentence (about 155 characters), on a word boundary. */
export function snippet(text: string, max = 158): string {
  const t = plainText(text).replace(/\s+/g, " ").trim();
  if (t.length <= max) return t;
  const cut = t.slice(0, max - 1);
  return cut.slice(0, cut.lastIndexOf(" ")).replace(/[,;:·–-]+$/, "") + "…";
}

/** Share image for pages without their own: the admin's custom image, else the generated card. */
export function shareImages(c: SiteContent, own?: string) {
  const pick = own && !own.endsWith(".svg") ? own : c.meta.ogImage || "/opengraph-image";
  return [{ url: abs(c, pick)!, width: 1200, height: 630, alt: `${c.profile.name}, ${c.profile.role}` }];
}

/** BreadcrumbList for a sub-page: Home → [middle] → page. */
export function breadcrumbs(c: SiteContent, trail: { name: string; url: string }[]) {
  const base = siteUrl(c);
  const items = [{ name: c.profile.name, url: `${base}/` }, ...trail];
  return {
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.name, item: it.url })),
  };
}

export const personId = (c: SiteContent) => `${siteUrl(c)}/#person`;
export const websiteId = (c: SiteContent) => `${siteUrl(c)}/#website`;
