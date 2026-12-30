import { CalendarCheck, Calculator, FileStack, FileText, GitFork, Map as MapIcon, Mail, Quote, ScanSearch, SearchCheck, Timer, type LucideIcon } from "lucide-react";

export const TOOL_ICONS: Record<string, LucideIcon> = {
  "resume-builder": FileText,
  "ats-checker": ScanSearch,
  "cgpa-calculator": Calculator,
  "attendance-calculator": CalendarCheck,
  "cover-letter": Mail,
  "study-timer": Timer,
  "roadmap-maker": MapIcon,
  "pdf-merger": FileStack,
  "flowchart-maker": GitFork,
  "similarity-checker": SearchCheck,
  "citation-generator": Quote,
};
