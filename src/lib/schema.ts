import type { SiteContent } from "./types";
import { productNodes } from "./kitSchema";
import {
  BUILD_TIME,
  DEFAULT_LANGUAGES,
  abs,
  alternateNames,
  blogPosts,
  caseStudies,
  currentRoles,
  isVisible,
  isoDate,
  langTag,
  nameParts,
  sameAs,
  siteUrl,
  uniq,
  yearOf,
} from "./seo";

const UNIVERSITY = /universit|institute of technology|\biit\b|\bnit\b|\biiit\b/i;
const CONFERENCE = /conference|proceedings|symposium|presented|workshop/i;

/** schema.org JSON-LD built from the content file (for Google, Bing and AI answer engines). */
export function buildJsonLd(c: SiteContent) {
  const base = siteUrl(c);
  const home = `${base}/`;
  const lang = langTag(c);
  const id = {
    person: `${base}/#person`,
    website: `${base}/#website`,
    page: `${base}/#profilepage`,
    breadcrumb: `${base}/#breadcrumb`,
    portrait: `${base}/#portrait`,
    projects: `${base}/#projects`,
    faq: `${base}/#faq`,
    writing: `${base}/#writing`,
  };
  const personRef = { "@id": id.person };
  const names = nameParts(c);
  const parts = c.profile.location.split(",").map((s) => s.trim()).filter(Boolean);
  const country = parts.length ? parts[parts.length - 1] : undefined;
  const region = parts.length > 1 ? parts[0] : undefined;
  const portrait = abs(c, c.profile.portrait);

  const org = (name: string, extra: Record<string, unknown> = {}) => ({ "@type": "Organization", name, ...extra });
  const schoolName = (s: string) => s.split(",")[0].trim();

  const current = currentRoles(c);
  // Clean labels for machines: "Requirements → specs" reads as "Requirements to specs", "AWS Bedrock · Llama 3" as "AWS Bedrock, Llama 3".
  const knowsAbout = uniq([...c.about.focus, ...c.skills.flatMap((s) => s.items)].map((k) => k.replace(/\s*→\s*/g, " to ").replace(/\s+·\s+/g, ", ").trim()));

  const person = {
    "@type": "Person",
    "@id": id.person,
    name: c.profile.name,
    givenName: names.given || undefined,
    familyName: names.family || undefined,
    alternateName: alternateNames(c),
    url: home,
    mainEntityOfPage: { "@id": id.page },
    image: portrait ? { "@id": id.portrait } : undefined,
    email: c.profile.email ? `mailto:${c.profile.email}` : undefined,
    telephone: c.profile.showPhone && c.profile.phone ? c.profile.phone : undefined,
    jobTitle: c.profile.role,
    description: c.profile.intro || c.meta.description,
    disambiguatingDescription: c.meta.description,
    address: country
      ? { "@type": "PostalAddress", addressRegion: region, addressCountry: country }
      : undefined,
    nationality: country ? { "@type": "Country", name: country } : undefined,
    knowsAbout,
    knowsLanguage: (c.meta.languages?.length ? c.meta.languages : DEFAULT_LANGUAGES).map((name) => ({
      "@type": "Language",
      name,
    })),
    alumniOf: c.education.map((e) =>
      UNIVERSITY.test(e.school)
        ? { "@type": "CollegeOrUniversity", name: schoolName(e.school), logo: abs(c, e.logo) }
        : { "@type": "EducationalOrganization", name: schoolName(e.school) }
    ),
    worksFor: current.length
      ? current.map((x) => org(x.company, { logo: abs(c, x.logo) }))
      : undefined,
    hasOccupation: [
      {
        "@type": "Occupation",
        name: c.profile.role,
        occupationLocation: country ? { "@type": "Country", name: country } : undefined,
        skills: knowsAbout.join(", "),
        description: c.profile.availabilityText || undefined,
      },
      ...c.experience.map((x) => ({
        "@type": "Occupation",
        name: x.role,
        description: `${x.company} (${x.period}${x.location ? `, ${x.location}` : ""}). ${x.points.join(" ")}`.trim(),
        skills: x.tags.join(", ") || undefined,
      })),
    ],
    affiliation: uniq(c.experience.filter((x) => !current.includes(x)).map((x) => x.company)).map((name) => org(name)),
    memberOf: (isVisible(c, "collaborations") ? c.collaborations : []).map((x) =>
      org(x.name, { url: x.website || undefined, logo: abs(c, x.logo), description: x.role || undefined })
    ),
    hasCredential: [
      ...c.education
        .filter((e) => UNIVERSITY.test(e.school))
        .map((e) => ({
          "@type": "EducationalOccupationalCredential",
          name: e.degree,
          credentialCategory: "degree",
          educationalLevel: e.degree,
          recognizedBy: { "@type": "CollegeOrUniversity", name: schoolName(e.school) },
        })),
      ...c.certifications.map((x) => ({
        "@type": "EducationalOccupationalCredential",
        name: x.name,
        credentialCategory: "certification",
        recognizedBy: org(x.issuer),
        url: x.link || undefined,
      })),
    ],
    award: uniq([
      ...c.achievements.map((a) => `${a.title}, ${a.event}${a.date ? ` (${a.date})` : ""}`),
      ...c.spotlights.map((s) => s.title),
    ]),
    sameAs: sameAs(c),
    owns: productNodes(c).products.map((p) => ({ "@id": p["@id"] })),
    makesOffer: productNodes(c).services.map((s) => ({ "@type": "Offer", itemOffered: { "@id": s["@id"] } })),
  };

  const portraitNode = portrait
    ? {
        "@type": "ImageObject",
        "@id": id.portrait,
        url: portrait,
        contentUrl: portrait,
        caption: c.profile.name,
        creditText: c.profile.name,
        copyrightNotice: c.profile.name,
      }
    : null;

  const publications = c.publications.map((p, i) => {
    const cover = abs(c, p.cover);
    const year = yearOf(p.series) || yearOf(p.publisher);
    const common = {
      "@id": `${base}/#publication-${i + 1}`,
      name: p.title,
      headline: p.title.slice(0, 110),
      author: personRef,
      image: cover,
      url: p.link || undefined,
      datePublished: year,
      inLanguage: "en",
    };
    if (CONFERENCE.test(`${p.series} ${p.publisher}`)) {
      return {
        "@type": "ScholarlyArticle",
        ...common,
        publisher: org(p.publisher),
        description: p.series,
      };
    }
    const bookName = p.series.split(/[·|]/)[0].trim() || p.series;
    return {
      "@type": "Chapter",
      ...common,
      isPartOf: {
        "@type": "Book",
        name: bookName,
        publisher: org(p.publisher),
        image: cover,
        datePublished: year,
        description: p.series,
      },
      publisher: org(p.publisher),
    };
  });

  const projects = c.projects.length
    ? {
        "@type": "ItemList",
        "@id": id.projects,
        name: `Projects by ${c.profile.name}`,
        numberOfItems: c.projects.length,
        itemListElement: c.projects.map((p, i) => {
          const common = {
            name: p.title,
            description: p.summary,
            keywords: p.tags.join(", ") || undefined,
            genre: p.category || undefined,
            image: abs(c, p.image),
            author: personRef,
            creator: personRef,
          };
          const item = p.github
            ? {
                "@type": "SoftwareSourceCode",
                ...common,
                codeRepository: p.github,
                url: p.demo || p.github,
                sameAs: p.demo ? p.github : undefined,
              }
            : { "@type": "CreativeWork", ...common, url: p.demo || undefined };
          return { "@type": "ListItem", position: i + 1, item };
        }),
      }
    : null;

  const longForm = [...caseStudies(c), ...blogPosts(c)];
  const writing = longForm.length
    ? {
        "@type": "ItemList",
        "@id": id.writing,
        name: `Case studies and articles by ${c.profile.name}`,
        numberOfItems: longForm.length,
        itemListElement: longForm.map((x, i) => ({
          "@type": "ListItem",
          position: i + 1,
          item: {
            "@type": x.kind === "blog" ? "BlogPosting" : "Article",
            "@id": `${x.url}#article`,
            url: x.url,
            headline: (x.seoTitle || x.title).slice(0, 110),
            description: x.seoDescription || x.summary || undefined,
            image: abs(c, x.cover),
            datePublished: isoDate(x.date),
            keywords: x.tags.join(", ") || undefined,
            author: personRef,
          },
        })),
      }
    : null;

  const speakable = ["about", "faq"].filter((s) => isVisible(c, s)).map((s) => `#${s}`);
  const showFaq = c.faq.length > 0 && isVisible(c, "faq");

  const graph = [
    {
      "@type": "ProfilePage",
      "@id": id.page,
      url: home,
      name: c.meta.title,
      description: c.meta.description,
      inLanguage: lang,
      isPartOf: { "@id": id.website },
      about: personRef,
      mainEntity: personRef,
      primaryImageOfPage: portrait ? { "@id": id.portrait } : undefined,
      dateModified: BUILD_TIME.toISOString(),
      breadcrumb: { "@id": id.breadcrumb },
      speakable: speakable.length ? { "@type": "SpeakableSpecification", cssSelector: speakable } : undefined,
      hasPart: [projects && { "@id": id.projects }, writing && { "@id": id.writing }, showFaq && { "@id": id.faq }].filter(Boolean),
    },
    person,
    portraitNode,
    {
      "@type": "WebSite",
      "@id": id.website,
      url: home,
      name: c.profile.name,
      alternateName: c.profile.brand || undefined,
      description: c.meta.description,
      inLanguage: lang,
      publisher: personRef,
      author: personRef,
    },
    {
      "@type": "BreadcrumbList",
      "@id": id.breadcrumb,
      itemListElement: [{ "@type": "ListItem", position: 1, name: "Home", item: home }],
    },
    ...publications,
    projects,
    ...productNodes(c).products,
    ...productNodes(c).services,
    writing,
    showFaq
      ? {
          "@type": "FAQPage",
          "@id": id.faq,
          url: `${base}/#faq`,
          inLanguage: lang,
          isPartOf: { "@id": id.page },
          mainEntity: c.faq.map((f) => ({
            "@type": "Question",
            name: f.q,
            acceptedAnswer: { "@type": "Answer", text: f.a },
          })),
        }
      : null,
  ].filter(Boolean);

  return { "@context": "https://schema.org", "@graph": graph };
}
