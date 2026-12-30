import { kitOg, kitOgSize } from "@/lib/kitOg";
import { KIT_TOOLS } from "@/lib/studentKit";

export const alt = "Free Student Kit: résumé builder, ATS check, CGPA and attendance calculators";
export const size = kitOgSize;
export const contentType = "image/png";

export default function Image() {
  return kitOg("Free Student Kit", "Résumé, ATS, CGPA, attendance, roadmap, PDF, flowcharts, citations and more.", KIT_TOOLS.map((t) => t.name));
}
