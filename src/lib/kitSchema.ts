import type { SiteContent } from "./types";
import { KIT_TOOLS, type KitTool } from "./studentKit";
import { abs, breadcrumbs, personId, siteUrl, websiteId } from "./seo";

// JSON-LD for the Student Kit and Products pages: WebApplication + HowTo + FAQPage
// per tool, a CollectionPage for the hub, and SoftwareApplication / Service for products.

const free = { "@type": "Offer", price: "0", priceCurrency: "INR", availability: "https://schema.org/InStock" };

export const kitUrl = (c: SiteContent, slug?: string) => `${siteUrl(c)}/student-kit${slug ? `/${slug}` : ""}`;

function appNode(c: SiteContent, t: KitTool) {
  const url = kitUrl(c, t.slug);
  return {
    "@type": "WebApplication",
    "@id": `${url}#app`,
    name: t.name,
    url,
    description: t.seoDescription,
    applicationCategory: t.category,
    operatingSystem: "Any (web browser)",
    browserRequirements: "Requires JavaScript",
    isAccessibleForFree: true,
    offers: free,
    keywords: t.keywords.join(", "),
    inLanguage: "en-IN",
    image: `${url}/opengraph-image`,
    author: { "@id": personId(c) },
    creator: { "@id": personId(c) },
    isPartOf: { "@id": `${kitUrl(c)}#kit` },
  };
}

/** Graph for one tool page. */
export function toolJsonLd(c: SiteContent, t: KitTool) {
  const url = kitUrl(c, t.slug);
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": `${url}#page`,
        url,
        name: t.seoTitle,
        description: t.seoDescription,
        inLanguage: "en-IN",
        isPartOf: { "@id": websiteId(c) },
        mainEntity: { "@id": `${url}#app` },
        breadcrumb: { "@id": `${url}#breadcrumb` },
        author: { "@id": personId(c) },
        speakable: { "@type": "SpeakableSpecification", cssSelector: ["#lead", "#faq"] },
      },
      appNode(c, t),
      {
        "@type": "HowTo",
        "@id": `${url}#howto`,
        name: `How to use the ${t.name}`,
        totalTime: "PT5M",
        tool: { "@type": "HowToTool", name: "A web browser" },
        estimatedCost: { "@type": "MonetaryAmount", currency: "INR", value: "0" },
        step: t.steps.map((s, i) => ({ "@type": "HowToStep", position: i + 1, name: s, text: s, url: `${url}#how` })),
      },
      {
        "@type": "FAQPage",
        "@id": `${url}#faq`,
        mainEntity: t.faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
      },
      { ...breadcrumbs(c, [{ name: "Student Kit", url: kitUrl(c) }, { name: t.name, url }]), "@id": `${url}#breadcrumb` },
    ],
  };
}

/** Graph for the /student-kit hub. */
export function kitJsonLd(c: SiteContent) {
  const url = kitUrl(c);
  const kit = c.studentKit;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": `${url}#kit`,
        url,
        name: kit?.title || "Student Kit",
        description: kit?.intro,
        inLanguage: "en-IN",
        isPartOf: { "@id": websiteId(c) },
        author: { "@id": personId(c) },
        breadcrumb: { "@id": `${url}#breadcrumb` },
        mainEntity: {
          "@type": "ItemList",
          numberOfItems: KIT_TOOLS.length,
          itemListElement: KIT_TOOLS.map((t, i) => ({ "@type": "ListItem", position: i + 1, url: kitUrl(c, t.slug), name: t.name })),
        },
      },
      ...KIT_TOOLS.map((t) => appNode(c, t)),
      { ...breadcrumbs(c, [{ name: "Student Kit", url }]), "@id": `${url}#breadcrumb` },
    ],
  };
}

/** Products as SoftwareApplication and solutions as Service, for /products and the home graph. */
export function productNodes(c: SiteContent) {
  const base = siteUrl(c);
  const products = (c.products ?? []).map((p, i) => ({
    "@type": "SoftwareApplication",
    "@id": `${base}/products#product-${i + 1}`,
    name: p.name,
    description: `${p.tagline} ${p.description}`.trim(),
    url: abs(c, p.link),
    applicationCategory: /tool/i.test(p.category) ? "EducationalApplication" : /assistant|ai/i.test(p.category) ? "BusinessApplication" : "LifestyleApplication",
    operatingSystem: p.platforms.replace(/\s*·\s*/g, ", "),
    softwareHelp: p.github || undefined,
    featureList: p.features.join("; "),
    keywords: p.stack.join(", "),
    ...(p.price && /free/i.test(p.price) ? { isAccessibleForFree: true, offers: free } : {}),
    author: { "@id": personId(c) },
    creator: { "@id": personId(c) },
  }));
  const services = (c.solutions ?? []).map((s, i) => ({
    "@type": "Service",
    "@id": `${base}/products#solution-${i + 1}`,
    name: s.title,
    description: `${s.outcome} For: ${s.forWho}`,
    serviceType: s.title,
    provider: { "@id": personId(c) },
    areaServed: "Worldwide",
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: `${s.title}: what you get`,
      itemListElement: s.deliverables.map((d) => ({ "@type": "Offer", itemOffered: { "@type": "Service", name: d } })),
    },
    subjectOf: s.proof.map((p) => ({ "@type": "CreativeWork", name: p.label, url: abs(c, p.url) })),
  }));
  return { products, services };
}

export function productsJsonLd(c: SiteContent) {
  const url = `${siteUrl(c)}/products`;
  const { products, services } = productNodes(c);
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": `${url}#page`,
        url,
        name: `Products and solutions by ${c.profile.name}`,
        inLanguage: "en-IN",
        isPartOf: { "@id": websiteId(c) },
        about: { "@id": personId(c) },
        breadcrumb: { "@id": `${url}#breadcrumb` },
        hasPart: [...products, ...services].map((n) => ({ "@id": n["@id"] })),
      },
      ...products,
      ...services,
      { ...breadcrumbs(c, [{ name: "Products", url }]), "@id": `${url}#breadcrumb` },
    ],
  };
}

export const ldScript = (data: unknown) => ({ __html: JSON.stringify(data).replace(/</g, "\\u003c") });
