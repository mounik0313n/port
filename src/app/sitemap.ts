import type { MetadataRoute } from "next";
import { content } from "@/lib/content";
import { BUILD_TIME, abs, blogPosts, caseStudies, homeImages, isoDate, siteUrl } from "@/lib/seo";

// Next writes these strings into the XML verbatim, so escape them here
// (admin-supplied image URLs can contain "&").
const xml = (u: string) =>
  u.replace(/&(?!amp;|lt;|gt;|quot;|apos;)/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");

// Static: generated at build time, and the site rebuilds whenever content is saved.
export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteUrl(content);
  const lastModified = BUILD_TIME;

  const longForm = [...caseStudies(content), ...blogPosts(content)].map((x) => {
    const cover = abs(content, x.cover);
    return {
      url: x.url,
      lastModified: (x.date && isoDate(x.date)) || lastModified,
      changeFrequency: "monthly" as const,
      priority: x.kind === "case-study" ? 0.8 : 0.7,
      ...(cover ? { images: [cover] } : {}),
    };
  });

  const entries: MetadataRoute.Sitemap = [
    { url: `${base}/`, lastModified, changeFrequency: "weekly", priority: 1, images: homeImages(content) },
    ...longForm,
    ...(content.resume?.enabled ? [{ url: `${base}/resume`, lastModified, changeFrequency: "monthly" as const, priority: 0.7 }] : []),
    ...(content.faq.length ? [{ url: `${base}/faq`, lastModified, changeFrequency: "monthly" as const, priority: 0.6 }] : []),
    // llms.txt files stay out: they are for AI assistants (linked from robots.txt and the home page), not search results.
  ];
  const cv = abs(content, content.profile.cv);
  if (cv) entries.splice(1, 0, { url: cv, lastModified, changeFrequency: "monthly", priority: 0.6 });
  return entries.map((e) => ({ ...e, url: xml(e.url), ...(e.images ? { images: e.images.map(xml) } : {}) }));
}
