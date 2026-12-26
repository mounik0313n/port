"use client";
import { useEffect, useState, useSyncExternalStore } from "react";

const FALLBACK = "#e2552c|#9a2f12|#111111|#1b1b1b|#f2f0ec";
const readAccent = () => {
  const s = getComputedStyle(document.documentElement);
  return `${s.getPropertyValue("--accent").trim() || "#e2552c"}|${s.getPropertyValue("--accent-2").trim() || "#9a2f12"}|${s.getPropertyValue("--bg").trim() || "#111111"}|${s.getPropertyValue("--surface").trim() || "#1b1b1b"}|${s.getPropertyValue("--ink").trim() || "#f2f0ec"}`;
};

const readMode = () => (document.documentElement.dataset.mode === "light" ? "light" : "dark");
const subscribeMode = (cb: () => void) => {
  const mo = new MutationObserver(cb);
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-mode"] });
  return () => mo.disconnect();
};
/** Reads the visit's theme colours (set by the theme script before paint) from CSS variables. */
export function useAccent() {
  const v = useSyncExternalStore(subscribeMode, readAccent, () => FALLBACK);
  const [accent, accent2, bg, surface, ink] = v.split("|");
  return { accent, accent2, bg, surface, ink };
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

/** "dark" or "light", live: 3D scenes re-tint when the visitor flips the theme. */
export function useMode(): "dark" | "light" {
  return useSyncExternalStore(subscribeMode, readMode, () => "dark");
}
