import { kitOg, kitOgSize } from "@/lib/kitOg";

export const alt = "Student guides: projects, papers, résumés and AI agents";
export const size = kitOgSize;
export const contentType = "image/png";

export default function Image() {
  return kitOg("Guides that tell you the truth", "Final-year projects, research papers, book chapters, résumés and AI agents.", ["Projects", "Research", "Résumés", "AI agents"], "GUIDES");
}
