import raw from "../../content/site.json";
import type { SiteContent } from "./types";

// Content is bundled at build time. Saving in the admin panel commits a new
// content/site.json, and Vercel rebuilds the site with it.
export const content = raw as SiteContent;
