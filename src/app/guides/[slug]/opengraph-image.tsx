import { kitOg, kitOgSize } from "@/lib/kitOg";
import { GUIDES, findGuide } from "@/lib/guides";

export const alt = "Student guide";
export const size = kitOgSize;
export const contentType = "image/png";

export function generateStaticParams() {
  return GUIDES.map((g) => ({ slug: g.slug }));
}

/** First sentence of the summary, trimmed to fit two lines on the card. */
const short = (s: string) => {
  const first = s.split(/(?<=\.)\s/)[0];
  return first.length > 110 ? `${first.slice(0, first.lastIndexOf(" ", 107))}…` : first;
};

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const g = findGuide((await params).slug) ?? GUIDES[0];
  return kitOg(g.title, short(g.summary), g.tags, "GUIDE");
}
