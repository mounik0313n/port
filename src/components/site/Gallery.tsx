import Image from "next/image";
import type { SiteContent } from "@/lib/types";

/** Moving photo banner (edit under "gallery" in admin). Pure CSS animation, pauses on hover. */
export default function Gallery({ g }: { g: SiteContent["gallery"] }) {
  if (!g.enabled || !g.items.length) return null;
  const row = [...g.items, ...g.items];
  return (
    <div className="group relative -mx-3 mb-4 overflow-hidden py-1 [mask-image:linear-gradient(90deg,transparent,black_6%,black_94%,transparent)] sm:-mx-6" aria-label="Photo gallery">
      <div className="flex w-max group-hover:[animation-play-state:paused]" style={{ animation: `marquee ${Math.max(20, g.speed)}s linear infinite` }}>
        {row.map((it, i) => (
          <figure key={i} aria-hidden={i >= g.items.length} className="relative mr-3 h-44 w-64 shrink-0 overflow-hidden rounded-2xl border border-white/70 shadow-sm sm:h-52 sm:w-80">
            <Image src={it.image} alt={it.caption} fill sizes="320px" className="object-cover transition duration-500 hover:scale-105" />
            <figcaption className="absolute inset-x-2 bottom-2 rounded-full bg-black/55 px-3 py-1 text-xs text-white">{it.caption}</figcaption>
          </figure>
        ))}
      </div>
    </div>
  );
}
