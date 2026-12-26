import Image from "next/image";
import type { SiteContent } from "@/lib/types";

/** Infinite scrolling ticker of logos and keywords (edit under "marquee" in admin). */
export default function Marquee({ m }: { m: SiteContent["marquee"] }) {
  if (!m.enabled || !m.items.length) return null;
  const row = [...m.items, ...m.items];
  return (
    <div className="relative mx-auto max-w-[1400px] px-3 sm:px-6" aria-label="Technologies and organisations">
      <div className="glass group overflow-hidden !rounded-full py-3 [mask-image:linear-gradient(90deg,transparent,black_8%,black_92%,transparent)]">
        <div className="flex w-max group-hover:[animation-play-state:paused]" style={{ animation: `marquee ${Math.max(10, m.speed)}s linear infinite` }}>
          {row.map((it, i) => (
            <span key={i} aria-hidden={i >= m.items.length} className="mr-3 flex shrink-0 items-center gap-2 rounded-full border border-white/80 bg-white/55 px-4 py-1.5 text-sm font-medium">
              {it.logo ? <Image src={it.logo} alt="" width={20} height={20} className="size-5 rounded-md object-contain" /> : <span className="size-1.5 rounded-full bg-accent" />}
              {it.label}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
