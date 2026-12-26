import { content } from "./content";
import type { BlogPost, CaseStudy } from "./types";

export const caseStudies = (): CaseStudy[] => (content.caseStudies ?? []).filter((x) => x.published && x.slug);
export const blogPosts = (): BlogPost[] =>
  (content.blog ?? []).filter((x) => x.published && x.slug).sort((a, b) => (b.date || "").localeCompare(a.date || ""));

export const fmtDate = (d: string) => {
  const t = Date.parse(d);
  return Number.isNaN(t) ? d : new Date(t).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
};
