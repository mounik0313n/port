import type { MetadataRoute } from "next";
import { content as c } from "@/lib/content";
import { langTag, themeColor } from "@/lib/seo";

export default function manifest(): MetadataRoute.Manifest {
  const bg = themeColor(c);
  return {
    id: "/",
    name: c.meta.title || c.profile.name,
    short_name: c.profile.shortName || c.profile.name,
    description: c.meta.description,
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: bg,
    theme_color: bg,
    lang: langTag(c),
    categories: ["portfolio", "technology", "education"],
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" }],
  };
}
