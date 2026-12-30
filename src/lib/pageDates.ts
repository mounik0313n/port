// When code-defined pages last really changed. The sitemap sends these as <lastmod>, and Google
// only trusts lastmod when it is accurate, so bump a date ONLY when that page's text or tool changes
// (not on every deploy). Pages built from content/site.json use the build time instead.
export const PAGE_DATES = {
  /** /student-kit and every /student-kit/<tool> page. */
  studentKit: "2026-12-30",
  privacy: "2026-12-30",
  disclaimer: "2026-12-30",
} as const;

/** "2026-12-30" → "30 December 2026". */
export const longDate = (d: string) => new Date(`${d}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
