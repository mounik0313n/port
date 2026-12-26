import Reveal from "./Reveal";
import { content } from "@/lib/content";

/** Shared section shell: numbered mono label, heading and optional intro. */
export default function Section({
  id, index, label, title, intro, children,
}: { id: string; index: number; label: string; title: string; intro?: string; children: React.ReactNode }) {
  // Headings are editable in admin (Section order & visibility); the props are fallbacks.
  const o = content.sections.find((s) => s.id === id);
  if (o?.label) label = o.label;
  if (o?.title) title = o.title;
  if (o && typeof o.intro === "string") intro = o.intro;
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="relative mx-auto max-w-[1400px] scroll-mt-6 px-3 py-14 sm:px-6 sm:py-20">
      <Reveal>
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4 sm:mb-10">
          <div>
            <p className="label">{String(index).padStart(2, "0")} — {label}</p>
            <h2 id={`${id}-title`} className="mt-2 max-w-3xl text-[clamp(1.9rem,4.2vw,3.4rem)] font-semibold leading-[1.02] tracking-[-0.035em]">{title}</h2>
          </div>
          {intro && <p className="max-w-md text-sm leading-relaxed text-muted">{intro}</p>}
        </div>
      </Reveal>
      {children}
    </section>
  );
}
