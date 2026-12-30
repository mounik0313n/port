import { kitOg, kitOgSize } from "@/lib/kitOg";
import { KIT_TOOLS, findTool } from "@/lib/studentKit";

export const alt = "Student Kit tool";
export const size = kitOgSize;
export const contentType = "image/png";

export function generateStaticParams() {
  return KIT_TOOLS.map((t) => ({ tool: t.slug }));
}

export default async function Image({ params }: { params: Promise<{ tool: string }> }) {
  const t = findTool((await params).tool) ?? KIT_TOOLS[0];
  return kitOg(t.name, t.short, t.keywords.slice(0, 3));
}
