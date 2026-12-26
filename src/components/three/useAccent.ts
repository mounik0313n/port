"use client";
import { useEffect, useState, useSyncExternalStore } from "react";

const FALLBACK = "#e2552c|#9a2f12";
const readAccent = () => {
  const s = getComputedStyle(document.documentElement);
  return `${s.getPropertyValue("--accent").trim() || "#e2552c"}|${s.getPropertyValue("--accent-2").trim() || "#9a2f12"}`;
};
const noopSubscribe = () => () => {};

/** Reads the visit's theme colours (set by the theme script before paint) from CSS variables. */
export function useAccent() {
  const v = useSyncExternalStore(noopSubscribe, readAccent, () => FALLBACK);
  const [accent, accent2] = v.split("|");
  return { accent, accent2 };
}

/** True while the element is on screen, so 3D scenes stop rendering when hidden. */
export function useInView<T extends Element>(ref: React.RefObject<T | null>) {
  const [inView, setInView] = useState(true);
  useEffect(() => {
    if (!ref.current) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { rootMargin: "100px" });
    io.observe(ref.current);
    return () => io.disconnect();
  }, [ref]);
  return inView;
}
